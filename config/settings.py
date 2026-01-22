import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    """Application settings loaded from environment variables."""
    
    # Gemini API
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # Qdrant Configuration
    # For Qdrant Cloud: set QDRANT_URL and QDRANT_API_KEY
    # For local: leave QDRANT_URL empty, uses QDRANT_PATH for embedded storage
    QDRANT_URL: str = os.getenv("QDRANT_URL", "")  # e.g., "https://xxx.qdrant.io"
    QDRANT_API_KEY: str = os.getenv("QDRANT_API_KEY", "")
    QDRANT_PATH: str = os.getenv("QDRANT_PATH", "./qdrant_local_storage")
    
    # Collection Configuration
    COLLECTION_NAME: str = "narrative_memory"
    
    # Embedding Model Names
    DENSE_MODEL: str = "all-mpnet-base-v2"
    CLIP_MODEL: str = "openai/clip-vit-base-patch32"
    
    # Vector Dimensions
    DENSE_VECTOR_SIZE: int = 768
    IMAGE_VECTOR_SIZE: int = 512
    
    # Ingestion Settings
    SIMILARITY_THRESHOLD: float = 0.90
    VARIANT_THRESHOLD: float = 0.75
    BATCH_SIZE: int = 100
    
    # Decay Settings
    DECAY_LAMBDA: float = 0.01  # Decay rate per day
    FADE_THRESHOLD: float = 0.5

settings = Settings()
