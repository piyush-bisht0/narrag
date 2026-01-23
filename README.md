# Narrative Memory System (GOLDRET)

A cutting-edge cognitive architecture for **Narrative Intelligence**. This platform doesn't just store data; it deconstructs news into structural story components, tracks their evolution over time, and generates strategic intelligence reports using **Gemini 2.0 Flash** and **Qdrant Vector Database**.

---

## 🎯 Central Objectives
- **Deconstruction**: Extract the "DNA" of a story (Framing, Actors, Causal Logic).
- **Multi-Vector Memory**: Store conceptual (Dense), keyword (Sparse), and visual (Image/CLIP) facets of Every narrative.
- **Temporal Insight**: Detect how a story mutations across weeks or months.
- **Strategic Synthesis**: Orchestrating multiple AI agents to write professional briefings.

---

## 🚀 End-to-End Setup

### 1. Prerequisites
- **Python 3.10+**
- **Node.js 18+** (for frontend)
- **Qdrant Cloud Account** (or local Docker instance)
- **Google Gemini API Key**

### 2. Physical Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd nar_rag

# Install Python backend dependencies
pip install -r requirements.txt

# Install Frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
# LLM
GEMINI_API_KEY=your_key_here

# Qdrant (Cloud)
QDRANT_URL=https://your-cluster-url.qdrant.io:6333
QDRANT_API_KEY=your_cluster_api_key

# Optional (Local Storage)
QDRANT_PATH=./qdrant_local_storage
```

---

## 🛠 Running the System

Use the master launcher to start both the API and Frontend concurrently:
```bash
python run.py
```
- **Web Interface**: [http://localhost:5173](http://localhost:5173)
- **API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 📁 System Architecture

| Module | Responsibility |
| :--- | :--- |
| **`data_pipeline/`** | Data collection (RSS, Reddit, HN), Dense/Sparse/Image embedding generation, and LLM-based narrative extraction. |
| **`memory/`** | Master wrapper for Qdrant. Implements a 4-stage retrieval pipeline (Hybrid Fusion, Mutation Search, Temporal Reranking). |
| **`agents/`** | Specialized micro-agents for Dominance analysis, Evolution tracking, Fact-checking, and Strategic Synthesis. |
| **`api/`** | FastAPI endpoints for ingestion, search, and reporting. |
| **`frontend/`** | Modern React dashboard for visualizing narrative clusters and trends. |

---

## 🔍 Core API Usage

### 1. Trigger Ingestion
Start the "sensor" layer to crawl news and extract narratives:
```powershell
Invoke-RestMethod -Uri http://localhost:8000/api/ingest -Method Post -ContentType "application/json" -Body '{}'
```

### 2. Strategic Retrieval
Query the 4-stage pipeline for a specific topic:
```powershell
Invoke-RestMethod -Uri http://localhost:8000/api/retrieve -Method Post -ContentType "application/json" -Body '{"query": "AI Regulation"}'
```

### 3. Generate Intelligence Report
Orchestrate all agents to write a comprehensive briefing:
```powershell
Invoke-RestMethod -Uri http://localhost:8000/api/report -Method Post -ContentType "application/json" -Body '{"topic": "Technology", "days": 30}'
```

---

## 🧬 Technical Stack Highlights
- **LLM**: Google Gemini 2.0 Flash (via `google-genai`).
- **Vector DB**: Qdrant 1.12.0 (using RRF Hybrid Search and Discovery API).
- **Embeddings**: Sentence-Transformers (`all-mpnet-base-v2`) & CLIP.
- **Framework**: FastAPI (Backend) & React with Vite (Frontend).

---

## 🧪 Service Diagnostics
Test individual modules to ensure connectivity:
```bash
python data_pipeline/run.py  # Test Embeddings & LLM
python memory/run.py         # Test Qdrant Connection
python agents/run.py         # Test Agent Workflows
```

*For more in-depth technical details, see [info.md](./info.md).*
