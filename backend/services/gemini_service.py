"""
gemini_service.py

Centralized Gemini LLM instances.
- fast_llm: low-latency flash-lite model for structured JSON extraction.
- llm: flagship flash model with low thinking level for high-craft rewriting.
"""

import os
from langchain_google_genai import ChatGoogleGenerativeAI

from config import GEMINI_API_KEY


def _build_llm(model_name: str, timeout: int = 35, max_retries: int = 1):
    kwargs = {
        "model": model_name,
        "google_api_key": GEMINI_API_KEY,
        "temperature": 0.2,
        "timeout": timeout,
        "max_retries": max_retries,
        "thinking_level": os.getenv("GEMINI_THINKING_LEVEL", "low"),
    }
    thinking_budget = os.getenv("GEMINI_THINKING_BUDGET")
    if thinking_budget is not None and thinking_budget.strip() != "":
        kwargs.pop("thinking_level", None)
        kwargs["thinking_budget"] = int(thinking_budget)
    return ChatGoogleGenerativeAI(**kwargs)


fast_llm = _build_llm(os.getenv("GEMINI_FAST_MODEL", "gemini-3.5-flash-lite"), timeout=25, max_retries=1)
llm = _build_llm(os.getenv("GEMINI_MODEL", "gemini-3.8-flash"), timeout=45, max_retries=1)
