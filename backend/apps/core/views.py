from django.db import connection
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers as drf_serializers
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthView(APIView):
    """Unauthenticated liveness + database connectivity check (used by Render)."""

    permission_classes = [AllowAny]
    authentication_classes: list = []
    serializer_class = None
    throttle_classes: list = []

    @extend_schema(responses=inline_serializer("Health", {"success": drf_serializers.BooleanField(), "data": drf_serializers.DictField()}))
    def get(self, request):
        try:
            with connection.cursor() as cur:
                cur.execute("SELECT 1")
            db = "ok"
        except Exception:  # noqa: BLE001 - never leak details
            db = "unavailable"
        code = 200 if db == "ok" else 503
        return Response({"success": db == "ok", "data": {"status": "ok" if db == "ok" else "degraded", "database": db}}, status=code)
