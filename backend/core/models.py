from __future__ import annotations

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    class Role(models.TextChoices):
        CANDIDATE = "candidate", "Candidate"
        RECRUITER = "recruiter", "Recruiter"
        ADMIN = "admin", "Admin"

    role = models.CharField(max_length=32, choices=Role.choices, default=Role.CANDIDATE)

    def __str__(self) -> str:
        return f"{self.username} ({self.role})"


class CandidateProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="candidate_profile")
    headline = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    resume_text = models.TextField(blank=True)
    skills = models.JSONField(default=list, blank=True)
    preferences = models.JSONField(default=dict, blank=True)

    def __str__(self) -> str:
        return f"CandidateProfile<{self.user.username}>"


class RecruiterProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="recruiter_profile")
    company_name = models.CharField(max_length=255)
    title = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)

    def __str__(self) -> str:
        return f"RecruiterProfile<{self.company_name}>"


class JobPosting(models.Model):
    title = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    location = models.CharField(max_length=255, blank=True)
    description = models.TextField()
    salary_range = models.CharField(max_length=255, blank=True)
    skills = models.JSONField(default=list, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="job_postings")
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.title} @ {self.company}"


class Swipe(models.Model):
    class Direction(models.TextChoices):
        LIKE = "like", "Like"
        DISLIKE = "dislike", "Dislike"

    candidate = models.ForeignKey(User, on_delete=models.CASCADE, related_name="swipes")
    job = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name="swipes")
    direction = models.CharField(max_length=16, choices=Direction.choices)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("candidate", "job")

    def __str__(self) -> str:
        return f"{self.candidate} -> {self.job}: {self.direction}"


class Application(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        SUBMITTED = "submitted", "Submitted"
        REVIEWED = "reviewed", "Reviewed"

    candidate = models.ForeignKey(User, on_delete=models.CASCADE, related_name="applications")
    job = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name="applications")
    message = models.TextField(blank=True)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(default=timezone.now)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        unique_together = ("candidate", "job")

    def __str__(self) -> str:
        return f"{self.candidate} -> {self.job} ({self.status})"


class MatchingQuestion(models.Model):
    text = models.CharField(max_length=512)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("order",)

    def __str__(self) -> str:
        return f"Q{self.order}: {self.text}"


class CandidateAnswer(models.Model):
    candidate = models.ForeignKey(User, on_delete=models.CASCADE, related_name="answers")
    question = models.ForeignKey(MatchingQuestion, on_delete=models.CASCADE, related_name="answers")
    answer = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("candidate", "question")

    def __str__(self) -> str:
        return f"{self.candidate} -> {self.question}"

