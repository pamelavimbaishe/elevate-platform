from django.contrib import admin

from .models import CheckIn, DevelopmentPlan, FeedbackRequest, Goal, Mentorship, Objective, TrainingActivity

admin.site.register(DevelopmentPlan)
admin.site.register(Goal)
admin.site.register(Objective)
admin.site.register(TrainingActivity)
admin.site.register(Mentorship)
admin.site.register(CheckIn)
admin.site.register(FeedbackRequest)
