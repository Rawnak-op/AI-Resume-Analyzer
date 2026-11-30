"""
cache.py

Two-tier (in-memory L0 + Redis L1) caching layer for the ATS & rewrite pipelines.

Four cache layers:
  1. Embeddings      — keyed by MD5 of the input text         (TTL: 6h)
  2. LLM Extraction  — keyed by MD5 of input text             (TTL: 24h)
  3. Full ATS result — keyed by MD5 of resume + JD combined   (TTL: 30min)
  4. Resume rewrite  — keyed by MD5 of resume + JD + score    (TTL: 30min)

If Redis is unavailable (e.g., redis package missing, REDIS_URL not set, or
connection fails), in-memory TTL caching still operates seamlessly within the
running process and degrades gracefully on cache misses.
"""

import os
import json
import time
import hashlib
import logging
import threading
from collections import OrderedDict

try:
    import redis
except ImportError:
    redis = None

logger = logging.getLogger(__name__)

# ------------------------------------
# TTLs (seconds)
# ------------------------------------

TTL_EMBEDDING = 6 * 60 * 60       # 6 hours
TTL_LLM       = 24 * 60 * 60      # 24 hours
TTL_ATS       = 30 * 60           # 30 minutes
TTL_REWRITE   = 30 * 60           # 30 minutes

MAX_MEM_ENTRIES = 512


# ------------------------------------
# Thread-safe In-Memory L0 TTL Cache
# ------------------------------------

_mem_lock = threading.Lock()
_mem_cache: OrderedDict[str, tuple[float, bytes]] = OrderedDict()


def _mem_get(key: str):
    now = time.monotonic()
    with _mem_lock:
        entry = _mem_cache.get(key)
        if entry is None:
            return None
        expires_at, value = entry
        if now >= expires_at:
            del _mem_cache[key]
            return None
        _mem_cache.move_to_end(key)
        return value


def _mem_set(key: str, value: bytes, ttl: int):
    expires_at = time.monotonic() + ttl
    with _mem_lock:
        _mem_cache[key] = (expires_at, value)
        _mem_cache.move_to_end(key)
        while len(_mem_cache) > MAX_MEM_ENTRIES:
            _mem_cache.popitem(last=False)


# ------------------------------------
# Redis Client
# ------------------------------------

def _make_client():
    """
    Returns a Redis client if redis is installed and REDIS_URL is configured,
    otherwise None. Uses short connect and read timeouts to avoid request stalls.
    """
    if redis is None:
        logger.warning("redis package not installed — using in-memory cache only.")
        return None
    url = os.getenv("REDIS_URL")
    if not url:
        logger.warning("REDIS_URL not set — using in-memory cache only.")
        return None
    try:
        client = redis.from_url(
            url,
            decode_responses=False,
            socket_connect_timeout=1,
            socket_timeout=1,
        )
        client.ping()
        logger.info("Redis connection established.")
        return client
    except Exception as e:
        logger.warning(f"Redis unavailable: {e} — using in-memory cache only.")
        return None


_client = _make_client()


# ------------------------------------
# Key helpers
# ------------------------------------

def _md5(text: str) -> str:
    return hashlib.md5(text.encode("utf-8")).hexdigest()


def embedding_key(text: str) -> str:
    return f"emb:{_md5(text)}"


def resume_key(text: str) -> str:
    return f"resume:{_md5(text)}"


def job_key(text: str) -> str:
    return f"job:{_md5(text)}"


def ats_key(resume_text: str, jd_text: str) -> str:
    combined = _md5(resume_text) + _md5(jd_text)
    return f"ats:{_md5(combined)}"


def rewrite_key(resume_text: str, jd_text: str, total_score: float = 0.0) -> str:
    combined = f"{_md5(resume_text)}:{_md5(jd_text)}:{round(float(total_score or 0.0), 2)}"
    return f"rewrite:{_md5(combined)}"


# ------------------------------------
# Generic get / set
# ------------------------------------

def cache_get(key: str):
    """Return cached bytes from L0 memory or L1 Redis, or None on miss."""
    mem_val = _mem_get(key)
    if mem_val is not None:
        return mem_val
    if _client is None:
        return None
    try:
        val = _client.get(key)
        if val is not None:
            _mem_set(key, val, TTL_ATS)
        return val
    except Exception as e:
        logger.warning(f"Redis GET failed for key={key}: {e}")
        return None


def cache_set(key: str, value: bytes, ttl: int):
    """Store bytes in L0 memory and L1 Redis with TTL."""
    _mem_set(key, value, ttl)
    if _client is None:
        return
    try:
        _client.setex(key, ttl, value)
    except Exception as e:
        logger.warning(f"Redis SET failed for key={key}: {e}")


# ------------------------------------
# Layer 1 — Embedding cache
# ------------------------------------

def get_cached_embedding(text: str):
    raw = cache_get(embedding_key(text))
    if raw is None:
        return None
    try:
        return json.loads(raw)
    except Exception:
        return None


def set_cached_embedding(text: str, embedding):
    try:
        value = json.dumps(embedding.tolist() if hasattr(embedding, "tolist") else embedding)
        cache_set(embedding_key(text), value.encode("utf-8"), TTL_EMBEDDING)
    except Exception as e:
        logger.warning(f"Failed to cache embedding: {e}")


# ------------------------------------
# Layer 2 — LLM extraction cache
# ------------------------------------

def get_cached_llm(key: str):
    raw = cache_get(key)
    if raw is None:
        return None
    try:
        return json.loads(raw)
    except Exception:
        return None


def set_cached_llm(key: str, pydantic_obj):
    try:
        value = pydantic_obj.model_dump_json()
        cache_set(key, value.encode("utf-8"), TTL_LLM)
    except Exception as e:
        logger.warning(f"Failed to cache LLM result: {e}")


# ------------------------------------
# Layer 3 — Full ATS result cache
# ------------------------------------

def get_cached_ats(resume_text: str, jd_text: str):
    raw = cache_get(ats_key(resume_text, jd_text))
    if raw is None:
        return None
    try:
        return json.loads(raw)
    except Exception:
        return None


def set_cached_ats(resume_text: str, jd_text: str, ats_obj):
    try:
        value = ats_obj.model_dump_json()
        cache_set(ats_key(resume_text, jd_text), value.encode("utf-8"), TTL_ATS)
    except Exception as e:
        logger.warning(f"Failed to cache ATS result: {e}")


# ------------------------------------
# Layer 4 — Resume rewrite cache
# ------------------------------------

def get_cached_rewrite(resume_text: str, jd_text: str, total_score: float = 0.0):
    raw = cache_get(rewrite_key(resume_text, jd_text, total_score))
    if raw is None:
        return None
    try:
        return raw.decode("utf-8")
    except Exception:
        return None


def set_cached_rewrite(resume_text: str, jd_text: str, total_score: float, rewritten: str):
    try:
        if rewritten:
            cache_set(
                rewrite_key(resume_text, jd_text, total_score),
                rewritten.encode("utf-8"),
                TTL_REWRITE,
            )
    except Exception as e:
        logger.warning(f"Failed to cache rewrite result: {e}")
