from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

APP_DIR = Path(__file__).resolve().parent.parent       # .../app
BACKEND_DIR = APP_DIR.parent                           # .../backend (o /app en Docker)


class Settings(BaseSettings):
    PROJECT_NAME: str = "API REST - CMEX Portal RH"
    VERSION: str = "2.0.0"
    ENVIRONMENT: str = "production"

    # Seguridad y Sesiones
    SECRET_KEY: str = "CAMBIAR_ESTA_CLAVE_SECRETA_EN_ENV_DE_PRODUCCION"
    SESSION_MAX_AGE: int = 28800  # 8 horas
    COOKIE_SECURE: bool = False   # Cambiar a True cuando exista HTTPS
    SUPER_ADMIN_USER: str = "admin_rh"
    SUPER_ADMIN_PASS: str = ""
    ADMIN_USERS: str = "J02076, J02046, J01825, J01052"

    # Base de Datos Principal (Portal RH)
    DB_SERVER: str = "192.168.3.44,1433"
    DB_NAME: str = "cmex_portalrh"
    DB_USER: str
    DB_PASSWORD: str
    DB_DRIVER: str = "ODBC Driver 18 for SQL Server"
    DB_ENCRYPT: str = "no"
    DB_TRUST_CERT: str = "yes"

    # Base de Datos Secundaria (QA / Empleados)
    EMP_DB_SERVER: str = "192.168.3.35,49889"
    EMP_DB_NAME: str = "cmex_empleados"
    EMP_DB_USER: str = "cmex_qa"
    EMP_DB_PASSWORD: str = "T3st$3rv3rQ4"
    EMP_DB_DRIVER: str = "ODBC Driver 17 for SQL Server"
    EMP_DB_ENCRYPT: str = "no"
    EMP_DB_TRUST_CERT: str = "yes"

    # Active Directory / LDAP
    LDAP_SERVER: str = "192.168.3.164"
    LDAP_PORT: int = 389
    LDAP_DOMAIN: str = "corp.cmex.canon.com"
    LDAP_BASE_DN: str = "dc=corp,dc=cmex,dc=canon,dc=com"
    LDAP_SERVICE_USER: str | None = None
    LDAP_SERVICE_PASSWORD: str | None = None

    # Archivos estáticos
    UPLOAD_DIR: Path = APP_DIR / "uploads"
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10 MB

    @property
    def admin_users_set(self) -> set[str]:
        return {u.strip().upper() for u in self.ADMIN_USERS.split(",") if u.strip()}

    model_config = SettingsConfigDict(
        env_file=[
            BACKEND_DIR / ".env",
            BACKEND_DIR / ".env.empleados",
            APP_DIR / ".env",
            APP_DIR / ".env.empleados",
        ],
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()