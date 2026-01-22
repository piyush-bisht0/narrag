# Narrative Memory System

A multi-vector memory system for tracking and analyzing narrative patterns across news and social media. Built on Qdrant vector database with advanced features including hybrid search, temporal decay, and LLM-powered narrative extraction.

## 🧠 How Narrative Extraction Works

The core of this system is its ability to "read between the lines." Instead of just summarizing text, it uses an LLM (Gemini) to fully deconstruct the story structure.

### The 4-Step Process:

1.  **Ingestion**: We scrape raw text from high-quality sources (TechCrunch, Wired, The Verge).
2.  **Deconstruction**: The LLM analyzes the text not as data, but as a *story*. It looks for:
    *   **Framing**: The "lens" through which the story is told (e.g., *"Technological Optimism"* vs *"Corporate Dystopia"*).
    *   **Causal Structure**: The implied argument (e.g., *"Because AI advances, regulation becomes obsolete"*).
    *   **Actor Dynamics**: Who is cast as the **Hero** (e.g., Open Source), the **Villain** (e.g., Closed Monopolies), and the **Victim** (e.g., Artists).
3.  **Vectorization**: We convert this deconstructed narrative into mathematical vectors (Dense + Sparse + Image) and store them in Qdrant.
4.  **Recall**: When you search, we don't just match keywords. We match *narrative patterns*. Searching for "innovation risk" might find stories about "biotech ethics" because they share the same underlying narrative structure.

## Features

### Core Capabilities
- **Multi-Vector Storage**: Each memory point contains:
  - Dense embedding (768-dim, semantic similarity via all-mpnet-base-v2)
  - Sparse embedding (keyword matching via TF-IDF)
  - Image embedding (512-dim, visual similarity via CLIP)

- **Smart Ingestion**: 
  - **Deduplication**: Items >90% similar reinforce existing memories
  - **Variant Tracking**: Items 75-90% similar are linked as variants
  - **Narrative Extraction**: Gemini extracts framing, tone, and pattern tags

- **Hybrid Search**: Combines dense, sparse, and image search using Reciprocal Rank Fusion (RRF)

### Data Sources
- RSS feeds (BBC, NPR, Ars Technica, Reuters)
- Reddit (r/technology, r/Futurology, r/science)
- Hacker News (via Algolia API)

## Setup

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
Copy `.env.example` to `.env` and add your keys:
```bash
cp .env.example .env
```

Required:
- `GEMINI_API_KEY`: For narrative extraction

Optional (Qdrant Cloud):
- `QDRANT_URL`: Your Qdrant Cloud endpoint
- `QDRANT_API_KEY`: Your Qdrant API key

If Qdrant Cloud is not configured, the system uses local embedded storage.

### 3. Run Ingestion

**Full ingestion with LLM narrative extraction:**
```bash
python main.py
```

**Fast mode (skip LLM, for testing):**
```bash
python main.py --fast
```

**Generate synthetic anchors only:**
```bash
python main.py --anchors
```

## Project Structure

```
nar_rag/
├── config/
│   ├── __init__.py
│   └── settings.py          # Configuration from environment
├── services/
│   ├── __init__.py
│   ├── qdrant_service.py    # Qdrant client wrapper
│   ├── embedding_service.py # Dense, sparse, image embeddings
│   ├── llm_service.py       # Gemini narrative extraction
│   ├── data_collectors.py   # RSS, Reddit, HN fetchers
│   └── ingestion_service.py # Smart ingestion pipeline
├── scripts/
│   ├── __init__.py
│   ├── generate_anchors.py  # Create synthetic narrative anchors
│   └── demo_search.py       # CLI search demo
├── main.py                  # Entry point
├── requirements.txt
├── docker-compose.yml       # Optional Docker Qdrant
└── .env                     # Environment variables
```

## Why Qdrant?

This project demonstrates Qdrant's advanced features:

| Feature | Usage |
|---------|-------|
| **Named Vectors** | Store text, sparse, and image embeddings per point |
| **Sparse Vectors** | Enable keyword matching alongside semantic search |
| **Hybrid Search (RRF)** | Combine multiple vector searches with fusion |
| **Payload Indexing** | Fast filtering on timestamp, source, tags |
| **Scroll API** | Efficient batch operations for decay simulation |

## Coming Soon

- [ ] Advanced retrieval pipeline (discovery search, outcome attribution)
- [ ] Memory management (decay, snapshots, time-travel)
- [ ] FastAPI backend with REST endpoints
- [ ] React frontend for visualization
