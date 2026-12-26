from pathlib import Path
from functools import lru_cache

import pandas as pd

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)


# ==========================================
# APPLICATION CONFIGURATION
# ==========================================

app = FastAPI(
    title="GameScope Analytics API",
    description="Video Game Sales Intelligence Platform",
    version="4.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# DATASET CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "dataset" / "vgsales.csv"

REQUIRED_COLUMNS = [
    "Name",
    "Platform",
    "Year",
    "Genre",
    "Publisher",
    "NA_Sales",
    "EU_Sales",
    "JP_Sales",
    "Other_Sales",
    "Global_Sales"
]

SALES_COLUMNS = [
    "NA_Sales",
    "EU_Sales",
    "JP_Sales",
    "Other_Sales",
    "Global_Sales"
]


# ==========================================
# LOAD DATASET
# ==========================================

def load_dataset():
    if not DATASET_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Dataset not found: {DATASET_PATH}"
        )

    try:
        df = pd.read_csv(DATASET_PATH)

        missing_columns = [
            column for column in REQUIRED_COLUMNS
            if column not in df.columns
        ]

        if missing_columns:
            raise HTTPException(
                status_code=500,
                detail=f"Missing dataset columns: {missing_columns}"
            )

        for column in SALES_COLUMNS + ["Year"]:
            df[column] = pd.to_numeric(
                df[column],
                errors="coerce"
            )

        return df

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Dataset loading error: {str(error)}"
        )


# ==========================================
# SAFE DATA CONVERSION
# ==========================================

def safe_records(df):
    return (
        df.astype(object)
        .where(pd.notna(df), None)
        .to_dict(orient="records")
    )


# ==========================================
# ADVANCED ANALYTICS FILTER HELPER
# ==========================================

def filter_analytics_dataset(
    df,
    genre="",
    platform="",
    year_start=None,
    year_end=None
):
    filtered = df.copy()

    if genre:
        filtered = filtered[
            filtered["Genre"].astype(str) == genre
        ]

    if platform:
        filtered = filtered[
            filtered["Platform"].astype(str) == platform
        ]

    if year_start is not None:
        filtered = filtered[filtered["Year"] >= year_start]

    if year_end is not None:
        filtered = filtered[filtered["Year"] <= year_end]

    return filtered


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():
    return {
        "message": "Welcome to GameScope Analytics API",
        "status": "running",
        "version": "4.0.0"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "GameScope Analytics API"
    }


# ==========================================
# API STATUS
# ==========================================

@app.get("/api/status")
def api_status():
    df = load_dataset()
    return {
        "status": "connected",
        "dataset": "vgsales.csv",
        "total_records": len(df),
        "version": "4.0.0"
    }


# ==========================================
# DASHBOARD SUMMARY
# ==========================================

@app.get("/api/dashboard")
def dashboard():
    df = load_dataset()

    total_games = len(df)
    global_sales = float(df["Global_Sales"].fillna(0).sum())
    total_publishers = int(df["Publisher"].nunique())

    genre_sales = (
        df.groupby("Genre")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )

    top_genre = str(genre_sales.index[0]) if not genre_sales.empty else None

    top_game_df = (
        df.dropna(subset=["Global_Sales"])
        .sort_values("Global_Sales", ascending=False)
    )

    top_game = None
    top_game_sales = 0

    if not top_game_df.empty:
        top_game = str(top_game_df.iloc[0]["Name"])
        top_game_sales = float(top_game_df.iloc[0]["Global_Sales"])

    return {
        "total_games": total_games,
        "global_sales": round(global_sales, 2),
        "total_publishers": total_publishers,
        "top_genre": top_genre,
        "top_game": top_game,
        "top_game_sales": round(top_game_sales, 2),
        "sales_unit": "million units"
    }


# ==========================================
# COMPLETE DATASET
# ==========================================

@app.get("/api/dataset")
def get_dataset():
    df = load_dataset()
    return {
        "total": len(df),
        "data": safe_records(df)
    }


# ==========================================
# YEARLY SALES
# ==========================================

@app.get("/api/sales-by-year")
def sales_by_year():
    df = load_dataset()

    yearly_sales = (
        df.dropna(subset=["Year"])
        .groupby("Year")["Global_Sales"]
        .sum()
        .sort_index()
    )

    return {
        "labels": [int(year) for year in yearly_sales.index],
        "values": [round(float(value), 2) for value in yearly_sales.values],
        "unit": "million units"
    }


# ==========================================
# GENRE SALES
# ==========================================

@app.get("/api/sales-by-genre")
def sales_by_genre():
    df = load_dataset()

    genre_sales = (
        df.groupby("Genre")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )

    return {
        "labels": genre_sales.index.tolist(),
        "values": [round(float(value), 2) for value in genre_sales.values],
        "unit": "million units"
    }


# ==========================================
# TOP 10 GAMES
# ==========================================

@app.get("/api/top-games")
def top_games():
    df = load_dataset()

    top_df = (
        df.dropna(subset=["Global_Sales"])
        .sort_values("Global_Sales", ascending=False)
        .head(10)
    )

    return [
        {
            "name": str(row["Name"]),
            "platform": str(row["Platform"]),
            "genre": str(row["Genre"]),
            "sales": round(float(row["Global_Sales"]), 2)
        }
        for _, row in top_df.iterrows()
    ]


# ==========================================
# FILTER OPTIONS
# ==========================================

@app.get("/api/filters")
def get_filters():
    df = load_dataset()

    platforms = sorted(df["Platform"].dropna().unique().tolist())
    genres = sorted(df["Genre"].dropna().unique().tolist())

    return {
        "platforms": platforms,
        "genres": genres
    }


# ==========================================
# GAMES EXPLORER
# ==========================================

@app.get("/api/games")
def get_games(
    search: str = "",
    platform: str = "",
    genre: str = "",
    sort_by: str = "Global_Sales",
    order: str = "desc",
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    df = load_dataset()

    if search:
        df = df[
            df["Name"].astype(str).str.contains(
                search,
                case=False,
                na=False
            )
        ]

    if platform:
        df = df[df["Platform"] == platform]

    if genre:
        df = df[df["Genre"] == genre]

    allowed_sort_columns = [
        "Name", "Global_Sales", "Year", "Platform", "Genre"
    ]

    if sort_by not in allowed_sort_columns:
        raise HTTPException(
            status_code=400,
            detail="Invalid sort column."
        )

    ascending = order.lower() == "asc"
    df = df.sort_values(
        by=sort_by,
        ascending=ascending,
        na_position="last"
    )

    total = len(df)
    paginated_df = df.iloc[offset:offset + limit]

    return {
        "total": total,
        "games": safe_records(paginated_df)
    }


# ==========================================
# REGIONAL SALES
# ==========================================

@app.get("/api/regional-sales")
def regional_sales():
    df = load_dataset()

    regions = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }

    labels = []
    values = []

    for region, column in regions.items():
        labels.append(region)
        values.append(round(float(df[column].fillna(0).sum()), 2))

    return {
        "labels": labels,
        "values": values,
        "unit": "million units"
    }


# ==========================================
# REGIONAL SALES PERCENTAGES
# ==========================================

@app.get("/api/regional-percentages")
def regional_percentages():
    df = load_dataset()

    regions = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }

    totals = {
        region: float(df[column].fillna(0).sum())
        for region, column in regions.items()
    }

    total_sales = sum(totals.values())
    percentages = {}

    for region, value in totals.items():
        percentages[region] = (
            round((value / total_sales) * 100, 2)
            if total_sales else 0
        )

    return {
        "labels": list(percentages.keys()),
        "values": list(percentages.values())
    }


# ==========================================
# REGIONAL TOP GAMES
# ==========================================

@app.get("/api/regional-top-games")
def regional_top_games():
    df = load_dataset()

    regions = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }

    result = {}

    for region, column in regions.items():
        top_df = (
            df.dropna(subset=[column])
            .sort_values(by=column, ascending=False)
            .head(5)
        )

        result[region] = [
            {
                "name": str(row["Name"]),
                "platform": str(row["Platform"]),
                "sales": round(float(row[column]), 2)
            }
            for _, row in top_df.iterrows()
        ]

    return result


# ==========================================
# ADVANCED ANALYTICS FILTER OPTIONS
# ==========================================

@app.get("/api/analytics/filters")
def analytics_filters():
    df = load_dataset()

    years = sorted(
        df["Year"].dropna().astype(int).unique().tolist()
    )
    genres = sorted(df["Genre"].dropna().unique().tolist())
    platforms = sorted(df["Platform"].dropna().unique().tolist())

    return {
        "genres": genres,
        "platforms": platforms,
        "years": years,
        "min_year": min(years) if years else None,
        "max_year": max(years) if years else None
    }


# ==========================================
# ADVANCED ANALYTICS
# ==========================================

@app.get("/api/advanced-analytics")
def advanced_analytics(
    genre: str = "",
    platform: str = "",
    year_start: int = Query(default=None),
    year_end: int = Query(default=None)
):
    if (
        year_start is not None
        and year_end is not None
        and year_start > year_end
    ):
        raise HTTPException(
            status_code=400,
            detail="Start year cannot be greater than end year."
        )

    df = load_dataset()
    filtered = filter_analytics_dataset(
        df,
        genre=genre,
        platform=platform,
        year_start=year_start,
        year_end=year_end
    )

    if filtered.empty:
        return {
            "summary": {
                "total_games": 0,
                "global_sales": 0,
                "average_sales": 0,
                "total_publishers": 0
            },
            "genre_sales": [],
            "platform_sales": [],
            "yearly_sales": [],
            "top_games": [],
            "regional_sales": [],
            "insights": ["No games found for the selected filters."]
        }

    total_games = len(filtered)
    global_sales = float(filtered["Global_Sales"].fillna(0).sum())
    average_sales = global_sales / total_games if total_games else 0
    total_publishers = int(filtered["Publisher"].nunique())

    genre_data = (
        filtered.groupby("Genre")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )
    genre_sales = [
        {"name": str(name), "sales": round(float(value), 2)}
        for name, value in genre_data.items()
    ]

    platform_data = (
        filtered.groupby("Platform")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )
    platform_sales = [
        {"name": str(name), "sales": round(float(value), 2)}
        for name, value in platform_data.items()
    ]

    yearly_data = (
        filtered.dropna(subset=["Year"])
        .groupby("Year")["Global_Sales"]
        .sum()
        .sort_index()
    )
    yearly_sales = [
        {"year": int(year), "sales": round(float(value), 2)}
        for year, value in yearly_data.items()
    ]

    top_games_df = (
        filtered.dropna(subset=["Global_Sales"])
        .sort_values("Global_Sales", ascending=False)
        .head(10)
    )
    top_games = [
        {
            "name": str(row["Name"]),
            "platform": str(row["Platform"]),
            "genre": str(row["Genre"]),
            "sales": round(float(row["Global_Sales"]), 2)
        }
        for _, row in top_games_df.iterrows()
    ]

    regional_columns = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }
    regional_sales = [
        {
            "name": region,
            "sales": round(float(filtered[column].fillna(0).sum()), 2)
        }
        for region, column in regional_columns.items()
    ]

    insights = []

    if not genre_data.empty:
        insights.append(
            f"{genre_data.index[0]} is the top-selling genre "
            f"with {genre_data.iloc[0]:.2f} million units."
        )

    if not platform_data.empty:
        insights.append(
            f"{platform_data.index[0]} is the leading platform "
            f"with {platform_data.iloc[0]:.2f} million units."
        )

    if not yearly_data.empty:
        best_year = yearly_data.idxmax()
        insights.append(
            f"{int(best_year)} recorded the highest sales "
            f"with {yearly_data.max():.2f} million units."
        )

    if not top_games_df.empty:
        best_game = top_games_df.iloc[0]
        insights.append(
            f"{best_game['Name']} is the highest-selling game "
            f"with {best_game['Global_Sales']:.2f} million units."
        )

    return {
        "summary": {
            "total_games": total_games,
            "global_sales": round(global_sales, 2),
            "average_sales": round(average_sales, 2),
            "total_publishers": total_publishers
        },
        "genre_sales": genre_sales,
        "platform_sales": platform_sales,
        "yearly_sales": yearly_sales,
        "top_games": top_games,
        "regional_sales": regional_sales,
        "insights": insights
    }


# ==========================================
# MACHINE LEARNING CONFIGURATION
# ==========================================

ML_FEATURES = ["Platform", "Genre", "Publisher", "Year"]
ML_TARGET = "Global_Sales"


# ==========================================
# PREDICTION REQUEST MODEL
# ==========================================

class PredictionRequest(BaseModel):
    platform: str = Field(min_length=1)
    genre: str = Field(min_length=1)
    publisher: str = Field(min_length=1)
    year: int = Field(ge=1980, le=2035)


# ==========================================
# TRAIN AND EVALUATE ML MODEL
# ==========================================

@lru_cache(maxsize=1)
def train_ml_model():
    df = load_dataset()

    model_df = df[ML_FEATURES + [ML_TARGET]].copy()
    model_df[ML_TARGET] = pd.to_numeric(
        model_df[ML_TARGET], errors="coerce"
    )
    model_df["Year"] = pd.to_numeric(
        model_df["Year"], errors="coerce"
    )
    model_df = model_df.dropna(subset=[ML_TARGET])

    if len(model_df) < 20:
        raise HTTPException(
            status_code=500,
            detail="Not enough data to train the ML model."
        )

    threshold = float(model_df[ML_TARGET].median())
    y = (model_df[ML_TARGET] >= threshold).astype(int)
    X = model_df[ML_FEATURES].copy()

    if y.nunique() < 2 or y.value_counts().min() < 2:
        raise HTTPException(
            status_code=500,
            detail="Dataset does not contain enough examples in both sales categories."
        )

    categorical_features = ["Platform", "Genre", "Publisher"]
    numerical_features = ["Year"]

    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore"))
        ]
    )

    numerical_pipeline = Pipeline(
        steps=[("imputer", SimpleImputer(strategy="median"))]
    )

    preprocessing = ColumnTransformer(
        transformers=[
            ("categorical", categorical_pipeline, categorical_features),
            ("numerical", numerical_pipeline, numerical_features)
        ]
    )

    model = Pipeline(
        steps=[
            ("preprocessing", preprocessing),
            (
                "classifier",
                DecisionTreeClassifier(
                    max_depth=12,
                    min_samples_leaf=5,
                    class_weight="balanced",
                    random_state=42
                )
            )
        ]
    )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    metrics = {
        "accuracy": round(float(accuracy_score(y_test, predictions)) * 100, 2),
        "precision": round(float(precision_score(y_test, predictions, zero_division=0)) * 100, 2),
        "recall": round(float(recall_score(y_test, predictions, zero_division=0)) * 100, 2),
        "f1_score": round(float(f1_score(y_test, predictions, zero_division=0)) * 100, 2),
        "confusion_matrix": confusion_matrix(
            y_test, predictions, labels=[0, 1]
        ).tolist(),
        "training_records": int(len(X_train)),
        "testing_records": int(len(X_test))
    }

    return model, threshold, metrics, model_df


# ==========================================
# ML FILTER OPTIONS
# ==========================================

@app.get("/api/ml/options")
def ml_options():
    df = load_dataset()

    return {
        "platforms": sorted(df["Platform"].dropna().astype(str).unique().tolist()),
        "genres": sorted(df["Genre"].dropna().astype(str).unique().tolist()),
        "publishers": sorted(df["Publisher"].dropna().astype(str).unique().tolist()),
        "years": sorted(df["Year"].dropna().astype(int).unique().tolist())
    }


# ==========================================
# ML MODEL PERFORMANCE
# ==========================================

@app.get("/api/ml/model-info")
def ml_model_info():
    model, threshold, metrics, model_df = train_ml_model()

    return {
        "model_name": "Decision Tree Classifier",
        "target": "High Sales / Low Sales",
        "sales_threshold": round(threshold, 2),
        "sales_unit": "million units",
        "features": ML_FEATURES,
        "total_records": int(len(model_df)),
        "metrics": metrics,
        "classes": {
            "0": "Low Sales",
            "1": "High Sales"
        }
    }


# ==========================================
# ML SALES PREDICTION
# ==========================================

@app.post("/api/ml/predict")
def predict_game_sales(request: PredictionRequest):
    model, threshold, metrics, model_df = train_ml_model()

    # Validate values against the available dataset categories.
    valid_platforms = set(model_df["Platform"].dropna().astype(str))
    valid_genres = set(model_df["Genre"].dropna().astype(str))
    valid_publishers = set(model_df["Publisher"].dropna().astype(str))

    if request.platform not in valid_platforms:
        raise HTTPException(status_code=400, detail="Unknown platform. Choose a platform from /api/ml/options.")
    if request.genre not in valid_genres:
        raise HTTPException(status_code=400, detail="Unknown genre. Choose a genre from /api/ml/options.")
    if request.publisher not in valid_publishers:
        raise HTTPException(status_code=400, detail="Unknown publisher. Choose a publisher from /api/ml/options.")

    input_data = pd.DataFrame([
        {
            "Platform": request.platform,
            "Genre": request.genre,
            "Publisher": request.publisher,
            "Year": request.year
        }
    ])

    try:
        prediction = int(model.predict(input_data)[0])
        probabilities = model.predict_proba(input_data)[0]
        classes = list(model.classes_)

        low_probability = float(probabilities[classes.index(0)])
        high_probability = float(probabilities[classes.index(1)])
        predicted_probability = high_probability if prediction == 1 else low_probability

        return {
            "prediction": "High Sales" if prediction == 1 else "Low Sales",
            "predicted_class": prediction,
            "estimated_probability": round(predicted_probability * 100, 2),
            "high_sales_probability": round(high_probability * 100, 2),
            "low_sales_probability": round(low_probability * 100, 2),
            "sales_threshold": round(threshold, 2),
            "sales_unit": "million units",
            "input": {
                "platform": request.platform,
                "genre": request.genre,
                "publisher": request.publisher,
                "year": request.year
            },
            "model": "Decision Tree Classifier",
            "note": (
                "This is a model-based category estimate, not a guaranteed "
                "sales forecast. The probability is the model's estimated class probability."
            )
        }

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(error)}"
        )


# ==========================================
# RUN APPLICATION
# ==========================================
# Start locally using:
# uvicorn main:app --reload
#
# Start on Render using:
# uvicorn main:app --host 0.0.0.0 --port $PORT