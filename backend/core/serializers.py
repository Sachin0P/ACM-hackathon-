from __future__ import annotations

from typing import Any

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from .models import (
    Application,
    CandidateAnswer,
    CandidateProfile,
    JobPosting,
    MatchingQuestion,
    RecruiterProfile,
    Swipe,
)

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=User.Role.choices)

    class Meta:
        model = User
        fields = ("username", "email", "password", "role")

    @transaction.atomic
    def create(self, validated_data: dict[str, Any]) -> User:
        role = validated_data.pop("role", User.Role.CANDIDATE)
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.role = role
        user.save()
        if role == User.Role.CANDIDATE:
            CandidateProfile.objects.get_or_create(user=user)
        elif role == User.Role.RECRUITER:
            RecruiterProfile.objects.get_or_create(user=user, defaults={"company_name": "Your Company"})
        return user


class CandidateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CandidateProfile
        fields = ("headline", "bio", "skills", "preferences", "resume_text")


class RecruiterProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecruiterProfile
        fields = ("company_name", "title", "bio")


class JobPostingSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField()

    class Meta:
        model = JobPosting
        fields = (
            "id",
            "title",
            "company",
            "location",
            "description",
            "salary_range",
            "skills",
            "metadata",
            "created_by",
            "created_at",
        )


class SwipeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Swipe
        fields = ("id", "candidate", "job", "direction", "created_at")
        read_only_fields = ("candidate", "created_at")


class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ("id", "candidate", "job", "message", "status", "created_at", "metadata")
        read_only_fields = ("candidate", "status", "created_at", "metadata")


class MatchingQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MatchingQuestion
        fields = ("id", "text", "order", "is_active")


class CandidateAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = CandidateAnswer
        fields = ("id", "candidate", "question", "answer", "created_at")
        read_only_fields = ("id", "candidate", "question", "created_at")

