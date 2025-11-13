from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Iterable, Sequence

from django.contrib.auth import get_user_model

from ..models import JobPosting

User = get_user_model()


@dataclass
class MatchScore:
    job_id: int
    candidate_id: int
    overlap_score: float
    questionnaire_score: float
    composite_score: float
    missing_skills: list[str]
    matched_skills: list[str]


class MatchingService:
    """
    Matching service stub that supports either OpenAI (mocked) or TF-IDF fallback.
    """

    def __init__(self, use_mock: bool = True) -> None:
        self.use_mock = use_mock

    def _normalize_skills(self, skills: Iterable[str]) -> set[str]:
        return {skill.strip().lower() for skill in skills if skill}

    def _skill_overlap(self, candidate_skills: Iterable[str], job_skills: Iterable[str]) -> tuple[float, list[str], list[str]]:
        candidate_set = self._normalize_skills(candidate_skills)
        job_set = self._normalize_skills(job_skills)
        if not job_set:
            return 0.0, [], []
        matched = list(candidate_set & job_set)
        missing = list(job_set - candidate_set)
        overlap_ratio = len(matched) / max(len(job_set), 1)
        return overlap_ratio, missing, matched

    def _questionnaire_score(self, candidate_answers: dict[str, str], job_metadata: dict | None) -> float:
        if not candidate_answers or not job_metadata:
            return 0.0
        matches = 0
        total = 0
        for key, value in candidate_answers.items():
            job_value = job_metadata.get(key)
            if job_value:
                total += 1
                if str(job_value).lower() == str(value).lower():
                    matches += 1
        if total == 0:
            return 0.0
        return matches / total

    def score_job_for_candidate(
        self,
        job: JobPosting,
        candidate: User,
        candidate_skills: Sequence[str],
        candidate_answers: dict[str, str],
    ) -> MatchScore:
        overlap_ratio, missing, matched = self._skill_overlap(candidate_skills, job.skills or [])
        questionnaire_ratio = self._questionnaire_score(candidate_answers, job.metadata or {})
        composite = overlap_ratio * 0.7 + questionnaire_ratio * 0.3
        composite = round(composite, 4)
        return MatchScore(
            job_id=job.id,
            candidate_id=candidate.id,
            overlap_score=round(overlap_ratio, 4),
            questionnaire_score=round(questionnaire_ratio, 4),
            composite_score=composite,
            missing_skills=missing,
            matched_skills=matched,
        )

    def rank_jobs(
        self,
        jobs: Iterable[JobPosting],
        candidate: User,
        candidate_skills: Sequence[str],
        candidate_answers: dict[str, str],
    ) -> list[MatchScore]:
        scores = [self.score_job_for_candidate(job, candidate, candidate_skills, candidate_answers) for job in jobs]
        return sorted(scores, key=lambda score: score.composite_score, reverse=True)


def cosine_similarity(vec_a: Sequence[float], vec_b: Sequence[float]) -> float:
    """
    Simple cosine similarity helper for TF-IDF fallback contexts.
    """
    dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
    magnitude_a = math.sqrt(sum(a * a for a in vec_a))
    magnitude_b = math.sqrt(sum(b * b for b in vec_b))
    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0
    return dot_product / (magnitude_a * magnitude_b)

