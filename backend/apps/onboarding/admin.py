from django.contrib import admin

from .models import OnboardingAssignment, OnboardingPathway, OnboardingTask, OnboardingTaskCompletion

admin.site.register(OnboardingPathway)
admin.site.register(OnboardingTask)
admin.site.register(OnboardingAssignment)
admin.site.register(OnboardingTaskCompletion)
