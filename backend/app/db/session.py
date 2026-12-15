from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
from app.db.base import build_mssql_odbc_url

DATABASE_URL = build_mssql_odbc_url(
    server=settings.DB_SERVER,
    database=settings.DB_NAME,
    user=settings.DB_USER,
    password=settings.DB_PASSWORD,
    driver=settings.DB_DRIVER,
    encrypt=settings.DB_ENCRYPT,
    trust_cert=settings.DB_TRUST_CERT,
    use_sql_auth=True,
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    pool_recycle=1800,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()