"""
gemini_service.py

Centralized Gemini LLM instance.
"""

import os
from langchain_google_genai import ChatGoogleGenerativeAI

from config import GEMINI_API_KEY

_kwargs = {
    "model": os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
    "google_api_key": GEMINI_API_KEY,
    "temperature": 0.2,
    "timeout": 45,
    "max_retries": 2,
    "thinking_level": os.getenv("GEMINI_THINKING_LEVEL", "low"),
}

_thinking_budget = os.getenv("GEMINI_THINKING_BUDGET")
if _thinking_budget is not None and _thinking_budget.strip() != "":
    _kwargs.pop("thinking_level", None)
    _kwargs["thinking_budget"] = int(_thinking_budget)

llm = ChatGoogleGenerativeAI(**_kwargs)
