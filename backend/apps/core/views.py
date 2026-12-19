from rest_framework import mixins, viewsets


class OrgScopedModelViewSet(viewsets.ModelViewSet):
    """Base viewset that scopes querysets to the active organization."""

    organization_field = "organization"

    def get_membership(self):
        if not hasattr(self.request, "membership"):
            from apps.core.permissions import get_active_membership

            self.request.membership = get_active_membership(self.request)
        return self.request.membership

    def get_queryset(self):
        qs = super().get_queryset()
        membership = self.get_membership()
        if not membership:
            return qs.none()
        return qs.filter(**{self.organization_field: membership.organization_id})

    def perform_create(self, serializer):
        membership = self.get_membership()
        if membership and hasattr(serializer.Meta.model, "organization_id"):
            serializer.save(organization=membership.organization)
        else:
            serializer.save()
