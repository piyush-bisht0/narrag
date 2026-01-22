from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from services.outcome_agent import outcome_agent

router = APIRouter()

class RetrievalRequest(BaseModel):
    query: str
    image_url: Optional[str] = None
    counter_narrative: Optional[str] = None
    time_filter_days: int = 30
    top_k: int = 10

class RetrievalResponse(BaseModel):
    results: List[Dict[str, Any]]
    outcomes: Optional[List[Dict[str, Any]]] = None # To support combined response
    provenance: Dict[str, Any]

@router.post("/retrieve", response_model=RetrievalResponse)
async def retrieve_endpoint(request: RetrievalRequest):
    """
    Full pipeline retrieval: 
    1. Search for current matches.
    2. (Optional) Run outcome tracing for top hits in background or include if fast.
    
    For now, we map this to a combined search.
    """
    import time
    from services.retrieval_service import retrieval_service
    
    start_time = time.time()
    
    # 1. Standard Search
    search_results = retrieval_service.search_narratives(
        text_query=request.query,
        limit=request.top_k,
        days=request.time_filter_days
    )
    
    # 2. Outcome Tracing (Simplistic integration: Trace for top 1 result)
    outcomes = []
    if search_results:
        top_result = search_results[0]
        # We trace outcomes for the 'probe' (the query) using the top result as a proxy 
        # OR we just trace the top result itself to see its history.
        # The user's ArticleAnalyzer calls "fullPipeline" which hits this endpoint.
        # We should run trace_outcomes on the query text itself?
        # "Input: A narrative point (or new article...)"
        
        try:
            trace_result = outcome_agent.trace_outcomes(text=request.query)
            if "outcome_chains" in trace_result:
                outcomes = trace_result["outcome_chains"]
        except Exception as e:
            # Don't fail the whole search if tracing fails
            print(f"Outcome tracing failed: {e}")
            pass

    return {
        "results": [
            {
                "id": p.id,
                "score": p.score,
                "payload": p.payload
            } for p in search_results
        ],
        "outcomes": outcomes,
        "provenance": {
            "total_ms": int((time.time() - start_time) * 1000),
            "total_candidates": len(search_results),
            "version": "1.0.0"
        }
    }
