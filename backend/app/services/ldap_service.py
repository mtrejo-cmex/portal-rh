import logging
from typing import Any
from ldap3 import Connection, Server, SUBTREE
from ldap3.core.exceptions import LDAPException
from ldap3.utils.conv import escape_filter_chars
from app.core.config import settings

logger = logging.getLogger(__name__)


def _get_ldap_server() -> Server:
    # get_info=None evita descargar todo el esquema AD en cada petición (mucho más rápido)
    return Server(
        settings.LDAP_SERVER,
        port=settings.LDAP_PORT,
        get_info=None,
        connect_timeout=5,
    )


def _es_usuario_admin_local(user_id: str) -> bool:
    clean = user_id.strip().lower()
    super_admin = settings.SUPER_ADMIN_USER.strip().lower()
    return clean == super_admin or clean.startswith("admin_")


def _extraer_perfil_ldap(conn: Connection, user_id_clean: str) -> dict[str, Any] | None:
    safe_user = escape_filter_chars(user_id_clean)
    search_filter = f"(&(sAMAccountName={safe_user})(objectClass=user))"

    conn.search(
        search_base=settings.LDAP_BASE_DN,
        search_filter=search_filter,
        search_scope=SUBTREE,
        attributes=["sAMAccountName", "displayName", "mail"],
    )

    if not conn.entries:
        return None

    entry = conn.entries[0]
    return {
        "user_id": str(entry.sAMAccountName.value) if entry.sAMAccountName else user_id_clean,
        "nombre": str(entry.displayName.value) if getattr(entry, "displayName", None) and entry.displayName.value else user_id_clean,
        "email": str(entry.mail.value) if getattr(entry, "mail", None) and entry.mail.value else None,
    }


def buscar_colaborador_ldap(user_id: str) -> dict[str, Any] | None:
    """
    Consulta datos básicos de un colaborador usando cuenta de servicio LDAP
    (sin validar contraseña del colaborador).
    """
    if not user_id or not user_id.strip():
        return None

    user_id_clean = user_id.strip()

    if _es_usuario_admin_local(user_id_clean):
        return {
            "user_id": settings.SUPER_ADMIN_USER.strip().lower(),
            "nombre": "Administrador General RH",
            "email": f"admin.rh@{settings.LDAP_DOMAIN}",
            "rol": "super_admin",
            "es_admin": True,
        }

    if not settings.LDAP_SERVICE_USER or not settings.LDAP_SERVICE_PASSWORD:
        logger.warning("Credenciales LDAP_SERVICE_USER/PASSWORD no configuradas para búsqueda sin contraseña.")
        return None

    try:
        server = _get_ldap_server()
        with Connection(
            server,
            user=settings.LDAP_SERVICE_USER,
            password=settings.LDAP_SERVICE_PASSWORD,
            auto_bind=True,
            receive_timeout=5,
        ) as conn:
            return _extraer_perfil_ldap(conn, user_id_clean)
    except LDAPException as e:
        logger.error("Error de búsqueda LDAP para usuario '%s': %s", user_id_clean, e)
        return None


def autenticar_ldap(user_id: str, password: str) -> dict[str, Any] | None:
    """
    Autentica credenciales reales contra Active Directory mediante bind directo.
    Rechaza contraseñas vacías y cuentas locales de administrador.
    """
    if not user_id or not user_id.strip() or not password:
        return None

    user_id_clean = user_id.strip()

    # Cuentas locales administrativas no se validan contra AD
    if _es_usuario_admin_local(user_id_clean):
        return None

    user_dn = f"{user_id_clean}@{settings.LDAP_DOMAIN}"

    try:
        server = _get_ldap_server()
        with Connection(
            server,
            user=user_dn,
            password=password,
            auto_bind=True,
            receive_timeout=5,
        ) as conn:
            perfil = _extraer_perfil_ldap(conn, user_id_clean)
            return perfil or {"user_id": user_id_clean, "nombre": user_id_clean, "email": None}
    except LDAPException as e:
        logger.warning("Fallo de autenticación LDAP para '%s': %s", user_id_clean, e)
        return None