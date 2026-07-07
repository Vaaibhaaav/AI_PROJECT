import polars as pl

root_features = ['B_1', 'B_11', 'B_2', 'B_3', 'B_4', 'B_7', 'B_9', 'D_39', 'D_41', 'D_42', 'D_43', 'D_44', 'D_45', 'D_48', 'D_49', 'D_50', 'D_51', 'P_2', 'R_1', 'R_2', 'R_3', 'S_3']

def prepare_sequences(df: pl.DataFrame):
    trans_df = (
        df.sort(["customer_ID", "S_2"])
        .with_columns(
            pl.len().over("customer_ID").alias("count"),
            pl.int_range(pl.len()).over("customer_ID").alias("idx")
        )
        .filter(pl.col("idx") >= pl.col("count") - 13)
    )
    
    customer_ids = trans_df["customer_ID"].unique().to_list()
    
    
    full_seq_df = trans_df.filter(pl.len().over("customer_ID") == 13)
    X_trans = full_seq_df.select(root_features).to_numpy().reshape(-1, 13, len(root_features))

    lgbm_feature_names = [
        "P_2_last", "B_1_last", "B_9_last", "B_2_last", "R_1_mean", "B_11_last", 
        "S_3_last", "R_1_last", "D_39_last", "D_48_last", "B_4_delta", "B_7_last", 
        "D_43_last", "R_3_mean", "D_42_last", "D_45_mean", "B_3_last", "D_44_last", 
        "B_4_last", "R_2_last", "D_41_last", "D_44_mean", "D_51_mean", "D_49_last", "D_50_last"
    ]
    
    lgbm_df = df.group_by("customer_ID").agg([
        *[pl.col(c.split('_')[0]).last().alias(c) for c in lgbm_feature_names if "_last" in c],
        *[pl.col(c.split('_')[0]).mean().alias(c) for c in lgbm_feature_names if "_mean" in c],
        *[(pl.col("B_4").mean() - pl.col("B_4").last()).alias("B_4_delta")]
    ])

    return X_trans, lgbm_df.select(["customer_ID"] + lgbm_feature_names), customer_ids