import json
from concurrent.futures import ThreadPoolExecutor

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool

from parser import extract_text_from_pdf, extract_text_from_pdf_bytes
from embeddings import get_embeddings_batch
from utils.similarity import calculate_similarity
from chains.resume_chain import parse_resume
from chains.job_chain import analyze_job
from ats.analyzer import ATSAnalyzer
from models.ats_model import ATSAnalysis
from services.resume_rewrite import rewrite_resume
from cache import get_cached_ats, set_cached_ats

app = FastAPI()

_executor = ThreadPoolExecutor(max_workers=4)

# ----------------------------
# CORS
# ----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================================
# Helper Functions
# ==========================================================

def analyze_resume_pipeline_from_text(
    resume_text: str,
    job_description: str,
):
    """
    Runs the complete ATS pipeline concurrently on extracted text.

    Cache flow (Layer 3 — Full ATS result):
      1. Check L0/Redis for a cached ATS result keyed on (resume_text, jd_text).
      2. On cache miss, run resume parsing, JD analysis, and batched embeddings
         in parallel via ThreadPoolExecutor.
      3. Run deterministic ATSAnalyzer and store the result in cache.
    """
    cached_ats = get_cached_ats(resume_text, job_description)
    if cached_ats is not None:
        return (
            resume_text,
            None,
            None,
            ATSAnalysis(**cached_ats),
        )

    # Execute independent Gemini extractions and batched embeddings concurrently
    resume_future = _executor.submit(parse_resume, resume_text)
    job_future = _executor.submit(analyze_job, job_description)
    emb_future = _executor.submit(get_embeddings_batch, [resume_text, job_description])

    resume = resume_future.result()
    job = job_future.result()
    resume_embedding, job_embedding = emb_future.result()

    similarity = calculate_similarity(resume_embedding, job_embedding)

    analyzer = ATSAnalyzer(resume, job, similarity)
    ats = analyzer.analyze()

    set_cached_ats(resume_text, job_description, ats)

    return (
        resume_text,
        resume,
        job,
        ats,
    )


def analyze_resume_pipeline(
    resume_path: str,
    job_description: str,
):
    """Path-based wrapper preserving backward compatibility."""
    resume_text = extract_text_from_pdf(resume_path)
    return analyze_resume_pipeline_from_text(resume_text, job_description)


# ==========================================================
# ATS Analysis
# ==========================================================

@app.post("/match")
async def match_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
):
    try:
        pdf_bytes = await resume.read()
        resume_text = extract_text_from_pdf_bytes(pdf_bytes)
        _, _, _, ats = await run_in_threadpool(
            analyze_resume_pipeline_from_text,
            resume_text,
            job_description,
        )
        return ats.model_dump()
    except Exception as e:
        import traceback
        return JSONResponse(
            status_code=400,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )


# ==========================================================
# Resume Rewrite
# ==========================================================

@app.post("/rewrite")
async def rewrite(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    ats_json: str = Form(...),
):
    try:
        pdf_bytes = await resume.read()
        resume_text = extract_text_from_pdf_bytes(pdf_bytes)

        parsed_json = json.loads(ats_json) if ats_json else {}
        ats = ATSAnalysis(**(parsed_json if isinstance(parsed_json, dict) else {}))

        rewritten = await run_in_threadpool(
            rewrite_resume,
            resume_text,
            job_description,
            ats,
        )
        return {"rewritten_resume": rewritten}
    except Exception as e:
        import traceback
        return JSONResponse(
            status_code=400,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )
