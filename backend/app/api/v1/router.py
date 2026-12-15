from fastapi import APIRouter
from app.api.v1 import (
    admin_dashboard,
    auth,
    calendario,
    comunicados,
    convenios,
    documentos,
    galeria,
    orienta_pae,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(comunicados.router)
api_router.include_router(convenios.router)
api_router.include_router(galeria.router)
api_router.include_router(calendario.router)
api_router.include_router(documentos.router)
api_router.include_router(orienta_pae.router)
api_router.include_router(admin_dashboard.router)
