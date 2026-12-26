# 🎮 GameScope Analytics

### Video Game Sales Intelligence Platform

An interactive data analytics and machine learning platform that explores global video game sales, identifies industry trends, compares regional performance, and predicts sales categories using machine learning.

\<p align="center">   \<strong>Built with React · FastAPI · Python · Pandas · Scikit-learn\</strong> \</p>

---

## 🚀 Project Overview

GameScope Analytics transforms video game sales data into meaningful insights through an interactive dashboard and machine learning.

The platform uses the Video Game Sales dataset containing **16,598 game records** to explore sales trends across platforms, genres, publishers, and regions.

## ✨ Key Features

- 📊 **Interactive Dashboard** — Overall sales statistics and industry insights.
- 🎮 **Games Explorer** — Explore and filter video game records.
- 📈 **Sales Analysis** — Analyze sales by year, genre, and platform.
- 🏆 **Top Games** — Discover the highest-selling video games.
- 🌍 **Regional Analysis** — Compare North America, Europe, Japan, and other regions.
- 🧠 **ML Sales Prediction** — Predict high-sales or low-sales categories using a Decision Tree Classifier.
- 🔍 **Advanced Analytics** — Explore detailed trends and data-driven insights.

## 🛠️ Technology Stack

| Category          | Technologies                 |
| ----------------- | ---------------------------- |
| Frontend          | React, Vite, JavaScript      |
| Backend           | Python, FastAPI              |
| Data Analysis     | Pandas, NumPy                |
| Machine Learning  | Scikit-learn, Decision Tree  |
| Visualization     | Interactive dashboard charts |
| Icons             | Lucide React                 |
| Development Tools | VS Code, Git, GitHub         |

## 📂 Project Structure

```text
GameScope-Analytics/
│
├── backend/
│   ├── main.py
│   └── .gitignore
│
├── dataset/
│   └── vgsales.csv
│
├── docs/
│
├── frontend/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── App.jsx
│       │   ├── App.css
│       │   ├── index.css
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
│
├── .gitignore
└── README.md
```

## 📊 Dataset Information

- Total game records: 16,598
- Total global sales: 8,920.44 million units
- Total publishers: 578
- Top genre by sales: Action
- Highest-selling game: Wii Sports
- Wii Sports global sales: 82.74 million units

## 🤖 Machine Learning

The project uses a **Decision Tree Classifier** to categorize games into high-sales and low-sales classes.

**Input Features:**

- Platform
- Genre
- Publisher
- Release Year

**Model Performance:**

| Metric    | Result |
| --------- | -----: |
| Accuracy  | 66.42% |
| Precision | 62.64% |
| Recall    | 84.52% |
| F1 Score  | 71.95% |

The model uses a sales threshold of 0.17 million units to classify sales categories.

*Note: Predictions are model-based category estimates, not guaranteed real-world sales forecasts.*

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/nisarg600/GameScope-Analytics.git
cd GameScope-Analytics
```

### 2. Start the Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install fastapi uvicorn pandas numpy scikit-learn python-multipart
uvicorn main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open a second terminal:

```powershell
cd frontend/frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## 🔗 API Endpoints

| Endpoint                  | Description             |
| ------------------------- | ----------------------- |
| `/api/dashboard`          | Dashboard statistics    |
| `/api/dataset`            | Dataset information     |
| `/api/sales-by-year`      | Yearly sales            |
| `/api/sales-by-genre`     | Genre-wise sales        |
| `/api/top-games`          | Top-selling games       |
| `/api/regional-sales`     | Regional sales          |
| `/api/games`              | Games explorer data     |
| `/api/advanced-analytics` | Advanced analytics      |
| `/api/ml/model-info`      | ML model information    |
| `/api/ml/options`         | Prediction form options |
| `/api/ml/predict`         | ML sales prediction     |

## 🎯 Project Objectives

- Understand video game sales patterns.
- Identify successful genres and platforms.
- Compare global and regional sales.
- Apply machine learning to sales classification.
- Build a full-stack data analytics application.

## 👨‍💻 Author

**Nisarg Pawar**

- GitHub: [@nisarg600](https://github.com/nisarg600)
- LinkedIn: [Nisarg Pawar](https://www.linkedin.com/in/nisarg-pawar-a7650a38/)

---

\<p align="center">   ⭐ If you find this project interesting, consider giving it a star! \</p>

\<p align="center">   © 2026 GameScope Analytics \</p>
