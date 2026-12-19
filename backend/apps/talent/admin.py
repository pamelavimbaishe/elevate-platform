from django.contrib import admin

from .models import Certification, Education, EmployeeProfile, EmployeeSkill, ProjectContribution, Skill

admin.site.register(EmployeeProfile)
admin.site.register(Skill)
admin.site.register(EmployeeSkill)
admin.site.register(Education)
admin.site.register(Certification)
admin.site.register(ProjectContribution)
