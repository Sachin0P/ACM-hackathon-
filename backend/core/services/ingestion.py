from __future__ import annotations

import itertools
from dataclasses import dataclass
from typing import Iterable, List

from django.utils import timezone

from ..models import JobPosting, User


@dataclass
class MockJob:
    title: str
    company: str
    location: str
    description: str
    salary_range: str
    skills: list[str]


class MockScraper:
    """
    Mock scraper that simulates job ingestion.
    """

    SAMPLE_JOBS = [
        MockJob(
            title="Backend Engineer",
            company="Lambda Labs",
            location="Remote",
            description="Work on scalable APIs and data pipelines.",
            salary_range="$120k-$150k",
            skills=["Python", "Django", "PostgreSQL", "Celery"],
        ),
        MockJob(
            title="Frontend Engineer",
            company="Neon Pixels",
            location="Noida",
            description="Craft futuristic UI experiences.",
            salary_range="$90k-$110k",
            skills=["JavaScript", "CSS", "HTML", "Animations"],
        ),
    ]

    def fetch(self, limit: int = 5) -> list[MockJob]:
        return list(itertools.islice(itertools.cycle(self.SAMPLE_JOBS), limit))


class JobIngestionService:
    def __init__(self, scraper: MockScraper | None = None) -> None:
        self.scraper = scraper or MockScraper()

    def dedupe(self, jobs: Iterable[MockJob]) -> list[MockJob]:
        unique = {}
        for job in jobs:
            key = (job.title.lower(), job.company.lower())
            if key not in unique:
                unique[key] = job
        return list(unique.values())

    def ingest(self, recruiter: User | None = None, limit: int = 5) -> list[JobPosting]:
        raw_jobs = self.scraper.fetch(limit=limit)
        prepared = self.dedupe(raw_jobs)
        created_jobs: list[JobPosting] = []
        for job in prepared:
            obj, created = JobPosting.objects.get_or_create(
                title=job.title,
                company=job.company,
                defaults={
                    "location": job.location,
                    "description": job.description,
                    "salary_range": job.salary_range,
                    "skills": job.skills,
                    "created_by": recruiter,
                    "created_at": timezone.now(),
                },
            )
            if created:
                created_jobs.append(obj)
        return created_jobs

