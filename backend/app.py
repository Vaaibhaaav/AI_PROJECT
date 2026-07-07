import torch
import torch.nn as nn
import joblib
import json
import lightgbm as lgb
import polars as pl
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import pandas as pd
import os

from pydantic import BaseModel

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class CreditTransformer(nn.Module):
    def __init__(self, input_dim=22, d_model=64, nhead=4, num_layers=2):
        super(CreditTransformer, self).__init__()
        self.embedding = nn.Linear(input_dim, d_model)
        self.pos_emb = nn.Parameter(torch.zeros(1, 13, d_model))
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=nhead, dim_feedforward=128, 
            batch_first=True, norm_first=False 
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.fc = nn.Linear(d_model, 1)

    def forward(self, x):
        x = self.embedding(x) + self.pos_emb
        x = self.transformer(x)
        x = x[:, -1, :] 
        return self.fc(x).squeeze(-1)

app = FastAPI()
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

ROOT_FEATURES = ['B_1', 'B_11', 'B_2', 'B_3', 'B_4', 'B_7', 'B_9', 'D_39', 'D_41', 'D_42', 'D_43', 'D_44', 'D_45', 'D_48', 'D_49', 'D_50', 'D_51', 'P_2', 'R_1', 'R_2', 'R_3', 'S_3']
RISK_FEATURES = ["P_2_last", "B_1_last", "B_9_last", "B_2_last", "R_1_mean", "B_11_last", "S_3_last", "R_1_last", "D_39_last", "D_48_last", "B_4_delta", "B_7_last", "D_43_last", "R_3_mean", "D_42_last", "D_45_mean", "B_3_last", "D_44_last", "B_4_last", "R_2_last", "D_41_last", "D_44_mean", "D_51_mean", "D_49_last", "D_50_last"]

origins = ["http://localhost:3000"]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

try:

    transformer = CreditTransformer().to(device)
    transformer.load_state_dict(torch.load(os.path.join(BASE_DIR, 'transformer', 'credit_transformer_final.pth'), map_location=device))
    transformer.eval()
    lgbm_risk_model = joblib.load(os.path.join(BASE_DIR, 'models', 'model_v1_auc_0.95757.joblib'))
    print("✅ Risk models loaded successfully on", device)
    basic_lgbm_model = joblib.load(os.path.join(BASE_DIR, 'models', 'basic_model_0.9415.joblib'))
    with open(os.path.join(BASE_DIR, 'transformer', 'transformer_scaler.json'), 'r') as f:
        transformer_scaler = json.load(f)
except Exception as e:
    print(f"❌ Error loading models: {e}")


def prepare_sequences(df: pl.DataFrame):
    all_numeric_cols = [c for c in df.columns if c not in ["customer_ID", "S_2", "target"]]

    # 1. Get exact appearance order of IDs from the raw CSV
    cids = df.select("customer_ID").unique(maintain_order=True).to_series().to_list()

    # 2. Aggregations (using safer tail(7).first() for slopes)
    processed_df = (
        df.group_by("customer_ID", maintain_order=True)
        .agg([
            *[pl.col(c).mean().alias(f"{c}_mean") for c in all_numeric_cols],
            *[pl.col(c).std().alias(f"{c}_std") for c in all_numeric_cols],
            *[pl.col(c).last().alias(f"{c}_last") for c in all_numeric_cols],
            ((pl.col("P_2").last() - pl.col("P_2").tail(7).first()) / 6).alias("p2_slope"),
            ((pl.col("B_1").last() - pl.col("B_1").tail(7).first()) / 6).alias("b1_slope"),
            (pl.col("B_4").mean() - pl.col("B_4").last()).alias("B_4_delta")
        ])
    )

    # 3. Force df_feats into Pandas AND sort exactly by the original `cids` order
    df_feats_pd = processed_df.to_pandas().set_index("customer_ID").loc[cids].reset_index()

    # 4. Build X_cube sequentially to guarantee perfect alignment with df_feats_pd
    df_sorted_pd = df.sort(["customer_ID", "S_2"]).to_pandas()
    X_cube_list = []

    for cid in cids:
        # Get exactly 13 rows for this specific customer
        user_slice = df_sorted_pd[df_sorted_pd["customer_ID"] == cid][ROOT_FEATURES].values
        X_cube_list.append(user_slice)

    X_cube = np.array(X_cube_list)

    # Now X_cube[0] and df_feats_pd.iloc[0] both map perfectly to cids[0]
    return X_cube, df_feats_pd, cids


import traceback
from fastapi.responses import JSONResponse


@app.post("/corporate/analyze")
async def analyze_corporate(file: UploadFile = File(...)):
    try:
        print("\n" + "=" * 40)
        print("🚀 NEW ANALYZE REQUEST RECEIVED")

        # 1. Read Raw CSV
        df_raw = pl.read_csv(file.file)
        print(f"✅ CSV Read Success. Shape: {df_raw.shape}")

        # 2. Get RAW unscaled features
        _, df_pd, cids = prepare_sequences(df_raw)
        print(f"✅ Raw Sequences Prepared. Found {len(cids)} users.")

        # 3. Scale the dataframe for the Transformer
        df_scaled = df_raw.clone()
        for col in ROOT_FEATURES:
            c_min = transformer_scaler[col]["min"]
            c_max = transformer_scaler[col]["max"]
            if c_max - c_min > 0:
                df_scaled = df_scaled.with_columns(
                    ((pl.col(col) - c_min) / (c_max - c_min)).alias(col)
                )
        print("✅ Data Scaling Successful.")

        # 4. Get SCALED cube for PyTorch
        X_cube_scaled, _, _ = prepare_sequences(df_scaled)
        print(f"✅ Scaled Tensor Cube created. Shape: {X_cube_scaled.shape}")

        # --- Transformer Inference ---
        attention_weights = []
        last_attn = transformer.transformer.layers[-1].self_attn
        original_forward = last_attn.forward

        def patched_forward(*args, **kwargs):
            kwargs['need_weights'], kwargs['average_attn_weights'] = True, True
            return original_forward(*args, **kwargs)

        last_attn.forward = patched_forward
        handle = last_attn.register_forward_hook(
            lambda m, i, o: attention_weights.append(o[1].detach().cpu().numpy()) if o[1] is not None else None)

        with torch.no_grad():
            X_tensor = torch.tensor(X_cube_scaled, dtype=torch.float32).to(device)
            p_trans = torch.sigmoid(transformer(X_tensor)).cpu().numpy()

        handle.remove()
        last_attn.forward = original_forward
        print("✅ Transformer Inference Complete.")

        # --- LightGBM Inference ---
        p_lgbm = lgbm_risk_model.predict_proba(df_pd[RISK_FEATURES])[:, 1]
        print("✅ LightGBM Inference Complete.")

        # Calculate combined ensemble scores
        final_risk_scores = (0.20 * p_trans) + (0.80 * p_lgbm)

        attn_matrix = attention_weights[0].mean(axis=1)
        results = []

        # 5. Build results explicitly bound to the synchronized dataframe
        for i in range(len(df_pd)):
            cid = df_pd.iloc[i]["customer_ID"]
            p2_slope = float(df_pd.iloc[i]["p2_slope"])
            b1_slope = float(df_pd.iloc[i]["b1_slope"])

            if p2_slope > 0.002 and b1_slope < -0.002:
                persona = "Recovering"
            elif p2_slope < -0.002 and b1_slope > 0.002:
                persona = "Spiraling"
            else:
                persona = "Stable"

            print(
                f"📊 User: {cid} | Trans: {float(p_trans[i]):.4f} | LGBM: {p_lgbm[i]:.4f} | Final: {final_risk_scores[i]:.4f}")

            results.append({
                "customer_id": cid,
                "risk_score": round(float(final_risk_scores[i]), 4),
                "persona": persona,
                "interpretation_confidence": 1.0,
                "temporal_attention": [round(float(w), 4) for w in attn_matrix[i]],
                "supporting_metrics": {
                    "p2_slope": round(p2_slope, 4),
                    "b1_slope": round(b1_slope, 4),
                    "volatility_index": round(float(df_pd.iloc[i]["P_2_std"]), 4)
                }
            })

        print("✅ API Response Sent Successfully.")
        print("=" * 40 + "\n")

        return {
            "portfolio_avg_risk": round(float(np.mean(final_risk_scores)), 4),
            "total_records": len(results),
            "results": results
        }

    except Exception as e:
        # If ANYTHING breaks, print the exact red error to the terminal
        print("\n❌ FATAL ERROR IN API ❌")
        traceback.print_exc()

        # And send it to the frontend so you can see it in the Network Tab!
        return JSONResponse(status_code=500, content={"error": str(e), "traceback": traceback.format_exc()})


class LiteProfileRequest(BaseModel):
    balance: float  # Maps to B_1_last
    spend: float  # Maps to S_3_last
    limit: float  # Maps to B_2_last
    on_time_months: float  # Maps to P_2_last
    overdues: float  # Maps to B_9_last


@app.post("/lite/analyze")
async def analyze_lite_profile(data: LiteProfileRequest):
    try:

        B_1_last = min(data.balance / 50000.0, 1.0)
        S_3_last = min(data.spend / 15000.0, 1.0)
        B_2_last = min(data.limit / 100000.0, 1.0)

        # For payments, usually higher is better in P_2, so we scale up to 48 months
        P_2_last = min(data.on_time_months / 48.0, 1.0)

        # For overdues, 5 is usually considered a maximum catastrophic threshold
        B_9_last = min(data.overdues / 5.0, 1.0)

        # 3. Construct the DataFrame in the EXACT feature order
        input_df = pd.DataFrame([{
            "P_2_last": P_2_last,
            "B_1_last": B_1_last,
            "B_9_last": B_9_last,
            "B_2_last": B_2_last,
            "S_3_last": S_3_last
        }])

        risk_prob = basic_lgbm_model.predict_proba(input_df)[0][1]

        if risk_prob > 0.60:
            persona = "High Risk"
        elif risk_prob > 0.30:
            persona = "Moderate"
        else:
            persona = "Safe"

        return {
            "risk_score": round(float(risk_prob), 4),
            "persona": persona,
            "normalized_diagnostics": {
                "P_2_last": round(P_2_last, 4),
                "B_1_last": round(B_1_last, 4),
                "B_9_last": round(B_9_last, 4),
                "B_2_last": round(B_2_last, 4),
                "S_3_last": round(S_3_last, 4)
            }
        }
    except Exception as e:
        print(f"❌ Error in Lite Route: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})