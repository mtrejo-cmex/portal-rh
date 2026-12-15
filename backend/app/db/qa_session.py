import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
from app.db.base import build_mssql_odbc_url

logger = logging.getLogger(__name__)

QA_DATABASE_URL = build_mssql_odbc_url(
    server=settings.EMP_DB_SERVER,
    database=settings.EMP_DB_NAME,
    user=settings.EMP_DB_USER,
    password=settings.EMP_DB_PASSWORD,
    driver=settings.EMP_DB_DRIVER,
    encrypt=settings.EMP_DB_ENCRYPT,
    trust_cert=settings.EMP_DB_TRUST_CERT,
    use_sql_auth=False,
)

qa_engine = create_engine(
    QA_DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
    pool_recycle=1800,
)

QASessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=qa_engine)
QABase = declarative_base()


def get_qa_db():
    db = QASessionLocal()
    try:
        yield db
    finally:
        db.close()


def verify_qa_connection() -> None:
    """Ejecutar una sola vez durante el startup de FastAPI (lifespan)."""
    try:
        with qa_engine.connect() as conn:
            row = conn.execute(text("SELECT SYSTEM_USER, USER_NAME(), DB_NAME();")).fetchone()
            table_exists = conn.execute(
                text(
                    "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES "
                    "WHERE TABLE_NAME = 'empleado' AND TABLE_SCHEMA = 'dbo'"
                )
            ).scalar()
            logger.info(
                "QA DB conectada | Login=%s | User=%s | DB=%s | dbo.empleado=%s",
                row[0], row[1], row[2], "OK" if table_exists else "NO EXISTE"
            )
    except Exception as e:
        logger.error("Error crítico conectando a QA DB (%s): %s", settings.EMP_DB_NAME, e)
        raise