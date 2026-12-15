from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from app.core.config import settings

_serializer = URLSafeTimedSerializer(settings.SECRET_KEY, salt="cmex-portalrh-session")


def firmar_sesion(user_id: str, role: str) -> str:
    return _serializer.dumps({"user_id": user_id, "role": role})


def verificar_sesion(token: str | None, expected_role: str | None = None) -> dict | None:
    if not token:
        return None
    try:
        data = _serializer.loads(token, max_age=settings.SESSION_MAX_AGE)
        if expected_role and data.get("role") != expected_role:
            return None
        return data
    except (BadSignature, SignatureExpired):
        return None