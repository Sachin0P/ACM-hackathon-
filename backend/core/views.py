from __future__ import annotations

import logging
from typing import Any

from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Application, CandidateAnswer, CandidateProfile, JobPosting, MatchingQuestion, Swipe
from .serializers import (
    ApplicationSerializer,
    CandidateAnswerSerializer,
    JobPostingSerializer,
    MatchingQuestionSerializer,
    RegisterSerializer,
    SwipeSerializer,
)
from .services.ingestion import JobIngestionService
from .services.matching import MatchScore, MatchingService

logger = logging.getLogger(__name__)
User = get_user_model()


def get_candidate_profile(user: User) -> CandidateProfile | None:
    try:
        return user.candidate_profile  # type: ignore[attr-defined]
    except CandidateProfile.DoesNotExist:
        return None


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request: Request, *args: Any, **kwargs: Any) -> Response:
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"id": user.id, "username": user.username, "role": user.role}, status=status.HTTP_201_CREATED)


class JobPostingViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = JobPostingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobPosting.objects.order_by("-created_at")

    def list(self, request: Request, *args: Any, **kwargs: Any) -> Response:
        limit = int(request.query_params.get("limit", "20"))
        candidate_profile = get_candidate_profile(request.user)
        candidate_skills = candidate_profile.skills if candidate_profile else []
        candidate_answers = {str(ans.question_id): ans.answer.get("value") for ans in request.user.answers.all()}
        service = MatchingService(use_mock=True)
        scores: list[MatchScore] = service.rank_jobs(self.get_queryset(), request.user, candidate_skills, candidate_answers)
        ranked_ids = [score.job_id for score in scores][:limit]
        jobs = list(JobPosting.objects.filter(id__in=ranked_ids))
        jobs.sort(key=lambda job: ranked_ids.index(job.id))
        serialized = self.get_serializer(jobs, many=True).data
        score_lookup = {score.job_id: score for score in scores}
        for job in serialized:
            job_score = score_lookup.get(job["id"])
            if job_score:
                job["match"] = {
                    "composite_score": job_score.composite_score,
                    "overlap_score": job_score.overlap_score,
                    "questionnaire_score": job_score.questionnaire_score,
                    "missing_skills": job_score.missing_skills,
                    "matched_skills": job_score.matched_skills,
                }
        return Response(serialized)

    @action(detail=True, methods=["post"])
    def swipe(self, request: Request, pk: str | None = None) -> Response:
        job = self.get_object()
        direction = request.data.get("direction")
        if direction not in Swipe.Direction.values:
            return Response({"detail": "Invalid direction"}, status=status.HTTP_400_BAD_REQUEST)
        swipe, _ = Swipe.objects.update_or_create(
            candidate=request.user,
            job=job,
            defaults={"direction": direction},
        )
        serializer = SwipeSerializer(swipe)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"])
    def quickapply(self, request: Request, pk: str | None = None) -> Response:
        job = self.get_object()
        message = request.data.get("message", "")
        application, _ = Application.objects.get_or_create(
            candidate=request.user,
            job=job,
            defaults={"message": message, "status": Application.Status.SUBMITTED},
        )
        if application.message != message:
            application.message = message
            application.save(update_fields=["message"])
        serializer = ApplicationSerializer(application)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"])
    def onecard(self, request: Request, pk: str | None = None) -> Response:
        job = self.get_object()
        serializer = self.get_serializer(job)
        return Response(serializer.data)

    @action(detail=True, methods=["get"], url_path="match/(?P<candidate_id>[^/.]+)")
    def match(self, request: Request, candidate_id: str | None = None, pk: str | None = None) -> Response:
        job = self.get_object()
        candidate = User.objects.get(pk=candidate_id)
        profile = get_candidate_profile(candidate)
        answers = {str(ans.question_id): ans.answer.get("value") for ans in candidate.answers.all()}
        service = MatchingService()
        score = service.score_job_for_candidate(job, candidate, profile.skills if profile else [], answers)
        return Response(
            {
                "job": job.id,
                "candidate": candidate.id,
                "match": {
                    "composite_score": score.composite_score,
                    "overlap_score": score.overlap_score,
                    "questionnaire_score": score.questionnaire_score,
                    "missing_skills": score.missing_skills,
                    "matched_skills": score.matched_skills,
                },
            }
        )

    @action(detail=True, methods=["get"], url_path="compare/(?P<candidate_id>[^/.]+)")
    def compare(self, request: Request, candidate_id: str | None = None, pk: str | None = None) -> Response:
        job = self.get_object()
        candidate = User.objects.get(pk=candidate_id)
        profile = get_candidate_profile(candidate)
        candidate_skills = profile.skills if profile else []
        comparison = {
            "job_skills": job.skills,
            "candidate_skills": candidate_skills,
            "matched_skills": [skill for skill in job.skills if skill in candidate_skills],
            "missing_skills": [skill for skill in job.skills if skill not in candidate_skills],
        }
        return Response(comparison)


class ApplicationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(candidate=self.request.user).order_by("-created_at")


class MatchingQuestionViewSet(viewsets.ModelViewSet):
    serializer_class = MatchingQuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return MatchingQuestion.objects.filter(Q(is_active=True) | Q(answers__candidate=self.request.user)).distinct()

    @action(detail=True, methods=["post"])
    def answer(self, request: Request, pk: str | None = None) -> Response:
        question = self.get_object()
        serializer = CandidateAnswerSerializer(data={"answer": request.data})
        serializer.is_valid(raise_exception=True)
        obj, _ = CandidateAnswer.objects.update_or_create(
            candidate=request.user, question=question, defaults={"answer": serializer.validated_data["answer"]}
        )
        return Response({"id": obj.id, "answer": obj.answer})


class IngestionViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request: Request) -> Response:
        limit = int(request.data.get("limit", 5))
        service = JobIngestionService()
        jobs = service.ingest(recruiter=request.user, limit=limit)
        serializer = JobPostingSerializer(jobs, many=True)
        return Response({"created": len(jobs), "jobs": serializer.data}, status=status.HTTP_201_CREATED)

