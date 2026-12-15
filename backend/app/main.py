from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.v1.router import api_router
from app.core.config import settings
from app.services.file_service import asegurar_directorio_uploads


@asynccontextmanager
async def lifespan(app: FastAPI):
    asegurar_directorio_uploads()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend oficial para la gestión de Comunicados, Convenios y Galería de Eventos",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost",
        "http://localhost:80",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://192.168.3.59",
        "http://192.168.3.59:8001",
    ],
    allow_origin_regex=r"http://192\.168\.\d+\.\d+(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

asegurar_directorio_uploads()
app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")
app.include_router(api_router)


@app.get("/")
def home():
    return {"status": "ok", "message": "API REST CMEX Portal RH activa en Modo Local"}