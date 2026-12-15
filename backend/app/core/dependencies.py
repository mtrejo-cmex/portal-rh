from fastapi import Cookie, HTTPException, status
from app.core.security import verificar_sesion


def requerir_admin(cmex_admin_session: str | None = Cookie(default=None)) -> str:
    """Valida firma y vigencia de la cookie HttpOnly 'cmex_admin_session'."""
    payload = verificar_sesion(cmex_admin_session, expected_role="admin")
    if not payload or not payload.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acceso no autorizado. Debe iniciar sesión como administrador.",
        )
    return payload["user_id"]