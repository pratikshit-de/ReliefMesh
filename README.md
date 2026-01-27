# ReliefMesh 🇮🇳
### *AI-Driven Disaster Logistics Platform (Lakehouse Architecture)*

**ReliefMesh** is an end-to-end data engineering platform designed to resolve the "Last Mile" logistics gap in humanitarian crises. It ingests high-velocity, unstructured communications (SMS, WhatsApp, Hinglish text) and uses **GenAI Agents (GPT-OSS-120B)** to instantly standardize them into actionable insights for relief commanders.

---

## 🏗️ Architecture

This project implements a **Medallion Architecture** using **Databricks**, **Delta Lake**, and **OpenAI's GPT-OSS-120B**.

```mermaid
graph LR
    A["Unstructured Chaos<br>(SMS/WhatsApp/Logs)"] -->|Ingestion| B[("Bronze Layer<br>Raw Data Lake")]
    B -->|"Spark Streaming + GPT-OSS-120B"| C[("Silver Layer<br>Refined Delta Tables")]
    C -->|"Aggregation Logic"| D[("Gold Layer<br>Business Aggregates")]
    D -->|"API via Next.js"| E["Real-Time Dashboard<br>(Vercel)"]
