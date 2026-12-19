from rest_framework import permissions


class IsOrgAdminOrHR(permissions.BasePermission):
    privileged = {"OWNER", "ADMIN", "HR"}

    def has_permission(self, request, view):
        membership = getattr(request, "membership", None)
        return bool(membership and membership.role in self.privileged)


class IsOrgAdminHRManager(permissions.BasePermission):
    allowed = {"OWNER", "ADMIN", "HR", "MANAGER"}

    def has_permission(self, request, view):
        membership = getattr(request, "membership", None)
        return bool(membership and membership.role in self.allowed)


def get_active_membership(request):
    """Resolve the user's membership for the requested organization.

    Uses X-Organization-ID header when provided, otherwise falls back to the
    user's single membership (or the first active one).
    """
    from apps.accounts.models import Membership

    if not request.user or not request.user.is_authenticated:
        return None

    org_id = request.headers.get("X-Organization-ID")
    qs = Membership.objects.filter(user=request.user, is_active=True).select_related("organization", "employee_profile")
    if org_id:
        return qs.filter(organization_id=org_id).first()
    if hasattr(request, "_cached_membership"):
        return request._cached_membership
    request._cached_membership = qs.first()
    return request._cached_membership
