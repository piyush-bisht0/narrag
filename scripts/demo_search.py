from services.embedding_service import embedding_generator
from services.qdrant_service import NarrativeMemoryClient
import argparse

def search_memory(query, mode="dense"):
    client = NarrativeMemoryClient()
    print(f"\n--- Searching for: '{query}' (Mode: {mode}) ---")
    
    if mode == "dense":
        vector = embedding_generator.generate_dense(query)
        vector_name = "text_dense"
    elif mode == "sparse":
        # Note: In a real app we'd need the same sparse embedding logic
        # For this demo, we use the simple one in embedding_service
        vector = embedding_generator.generate_sparse(query)
        vector_name = "text_sparse"
    elif mode == "image":
        # Assume query is a URL for image search
        vector = embedding_generator.generate_image(query)
        vector_name = "image_clip"
    else:
        print("Unknown mode")
        return

    if vector is None:
        print("Could not generate vector.")
        return

    results = client.search_similar(vector_name, vector, limit=5, score_threshold=0.0)
    
    if not results:
        print("No results found.")
        return

    for hit in results:
        payload = hit.payload
        print(f"\n[Score: {hit.score:.4f}] {payload.get('title', 'No Title')}")
        print(f"Source: {payload.get('source')} | Date: {payload.get('timestamp')}")
        print(f"Tags: {payload.get('tags')}")
        print(f"Ref-Count: {payload.get('reinforcement_count')}")
        print(f"Narrative: {payload.get('narrative_framing')}")
        print(f"URL: {payload.get('url')}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Search Narrative Memory")
    parser.add_argument("query", type=str, help="Search query text (or Image URL for image mode)")
    parser.add_argument("--mode", type=str, default="dense", choices=["dense", "sparse", "image"], help="Search mode")
    
    args = parser.parse_args()
    search_memory(args.query, args.mode)
