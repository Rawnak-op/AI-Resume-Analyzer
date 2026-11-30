import os
import torch

_threads = int(os.getenv("TORCH_NUM_THREADS", str(min(4, os.cpu_count() or 1))))
torch.set_num_threads(max(1, _threads))

from sentence_transformers import SentenceTransformer

from cache import get_cached_embedding, set_cached_embedding


def _load_model() -> SentenceTransformer:
    """
    Load the local cached SentenceTransformer immediately without blocking on
    HuggingFace Hub network metadata checks, falling back to online fetch only
    if the model is not yet cached on disk.
    """
    try:
        return SentenceTransformer("all-MiniLM-L6-v2", local_files_only=True)
    except Exception:
        return SentenceTransformer("all-MiniLM-L6-v2")


model = _load_model()


def get_embedding(text: str):
    """
    Returns a 384-D embedding vector for the given text.

    Cache flow:
      1. Check L0/Redis cache for a pre-computed embedding (TTL: 6h).
      2. On cache miss, run the SentenceTransformer model.
      3. Store the result in cache before returning.
    """
    cached = get_cached_embedding(text)
    if cached is not None:
        return cached

    embedding = model.encode(text, show_progress_bar=False)
    set_cached_embedding(text, embedding)
    return embedding


def get_embeddings_batch(texts: list[str]) -> list:
    """
    Returns 384-D embeddings for a list of texts, batching all cache misses
    into a single SentenceTransformer forward pass.
    """
    if not texts:
        return []

    results = [None] * len(texts)
    miss_indices = []
    miss_texts = []

    for i, text in enumerate(texts):
        cached = get_cached_embedding(text)
        if cached is not None:
            results[i] = cached
        else:
            miss_indices.append(i)
            miss_texts.append(text)

    if miss_texts:
        encoded = model.encode(miss_texts, batch_size=16, show_progress_bar=False)
        for idx, text, vec in zip(miss_indices, miss_texts, encoded):
            results[idx] = vec
            set_cached_embedding(text, vec)

    return results
