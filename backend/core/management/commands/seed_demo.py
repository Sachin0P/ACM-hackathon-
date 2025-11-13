from __future__ import annotations

from django.core.management.base import BaseCommand

from core.models import Application, JobPosting, User


class Command(BaseCommand):
    help = "Seed demo data for JobTinder."

    def handle(self, *args, **options):
        recruiter, _ = User.objects.get_or_create(
            username="recruiter1",
            defaults={
                "email": "recruiter1@example.com",
                "role": User.Role.RECRUITER,
            },
        )
        if not recruiter.has_usable_password():
            recruiter.set_password("password123")
            recruiter.save()

        candidate, _ = User.objects.get_or_create(
            username="candidate1",
            defaults={
                "email": "candidate1@example.com",
                "role": User.Role.CANDIDATE,
            },
        )
        if not candidate.has_usable_password():
            candidate.set_password("password123")
            candidate.save()

        candidate_profile = getattr(candidate, "candidate_profile", None)
        if candidate_profile:
            candidate_profile.skills = ["python", "django", "rest api", "postgresql", "redis"]
            candidate_profile.headline = "AI Job Seeker"
            candidate_profile.save()

        jobs = [
            {
                "title": "Senior Django Engineer",
                "company": "NeonWorks",
                "location": "Remote",
                "description": "Lead backend development for AI-assisted job matching.",
                "salary_range": "$130k-$150k",
                "skills": ["python", "django", "celery", "redis"],
            },
            {
                "title": "Full Stack Developer",
                "company": "GlassWave",
                "location": "Noida",
                "description": "Own the end-to-end experience for JobTinder swipe UI.",
                "salary_range": "$110k-$130k",
                "skills": ["javascript", "css", "django", "postgresql"],
            },
            {
                "title": "Data Engineer",
                "company": "VectorAI",
                "location": "Hybrid - Gurgaon",
                "description": "Build ingest pipelines for nationwide job feeds.",
                "salary_range": "$120k-$140k",
                "skills": ["python", "airflow", "postgresql", "kafka"],
            },
        ]

        for job in jobs:
            JobPosting.objects.get_or_create(
                title=job["title"],
                company=job["company"],
                defaults={
                    "location": job["location"],
                    "description": job["description"],
                    "salary_range": job["salary_range"],
                    "skills": job["skills"],
                    "created_by": recruiter,
                },
            )

        Application.objects.get_or_create(
            candidate=candidate,
            job=JobPosting.objects.first(),
            defaults={
                "message": "Excited to contribute to JobTinder!",
                "status": Application.Status.SUBMITTED,
            },
        )

        self.stdout.write(self.style.SUCCESS("Demo data seeded with recruiter1, candidate1, and sample jobs."))

