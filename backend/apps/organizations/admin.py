from django.contrib import admin

from .models import Department, JobRole, Organization

admin.site.register(Organization)
admin.site.register(Department)
admin.site.register(JobRole)
