from __future__ import annotations

import logging

from celery import shared_task
from django.contrib.auth import get_user_model

from .services.ingestion import JobIngestionService
from .services.matching import MatchingService

logger = logging.getLogger(__name__)
User = get_user_model()


@shared_task
def run_mock_ingestion(recruiter_id: int | None = None, limit: int = 5) -> int:
    recruiter = None
    if recruiter_id:
        recruiter = User.objects.filter(id=recruiter_id).first()
    service = JobIngestionService()
    jobs = service.ingest(recruiter=recruiter, limit=limit)
    logger.info("Ingested %s jobs", len(jobs))
    return len(jobs)


@shared_task
def calculate_match_scores(candidate_id: int) -> dict[str, float]:
    user = User.objects.get(id=candidate_id)
    try:
        candidate_profile = user.candidate_profile  # type: ignore[attr-defined]
    except Exception:
        candidate_profile = None
    if not candidate_profile:
        logger.info("User %s has no candidate profile", user.id)
        return {}
    service = MatchingService()
    from .models import JobPosting  # local import to avoid circular

    jobs = JobPosting.objects.all()[:50]
    answers = {str(ans.question_id): ans.answer.get("value") for ans in user.answers.all()}
    scores = service.rank_jobs(jobs, user, candidate_profile.skills or [], answers)
    logger.info("Calculated %s scores for candidate %s", len(scores), candidate_id)
    return {str(score.job_id): score.composite_score for score in scores}

