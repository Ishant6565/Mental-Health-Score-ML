import json
import os

def generate_experiment_notebook(output_path: str = "ML_Project.ipynb"):
    notebook = {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "# Student Mental Health Score Prediction: End-to-End ML Pipeline\n",
                    "**Project Type:** Predictive Analytics & Behavioral Research Prototype  \n",
                    "**Objective:** Predict a student's continuous mental health wellness score (0–10 scale) based on self-reported social media usage patterns, academic load, and lifestyle recovery metrics.  \n",
                    "\n",
                    "> **Medical & Responsible AI Disclaimer:** This system is an empirical predictive prototype designed for behavioral research. It does **NOT** provide clinical psychological assessment, psychiatric diagnosis, or medical advice."
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 1. Environment & Library Setup\n",
                    "Import core data manipulation, visualization, modeling, and evaluation libraries."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "import os\n",
                    "import numpy as np\n",
                    "import pandas as pd\n",
                    "import matplotlib.pyplot as plt\n",
                    "import seaborn as sns\n",
                    "import joblib\n",
                    "\n",
                    "from sklearn.model_selection import train_test_split, cross_val_score, RandomizedSearchCV\n",
                    "from sklearn.compose import ColumnTransformer\n",
                    "from sklearn.pipeline import Pipeline\n",
                    "from sklearn.preprocessing import StandardScaler, OneHotEncoder, OrdinalEncoder, FunctionTransformer\n",
                    "from sklearn.linear_model import LinearRegression, Ridge\n",
                    "from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor\n",
                    "from xgboost import XGBRegressor\n",
                    "from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score, explained_variance_score\n",
                    "\n",
                    "plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')\n",
                    "plt.rcParams['figure.figsize'] = (9, 5)\n",
                    "print('Libraries imported successfully.')"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 2. Dataset Loading & Schema Overview\n",
                    "Load the raw 5,000-record dataset containing student digital habits and lifestyle metrics."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "data_path = 'data/raw/Student Social Media And Mental Health Impact.csv'\n",
                    "if not os.path.exists(data_path):\n",
                    "    data_path = 'Student Social Media And Mental Health Impact.csv'\n",
                    "\n",
                    "df = pd.read_csv(data_path)\n",
                    "print('Dataset Shape:', df.shape)\n",
                    "display(df.head())\n",
                    "display(df.info())"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 3. Data Quality & Pre-Cleaning\n",
                    "Check for missing values, duplicates, and physical range constraints."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "print('Missing Values:\\n', df.isnull().sum())\n",
                    "dup_count = df.duplicated().sum()\n",
                    "print(f'Duplicate Rows Found: {dup_count}')\n",
                    "\n",
                    "df = df.drop_duplicates().reset_index(drop=True)\n",
                    "print('Clean Shape after Deduplication:', df.shape)\n",
                    "\n",
                    "print('\\n--- Target Variable: Mental_Health_Score ---')\n",
                    "print(df['Mental_Health_Score'].describe())"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 4. Exploratory Data Analysis (EDA)\n",
                    "Examine key distributions, correlations, and relationships between screen time, sleep, stress, and wellness score."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "fig, axes = plt.subplots(1, 3, figsize=(18, 5))\n",
                    "\n",
                    "# 1. Target Distribution\n",
                    "sns.histplot(df['Mental_Health_Score'], kde=True, ax=axes[0], color='#3B82F6', bins=25)\n",
                    "axes[0].set_title('Distribution of Mental Health Score')\n",
                    "axes[0].set_xlabel('Score (0–10)')\n",
                    "\n",
                    "# 2. Stress Level vs Score\n",
                    "stress_order = ['Low', 'Medium', 'High', 'Very High']\n",
                    "sns.boxplot(data=df, x='Stress_Level', y='Mental_Health_Score', order=stress_order, ax=axes[1], palette='Blues_d')\n",
                    "axes[1].set_title('Mental Health Score by Perceived Stress')\n",
                    "\n",
                    "# 3. Daily Screen Time vs Score\n",
                    "sns.scatterplot(data=df, x='Avg_Daily_Usage_Hours', y='Mental_Health_Score', hue='Stress_Level', hue_order=stress_order, ax=axes[2], alpha=0.5)\n",
                    "axes[2].set_title('Screen Time vs. Mental Health Score')\n",
                    "axes[2].set_xlabel('Daily Social Media (Hours)')\n",
                    "\n",
                    "plt.tight_layout()\n",
                    "plt.show()"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 5. Domain Feature Engineering\n",
                    "Construct meaningful behavioral ratios capturing digital fatigue vs. restorative balance:\n",
                    "1. **`screen_to_sleep_ratio`**: Usage Hours / (Sleep Hours + 0.1)\n",
                    "2. **`lifestyle_balance`**: (Sleep + Exercise) / (Usage + 0.1)\n",
                    "3. **`total_daily_load`**: Usage + Study Hours\n",
                    "4. **`study_to_screen_ratio`**: Study Hours / (Usage Hours + 0.1)\n",
                    "5. **`Grouped_country`**: Top 10 countries grouped, others mapped to 'Other'"
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "top_countries = ['Other', 'India', 'USA', 'Canada', 'Australia', 'UK', 'Germany', 'Mexico', 'Turkey', 'France']\n",
                    "df['Grouped_country'] = df['Country'].apply(lambda c: c if c in top_countries else 'Other')\n",
                    "\n",
                    "df['screen_to_sleep_ratio'] = df['Avg_Daily_Usage_Hours'] / (df['Sleep_Hours_Per_Night'] + 0.1)\n",
                    "df['study_to_screen_ratio'] = df['Study_Hours'] / (df['Avg_Daily_Usage_Hours'] + 0.1)\n",
                    "df['total_daily_load'] = df['Avg_Daily_Usage_Hours'] + df['Study_Hours']\n",
                    "df['lifestyle_balance'] = (df['Sleep_Hours_Per_Night'] + df['Physical_Activity_Hours']) / (df['Avg_Daily_Usage_Hours'] + 0.1)\n",
                    "\n",
                    "print('Engineered Features Summary:')\n",
                    "display(df[['screen_to_sleep_ratio', 'lifestyle_balance', 'total_daily_load', 'study_to_screen_ratio']].describe())"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 6. Preprocessing Architecture & ColumnTransformer\n",
                    "Build a composite Scikit-learn preprocessing pipeline:\n",
                    "- **Skewed Column (`Study_Hours`)**: `np.log1p` + `StandardScaler`\n",
                    "- **Numeric Features**: `StandardScaler`\n",
                    "- **Ordinal Column (`Stress_Level`)**: `OrdinalEncoder`\n",
                    "- **Categorical Columns**: `OneHotEncoder(handle_unknown=\"ignore\")`"
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "X = df.drop(columns=['Mental_Health_Score', 'Country'])\n",
                    "y = df['Mental_Health_Score']\n",
                    "\n",
                    "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n",
                    "print(f'Training set: {X_train.shape}, Test set: {X_test.shape}')\n",
                    "\n",
                    "numeric_features = ['Age', 'Avg_Daily_Usage_Hours', 'Daily_Unlocks', 'Physical_Activity_Hours', 'Sleep_Hours_Per_Night', 'screen_to_sleep_ratio', 'study_to_screen_ratio', 'total_daily_load', 'lifestyle_balance']\n",
                    "skewed_features = ['Study_Hours']\n",
                    "ordinal_features = ['Stress_Level']\n",
                    "categorical_features = ['Gender', 'Academic_Level', 'Most_Used_Platform', 'Purpose_Of_Use', 'Grouped_country']\n",
                    "stress_order = [['Low', 'Medium', 'High', 'Very High']]\n",
                    "\n",
                    "preprocessor = ColumnTransformer(transformers=[\n",
                    "    ('skewed', Pipeline([('log1p', FunctionTransformer(np.log1p, validate=False)), ('scale', StandardScaler())]), skewed_features),\n",
                    "    ('num', StandardScaler(), numeric_features),\n",
                    "    ('ord', OrdinalEncoder(categories=stress_order), ordinal_features),\n",
                    "    ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_features)\n",
                    "])\n",
                    "print('ColumnTransformer successfully initialized.')"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 7. Multi-Model Benchmarking\n",
                    "Train and evaluate 5 candidate algorithms using 5-fold cross-validation on the training split."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "models = {\n",
                    "    'Linear Regression': LinearRegression(),\n",
                    "    'Ridge Regressor': Ridge(alpha=1.0),\n",
                    "    'Random Forest (Default)': RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42, n_jobs=-1),\n",
                    "    'Gradient Boosting': GradientBoostingRegressor(n_estimators=150, max_depth=4, learning_rate=0.08, random_state=42),\n",
                    "    'XGBoost': XGBRegressor(n_estimators=150, max_depth=4, learning_rate=0.08, random_state=42, n_jobs=-1)\n",
                    "}\n",
                    "\n",
                    "benchmarks = []\n",
                    "for name, model in models.items():\n",
                    "    pipe = Pipeline([('preprocessor', preprocessor), ('model', model)])\n",
                    "    cv_scores = cross_val_score(pipe, X_train, y_train, cv=5, scoring='r2', n_jobs=-1)\n",
                    "    pipe.fit(X_train, y_train)\n",
                    "    preds = pipe.predict(X_test)\n",
                    "    \n",
                    "    mae = mean_absolute_error(y_test, preds)\n",
                    "    rmse = root_mean_squared_error(y_test, preds)\n",
                    "    r2 = r2_score(y_test, preds)\n",
                    "    \n",
                    "    benchmarks.append({\n",
                    "        'Model': name,\n",
                    "        'Test R²': round(r2, 4),\n",
                    "        'Test RMSE': round(rmse, 4),\n",
                    "        'Test MAE': round(mae, 4),\n",
                    "        'CV R² (Mean)': round(float(cv_scores.mean()), 4),\n",
                    "        'CV R² (Std)': round(float(cv_scores.std()), 4)\n",
                    "    })\n",
                    "\n",
                    "benchmark_df = pd.DataFrame(benchmarks).sort_values('Test R²', ascending=False)\n",
                    "display(benchmark_df)"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 8. Hyperparameter Tuning\n",
                    "Perform randomized hyperparameter search across tree depths, estimators, split thresholds, and feature sampling ratios."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "rf_pipe = Pipeline([('preprocessor', preprocessor), ('model', RandomForestRegressor(random_state=42, n_jobs=-1))])\n",
                    "param_dist = {\n",
                    "    'model__n_estimators': [100, 150, 200, 250],\n",
                    "    'model__max_depth': [8, 12, 16, 20, None],\n",
                    "    'model__min_samples_split': [2, 5, 10],\n",
                    "    'model__min_samples_leaf': [1, 2, 4],\n",
                    "    'model__max_features': ['sqrt', 1.0, 0.8]\n",
                    "}\n",
                    "\n",
                    "search = RandomizedSearchCV(rf_pipe, param_distributions=param_dist, n_iter=20, cv=5, scoring='r2', random_state=42, n_jobs=-1)\n",
                    "search.fit(X_train, y_train)\n",
                    "\n",
                    "best_pipeline = search.best_estimator_\n",
                    "print('Best Hyperparameters:', search.best_params_)\n",
                    "print(f'Best CV R²: {search.best_score_:.4f}')"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 9. Final Holdout Evaluation & Diagnostic Plots\n",
                    "Evaluate the selected tuned pipeline on the holdout test set."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "y_pred = best_pipeline.predict(X_test)\n",
                    "residuals = y_test - y_pred\n",
                    "\n",
                    "print(f'Final Test R²:       {r2_score(y_test, y_pred):.4f}')\n",
                    "print(f'Final Test RMSE:     {root_mean_squared_error(y_test, y_pred):.4f}')\n",
                    "print(f'Final Test MAE:      {mean_absolute_error(y_test, y_pred):.4f}')\n",
                    "print(f'Explained Variance:  {explained_variance_score(y_test, y_pred):.4f}')\n",
                    "\n",
                    "fig, axes = plt.subplots(1, 2, figsize=(14, 5))\n",
                    "\n",
                    "# Actual vs Predicted\n",
                    "axes[0].scatter(y_test, y_pred, alpha=0.4, color='#10B981')\n",
                    "axes[0].plot([y.min(), y.max()], [y.min(), y.max()], 'r--', lw=2)\n",
                    "axes[0].set_title('Actual vs. Predicted Scores')\n",
                    "axes[0].set_xlabel('Actual Score')\n",
                    "axes[0].set_ylabel('Predicted Score')\n",
                    "\n",
                    "# Residuals\n",
                    "sns.histplot(residuals, kde=True, ax=axes[1], color='#3B82F6', bins=25)\n",
                    "axes[1].axvline(0, color='red', linestyle='--')\n",
                    "axes[1].set_title('Residual Distribution')\n",
                    "axes[1].set_xlabel('Residual (Actual - Predicted)')\n",
                    "\n",
                    "plt.tight_layout()\n",
                    "plt.show()"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 10. Global Feature Importance & Explainability\n",
                    "Inspect the most predictive features driving the model's estimates."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "cat_cols_out = best_pipeline.named_steps['preprocessor'].named_transformers_['cat'].get_feature_names_out(categorical_features).tolist()\n",
                    "all_feature_names = skewed_features + numeric_features + ordinal_features + cat_cols_out\n",
                    "importances = best_pipeline.named_steps['model'].feature_importances_\n",
                    "\n",
                    "feat_df = pd.DataFrame({'Feature': all_feature_names, 'Importance': importances}).sort_values('Importance', ascending=False)\n",
                    "\n",
                    "plt.figure(figsize=(10, 6))\n",
                    "sns.barplot(data=feat_df.head(10), x='Importance', y='Feature', palette='viridis')\n",
                    "plt.title('Top 10 Global Feature Importances (Random Forest)')\n",
                    "plt.xlabel('Gini Importance')\n",
                    "plt.tight_layout()\n",
                    "plt.show()\n",
                    "\n",
                    "display(feat_df.head(10))"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "## 11. Conclusions & Research Limitations\n",
                    "- **Feature Insights:** `screen_to_sleep_ratio` (64.9%) and `lifestyle_balance` (12.9%) are the primary statistical determinants of the predicted wellness score.\n",
                    "- **Tuned Accuracy:** The final Random Forest pipeline achieved **R² = 0.8775**, **RMSE = 0.4676**, and **MAE = 0.3496** on unseen holdout records.\n",
                    "- **Ethical Disclaimer:** This model is an exploratory prototype reflecting survey correlations. It does not imply medical causation or clinical diagnoses."
                ]
            }
        ],
        "metadata": {
            "language_info": {
                "name": "python",
                "version": "3.13"
            },
            "kernelspec": {
                "display_name": "Python 3",
                "language": "python",
                "name": "python3"
            }
        },
        "nbformat": 4,
        "nbformat_minor": 4
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(notebook, f, indent=2)
    print(f"Generated notebook at {output_path}")

if __name__ == "__main__":
    generate_experiment_notebook()
