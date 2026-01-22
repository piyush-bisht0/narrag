"""
Main Entry Point - Narrative Memory System

Usage:
    python main.py              # Full ingestion with LLM
    python main.py --fast       # Skip LLM extraction (faster)
    python main.py --anchors    # Only generate anchors
"""

import argparse
import logging
from services.ingestion_service import ingestion_service

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def main():
    parser = argparse.ArgumentParser(description="Narrative Memory Ingestion")
    parser.add_argument(
        "--fast",
        action="store_true",
        help="Skip LLM narrative extraction for faster processing"
    )
    parser.add_argument(
        "--anchors",
        action="store_true",
        help="Only generate synthetic anchors, skip regular ingestion"
    )
    
    args = parser.parse_args()
    
    if args.anchors:
        logger.info("Running anchor generation only...")
        from scripts.generate_anchors import generate_anchors
        generate_anchors()
    else:
        logger.info("Starting Narrative Memory Ingestion...")
        
        if args.fast:
            logger.info("Fast mode: skipping LLM extraction")
        
        stats = ingestion_service.ingest_all(skip_llm=args.fast)
        
        logger.info("=" * 50)
        logger.info("INGESTION COMPLETE")
        logger.info(f"  Processed: {stats['processed']}")
        logger.info(f"  New items: {stats['new']}")
        logger.info(f"  Reinforced: {stats['reinforced']}")
        logger.info(f"  Variants: {stats['variants']}")
        logger.info(f"  Skipped: {stats['skipped']}")
        logger.info("=" * 50)


if __name__ == "__main__":
    main()
