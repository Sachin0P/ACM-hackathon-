from __future__ import annotations

from django.contrib import admin

from .models import (
    Application,
    CandidateAnswer,
    CandidateProfile,
    JobPosting,
    MatchingQuestion,
    RecruiterProfile,
    Swipe,
    User,
)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("username", "email", "role", "is_active", "is_staff")
    search_fields = ("username", "email", "role")
    list_filter = ("role", "is_active", "is_staff")


@admin.register(CandidateProfile)
class CandidateProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "headline")
    search_fields = ("user__username", "user__email", "headline")


@admin.register(RecruiterProfile)
class RecruiterProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "company_name", "title")
    search_fields = ("company_name", "title")


@admin.register(JobPosting)
class JobPostingAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "location", "created_at", "created_by")
    list_filter = ("location", "created_at")
    search_fields = ("title", "company")


@admin.register(Swipe)
class SwipeAdmin(admin.ModelAdmin):
    list_display = ("candidate", "job", "direction", "created_at")
    list_filter = ("direction", "created_at")
    search_fields = ("candidate__username", "job__title")


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("candidate", "job", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("candidate__username", "job__title")


@admin.register(MatchingQuestion)
class MatchingQuestionAdmin(admin.ModelAdmin):
    list_display = ("order", "text", "is_active")
    ordering = ("order",)


@admin.register(CandidateAnswer)
class CandidateAnswerAdmin(admin.ModelAdmin):
    list_display = ("candidate", "question", "answer", "created_at")
    search_fields = ("candidate__username", "question__text")

