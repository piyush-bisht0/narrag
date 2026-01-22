"""
Qdrant Service - Multi-Vector Narrative Memory Client

This module provides the core Qdrant client wrapper with:
- Multi-vector support (dense, sparse, image)
- Qdrant Cloud and local storage support
- Hybrid search with RRF fusion
- Batch operations
"""

from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.models import SparseVector
from config.settings import settings
from typing import List, Dict, Any, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class NarrativeMemoryClient:
    """
    Qdrant client wrapper for the Narrative Memory System.
    
    Supports:
    - Named vectors: text_dense (768d), text_sparse (sparse), image_clip (512d)
    - Payload indexing on timestamp, source, narrative_tags
    - Hybrid search with RRF fusion
    """
    
    def __init__(self):
        self.client = self._create_client()
        self.collection_name = settings.COLLECTION_NAME
        self._ensure_collection()
    
    def _create_client(self) -> QdrantClient:
        """Create Qdrant client based on configuration."""
        if settings.QDRANT_URL:
            # Qdrant Cloud connection
            logger.info(f"Connecting to Qdrant Cloud: {settings.QDRANT_URL}")
            return QdrantClient(
                url=settings.QDRANT_URL,
                api_key=settings.QDRANT_API_KEY,
            )
        else:
            # Local embedded storage
            logger.info(f"Using local Qdrant storage: {settings.QDRANT_PATH}")
            return QdrantClient(path=settings.QDRANT_PATH)
    
    def _ensure_collection(self):
        """Create collection if it doesn't exist."""
        collections = self.client.get_collections().collections
        exists = any(c.name == self.collection_name for c in collections)
        
        if not exists:
            logger.info(f"Creating collection '{self.collection_name}'...")
            
            # Create collection with multiple named vectors
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config={
                    "text_dense": models.VectorParams(
                        size=settings.DENSE_VECTOR_SIZE,
                        distance=models.Distance.COSINE
                    ),
                    "image_clip": models.VectorParams(
                        size=settings.IMAGE_VECTOR_SIZE,
                        distance=models.Distance.COSINE
                    ),
                },
                sparse_vectors_config={
                    "text_sparse": models.SparseVectorParams()
                },
                # Optimizer config for better performance
                optimizers_config=models.OptimizersConfigDiff(
                    indexing_threshold=20000,
                ),
            )
            
            # Create payload indexes for efficient filtering
            self._create_payload_indexes()
            logger.info("Collection created successfully.")
        else:
            logger.info(f"Collection '{self.collection_name}' already exists.")
    
    def _create_payload_indexes(self):
        """Create indexes on frequently filtered payload fields."""
        indexes = [
            ("timestamp", models.PayloadSchemaType.INTEGER),
            ("source", models.PayloadSchemaType.KEYWORD),
            ("narrative_tags", models.PayloadSchemaType.KEYWORD),
            ("is_anchor", models.PayloadSchemaType.BOOL),
            ("is_faded", models.PayloadSchemaType.BOOL),
        ]
        for field, schema_type in indexes:
            try:
                self.client.create_payload_index(
                    collection_name=self.collection_name,
                    field_name=field,
                    field_schema=schema_type
                )
            except Exception as e:
                logger.warning(f"Index creation for '{field}' failed: {e}")
    
    def upsert_point(
        self,
        point_id: str,
        dense_vector: List[float],
        sparse_vector: Dict[str, Any],  # {"indices": [...], "values": [...]}
        image_vector: Optional[List[float]],
        payload: Dict[str, Any]
    ):
        """
        Upsert a single point with all vector types.
        
        Args:
            point_id: Unique identifier for the point
            dense_vector: 768-dim dense text embedding
            sparse_vector: Dict with 'indices' and 'values' keys
            image_vector: 512-dim CLIP embedding (optional, can be None)
            payload: Metadata payload
        """
        vectors = {
            "text_dense": dense_vector,
            "text_sparse": SparseVector(
                indices=sparse_vector["indices"],
                values=sparse_vector["values"]
            )
        }
        
        # Handle optional image vector
        if image_vector:
            vectors["image_clip"] = image_vector
        else:
            # Use zero vector if no image
            vectors["image_clip"] = [0.0] * settings.IMAGE_VECTOR_SIZE
        
        self.client.upsert(
            collection_name=self.collection_name,
            points=[
                models.PointStruct(
                    id=point_id,
                    vector=vectors,
                    payload=payload
                )
            ]
        )
    
    def batch_upsert(self, points: List[Dict[str, Any]]):
        """
        Batch upsert multiple points.
        
        Args:
            points: List of dicts with keys: id, dense_vector, sparse_vector, image_vector, payload
        """
        point_structs = []
        for p in points:
            vectors = {
                "text_dense": p["dense_vector"],
                "text_sparse": SparseVector(
                    indices=p["sparse_vector"]["indices"],
                    values=p["sparse_vector"]["values"]
                ),
                "image_clip": p.get("image_vector") or [0.0] * settings.IMAGE_VECTOR_SIZE
            }
            point_structs.append(
                models.PointStruct(
                    id=p["id"],
                    vector=vectors,
                    payload=p["payload"]
                )
            )
        
        self.client.upsert(
            collection_name=self.collection_name,
            points=point_structs
        )
        logger.info(f"Batch upserted {len(points)} points.")
    
    def search_dense(
        self,
        query_vector: List[float],
        limit: int = 10,
        score_threshold: float = 0.0,
        filter_conditions: Optional[models.Filter] = None
    ) -> List[models.ScoredPoint]:
        """Search using dense text embedding."""
        return self.client.search(
            collection_name=self.collection_name,
            query_vector=models.NamedVector(
                name="text_dense",
                vector=query_vector
            ),
            limit=limit,
            score_threshold=score_threshold,
            query_filter=filter_conditions
        )
    
    def search_sparse(
        self,
        sparse_vector: Dict[str, Any],
        limit: int = 10,
        filter_conditions: Optional[models.Filter] = None
    ) -> List[models.ScoredPoint]:
        """Search using sparse text vector."""
        return self.client.search(
            collection_name=self.collection_name,
            query_vector=models.NamedSparseVector(
                name="text_sparse",
                vector=SparseVector(
                    indices=sparse_vector["indices"],
                    values=sparse_vector["values"]
                )
            ),
            limit=limit,
            query_filter=filter_conditions
        )
    
    def search_image(
        self,
        image_vector: List[float],
        limit: int = 10,
        filter_conditions: Optional[models.Filter] = None
    ) -> List[models.ScoredPoint]:
        """Search using image embedding."""
        return self.client.search(
            collection_name=self.collection_name,
            query_vector=models.NamedVector(
                name="image_clip",
                vector=image_vector
            ),
            limit=limit,
            query_filter=filter_conditions
        )

    def recommend_narratives(
        self,
        positive_vectors: List[List[float]],
        negative_vectors: Optional[List[List[float]]] = None,
        limit: int = 10,
        filter_conditions: Optional[models.Filter] = None,
        score_threshold: float = 0.0
    ) -> List[models.ScoredPoint]:
        """
        Find narratives similar to positive vectors and dissimilar to negative vectors.
        Maps to Qdrant's recommend API.
        """
        return self.client.recommend(
            collection_name=self.collection_name,
            positive=positive_vectors,
            negative=negative_vectors if negative_vectors else [],
            using="text_dense",
            limit=limit,
            query_filter=filter_conditions,
            score_threshold=score_threshold
        )
    
    def hybrid_search_rrf(
        self,
        dense_vector: List[float],
        sparse_vector: Dict[str, Any],
        image_vector: Optional[List[float]] = None,
        limit: int = 10,
        filter_conditions: Optional[models.Filter] = None
    ) -> List[models.ScoredPoint]:
        """
        Hybrid search using Reciprocal Rank Fusion.
        
        Combines results from dense, sparse, and optionally image searches
        using Qdrant's native RRF fusion.
        """
        prefetch = [
            models.Prefetch(
                query=dense_vector,
                using="text_dense",
                limit=limit * 2
            ),
            models.Prefetch(
                query=SparseVector(
                    indices=sparse_vector["indices"],
                    values=sparse_vector["values"]
                ),
                using="text_sparse",
                limit=limit * 2
            ),
        ]
        
        if image_vector:
            prefetch.append(
                models.Prefetch(
                    query=image_vector,
                    using="image_clip",
                    limit=limit * 2
                )
            )
        
        return self.client.query_points(
            collection_name=self.collection_name,
            prefetch=prefetch,
            query=models.FusionQuery(fusion=models.Fusion.RRF),
            limit=limit,
            query_filter=filter_conditions
        ).points
    
    def update_payload(self, point_ids: List[str], payload: Dict[str, Any]):
        """Update payload for specified points."""
        self.client.set_payload(
            collection_name=self.collection_name,
            payload=payload,
            points=point_ids
        )
    
    def scroll_all(
        self,
        limit: int = 100,
        filter_conditions: Optional[models.Filter] = None,
        with_vectors: bool = False
    ):
        """
        Generator to scroll through all points in the collection.
        
        Yields batches of points.
        """
        offset = None
        while True:
            results, next_offset = self.client.scroll(
                collection_name=self.collection_name,
                limit=limit,
                offset=offset,
                with_payload=True,
                with_vectors=with_vectors,
                scroll_filter=filter_conditions
            )
            if not results:
                break
            yield results
            offset = next_offset
            if offset is None:
                break
    
    def get_collection_info(self) -> Dict[str, Any]:
        """Get collection statistics."""
        info = self.client.get_collection(self.collection_name)
        return {
            "points_count": info.points_count,
            "vectors_count": info.vectors_count,
            "indexed_vectors_count": info.indexed_vectors_count,
            "status": info.status,
        }
    
    def delete_collection(self):
        """Delete the collection. Use with caution!"""
        self.client.delete_collection(self.collection_name)
        logger.warning(f"Deleted collection '{self.collection_name}'.")
