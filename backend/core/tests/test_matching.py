from __future__ import annotations

from django.contrib.auth import get_user_model
from django.test import TestCase

from core.models import CandidateProfile, JobPosting
from core.services.matching import MatchingService

User = get_user_model()


class MatchingServiceTest(TestCase):
    def setUp(self) -> None:
        self.candidate = User.objects.create_user(username="sample", password="password", role=User.Role.CANDIDATE)
        self.profile = CandidateProfile.objects.create(
            user=self.candidate,
            skills=["python", "django", "postgresql"],
        )
        self.job = JobPosting.objects.create(
            title="Backend Engineer",
            company="UnitTest Inc",
            location="Remote",
            description="Develop backend services.",
            salary_range="$100k-$120k",
            skills=["python", "django", "redis"],
        )

    def test_match_score_contains_overlap_metrics(self):
        service = MatchingService()
        answers = {"1": "remote"}
        score = service.score_job_for_candidate(self.job, self.candidate, self.profile.skills, answers)
        self.assertGreaterEqual(score.overlap_score, 0.0)
        self.assertLessEqual(score.overlap_score, 1.0)
        self.assertIn("redis", score.missing_skills)
        self.assertIn("python", score.matched_skills)

