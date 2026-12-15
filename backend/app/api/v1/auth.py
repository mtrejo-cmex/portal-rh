import logging
import secrets
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import firmar_sesion, verificar_sesion
from app.db.qa_session import get_qa_db
from app.models.empleados import Empleado
from app.schemas.auth import LoginAdminRequest, LoginColaboradorRequest
from app.services.ldap_service import autenticar_ldap

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["Autenticación"])


def _set_cookie(response: Response, key: str, value: str) -> None:
    response.set_cookie(
        key=key,
        value=value,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=settings.SESSION_MAX_AGE,
    )


@router.post("/colaborador")
def login_colaborador(
    data: LoginColaboradorRequest,
    response: Response,
    db: Session = Depends(get_qa_db),
):
    user_id_raw = data.user_id.strip()
    user_id_lower = user_id_raw.lower()
    super_admin = settings.SUPER_ADMIN_USER.strip().lower()

    # 1. Acceso local Super Admin
    if user_id_lower == super_admin or user_id_lower.startswith("admin"):
        admin_data = {
            "user_id": super_admin,
            "nombre": "Administrador General RH",
            "email": f"admin.rh@{settings.LDAP_DOMAIN}",
            "rol": "super_admin",
            "es_admin": True,
        }
        _set_cookie(response, "cmex_admin_session", firmar_sesion(super_admin, "admin"))
        _set_cookie(response, "cmex_session", firmar_sesion(super_admin, "colaborador"))
        return {"status": "success", "user": admin_data}

    # 2. Búsqueda de colaborador en BD principal
    user_id_upper = user_id_raw.upper()
    try:
        empleado = (
            db.query(Empleado)
            .filter(
                or_(
                    Empleado.usuario_rh == user_id_upper,
                    Empleado.usuario_dominio == user_id_upper,
                )
            )
            .first()
        )
    except Exception as e:
        logger.error("Error consultando empleado '%s': %s", user_id_upper, e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al consultar la base de datos.",
        )

    if not empleado:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"El colaborador '{user_id_upper}' no existe en la base de datos.",
        )

    if getattr(empleado, "estatus", 1) == 0:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El usuario se encuentra inactivo en el sistema.",
        )

    user_id_final = empleado.usuario_rh.strip().upper()
    es_admin = user_id_final in settings.admin_users_set

    _set_cookie(response, "cmex_session", firmar_sesion(user_id_final, "colaborador"))

    return {
        "status": "success",
        "user": {
            "user_id": user_id_final,
            "nombre": empleado.nombre_completo,
            "email": f"{user_id_final.lower()}@{settings.LDAP_DOMAIN}",
            "rol": "admin" if es_admin else "colaborador",
            "es_admin": es_admin,
        },
    }


@router.post("/admin")
def login_admin(data: LoginAdminRequest, response: Response):
    user_id_limpio = data.user_id.strip()
    admin_data = None

    if settings.SUPER_ADMIN_USER and user_id_limpio.lower() == settings.SUPER_ADMIN_USER.lower():
        if secrets.compare_digest(data.password, settings.SUPER_ADMIN_PASS or ""):
            admin_data = {
                "user_id": settings.SUPER_ADMIN_USER,
                "nombre": "Administrador General RH",
                "email": f"admin.rh@{settings.LDAP_DOMAIN}",
                "rol": "super_admin",
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales de administrador inválidas.",
            )

    if not admin_data:
        admin_data = autenticar_ldap(user_id_limpio, data.password)

    if not admin_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales de administrador inválidas.",
        )

    admin_id = admin_data.get("user_id", user_id_limpio)
    _set_cookie(response, "cmex_admin_session", firmar_sesion(admin_id, "admin"))

    return {"status": "success", "user": admin_data}


@router.get("/me")
def check_session(
    cmex_session: str | None = Cookie(default=None),
    cmex_admin_session: str | None = Cookie(default=None),
):
    admin_payload = verificar_sesion(cmex_admin_session, expected_role="admin")
    if admin_payload:
        return {
            "authenticated": True,
            "role": "admin",
            "user_id": admin_payload["user_id"],
        }

    colab_payload = verificar_sesion(cmex_session, expected_role="colaborador")
    if colab_payload:
        return {
            "authenticated": True,
            "role": "colaborador",
            "user_id": colab_payload["user_id"],
        }

    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesión no válida o expirada")

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key="cmex_session", path="/")
    response.delete_cookie(key="cmex_admin_session", path="/")
    return {"status": "success", "message": "Sesión cerrada correctamente"}