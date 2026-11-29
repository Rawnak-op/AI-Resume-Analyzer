"""
project_score.py

Semantic project relevance scoring.
"""

from embeddings import get_embeddings_batch
from utils.similarity import calculate_similarity


def calculate_project_score(resume, job):

    if len(resume.projects) == 0:
        return {
            "score": 0,
            "best_project": None,
            "project_scores": [],
        }

    job_text = (
        job.summary
        + " "
        + " ".join(job.required_skills)
        + " "
        + " ".join(job.preferred_skills)
    )

    project_texts = [
        f"{project.title} {project.description} {' '.join(project.technologies)}"
        for project in resume.projects
    ]

    all_embeddings = get_embeddings_batch([job_text, *project_texts])
    job_embedding = all_embeddings[0]
    project_embeddings = all_embeddings[1:]

    scores = []
    for project, project_embedding in zip(resume.projects, project_embeddings):
        similarity = calculate_similarity(project_embedding, job_embedding)
        scores.append({
            "title": project.title,
            "score": similarity,
        })

    best = max(scores, key=lambda x: x["score"])
    final = best["score"] * 100

    return {
        "score": round(final, 2),
        "best_project": best,
        "project_scores": scores,
    }
