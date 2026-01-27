# ReliefMesh 🇮🇳
### *AI-Driven Disaster Logistics Platform (Lakehouse Architecture)*

**ReliefMesh** is an end-to-end data engineering platform designed to resolve the "Last Mile" logistics gap in humanitarian crises. It ingests high-velocity, unstructured communications (SMS, WhatsApp, Hinglish text) and uses **GenAI Agents (GPT-OSS-120B)** to instantly standardize them into actionable insights for relief commanders.

---

## 🏗️ Architecture

This project implements a **Medallion Architecture** using **Databricks**, **Delta Lake**, and **OpenAI's GPT-OSS-120B**.

## 🔹 **Pipeline Layers**

    Bronze Layer: Raw ingestion of chaotic, unstructured messages (e.g., "Bhai need 500 packets water").
    Silver Layer (The Brain): Uses GPT-OSS-120B as a Spark UDF to parse entities, standardize "Hinglish" to English, and infer urgency levels.
    Gold Layer: Aggregated views for "Resource Gaps" and "Critical Heatmaps."Serving Layer: A Next.js dashboard connected via Databricks SQL API for real-time visualization.

## 🚀 Key Features
    🤖 GenAI-Powered ETL: Replaces brittle Regex logic with LLMs to handle schema drift and multilingual code-mixing (Hindi/English).
    🇮🇳 Code-Mixed Support: Specifically tuned to understand Indian context (e.g., "Jaldi bhejo" = High Urgency) using few-shot prompting techniques.
    ⚡ High-Performance Pipeline: Optimized Spark jobs with Z-Ordering and Partitioning to handle scaling data loads.
    🛡️ Quality Gates: Implemented "Mock" fallbacks and rate-limit handling (Exponential Backoff) for API resilience.
    📊 Live Dashboard: Full-stack integration showing real-time supply vs. demand gaps.

## 🛠️ Tech Stack

| Component            | Technology |
|---------------------|------------|
| Cloud & Compute     | Databricks Community Edition (Spark 3.x) |
| Storage Format      | Delta Lake (Parquet) |
| AI / LLM            | GPT-OSS-120B (OpenAI) |
| Orchestration       | Databricks Notebook Workflows |
| Frontend            | Next.js (React), Recharts, Tailwind CSS |
| Deployment          | Vercel |


```mermaid
graph LR
    A["Unstructured Chaos<br>(SMS/WhatsApp/Logs)"] -->|Ingestion| B[("Bronze Layer<br>Raw Data Lake")]
    B -->|"Spark Streaming + GPT-OSS-120B"| C[("Silver Layer<br>Refined Delta Tables")]
    C -->|"Aggregation Logic"| D[("Gold Layer<br>Business Aggregates")]
    D -->|"API via Next.js"| E["Real-Time Dashboard<br>(Vercel)"]


