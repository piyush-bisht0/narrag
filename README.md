# GOLDRET - Narrative Intelligence Platform

A cognitive architecture for narrative analysis, mutation tracking, and strategic intelligence using Qdrant vector database.

## 🎯 What This System Does

1. **Collects** narratives from news sources (RSS, Reddit, HN)
2. **Deconstructs** them into structured components (framing, actors, tone)
3. **Stores** multi-vector embeddings in Qdrant
4. **Detects** how narratives mutate and evolve over time
5. **Predicts** outcomes based on historical patterns
6. **Generates** strategic intelligence reports

## 📁 Project Structure

```
nar_rag/
├── data_pipeline/       # Data ingestion & processing
│   ├── config.py        # LLM, embedding, source configs
│   ├── services/
│   │   ├── embeddings.py   # Dense, Sparse, Image embeddings
│   │   ├── llm.py          # Gemini narrative extraction
│   │   ├── collectors.py   # RSS, Reddit, HN fetchers
│   │   └── ingestion.py    # Full pipeline
│   └── README.md
│
├── memory/              # Qdrant storage layer
│   ├── config.py        # Qdrant connection settings
│   ├── services/
│   │   ├── qdrant_client.py  # Core Qdrant wrapper
│   │   ├── retrieval.py      # Search logic
│   │   └── management.py     # Decay, snapshots
│   └── README.md
│
├── agents/              # Intelligence agents
│   ├── config.py        # Agent thresholds
│   ├── services/
│   │   ├── mutation.py     # Narrative spin detection
│   │   ├── outcome.py      # Historical outcome tracing
│   │   ├── evolution.py    # Multi-temporal analysis
│   │   └── meta.py         # Strategic synthesis
│   └── README.md
│
├── api/                 # FastAPI backend
│   ├── routes/
│   └── main.py
│
├── frontend/            # React UI
│   └── src/components/
│       ├── NarrativeAnalyzer.jsx  # Search & mutation detection
│       ├── IntelligenceReports.jsx # Strategic briefings
│       └── SystemDashboard.jsx     # Health & controls
│
├── services/            # Legacy services (still functional)
├── run.py               # Master launcher
└── README.md
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
cd frontend && npm install && cd ..
```

### 2. Configure Environment
```bash
cp .env.example .env
# Add your GEMINI_API_KEY
```

### 3. Run the System
```bash
python run.py
```

- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs

## 🔧 Qdrant Features Used

| Feature | Usage |
|---------|-------|
| **Named Vectors** | 3 vectors per point: `text_dense`, `text_sparse`, `image_clip` |
| **Hybrid Search (RRF)** | Fuses dense + sparse for best results |
| **Discovery API** | Powers mutation detection (recommend with +/- vectors) |
| **Sparse Vectors** | Keyword matching for precise retrieval |
| **Payload Indexing** | Fast filtering on timestamp, source, tags |
| **Scroll API** | Batch processing for decay simulation |

## 📊 Frontend Views

### Analyzer
- **Search Memory**: Find semantically similar narratives
- **Detect Mutations**: Track how narratives spin/evolve

### Reports
- **Strategic Intelligence**: Generate comprehensive briefings
- **Dominance Analysis**: See which narratives are winning
- **Conflict Detection**: Identify competing frames

### System
- **Health Status**: Qdrant connection status
- **Memory Stats**: Points, sources, variants
- **Actions**: Trigger ingestion, run decay

## 🧪 Test Individual Services

```bash
# Test embeddings & LLM
python data_pipeline/run.py

# Test Qdrant connection
python memory/run.py

# Test agents (requires data)
python agents/run.py
```
