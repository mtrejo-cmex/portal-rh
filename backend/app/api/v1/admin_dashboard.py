from fastapi import APIRouter, Depends, File, Request, UploadFile
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.models.comunicados import Comunicado
from app.models.convenios import Convenio
from app.models.galeria import GaleriaEvento
from app.services.file_service import guardar_archivo_subido

router = APIRouter(prefix="/api/admin", tags=["Administración"])


@router.post("/upload", dependencies=[Depends(requerir_admin)])
async def subir_archivo(request: Request, file: UploadFile = File(...)):
    return await guardar_archivo_subido(file=file, request=request)


@router.get("/metricas", dependencies=[Depends(requerir_admin)])
def obtener_metricas_dashboard(db: Session = Depends(get_db)):
    stats_comunicados = db.query(
        func.count(Comunicado.id),
        func.coalesce(func.sum(Comunicado.likes), 0),
        func.coalesce(func.sum(Comunicado.confirmaciones), 0),
    ).one()

    total_convenios = db.query(func.count(Convenio.id)).filter(Convenio.estado == "activo").scalar() or 0
    total_galeria = db.query(func.count(GaleriaEvento.id)).scalar() or 0

    return {
        "total_comunicados": stats_comunicados[0] or 0,
        "total_likes": int(stats_comunicados[1] or 0),
        "total_confirmaciones": int(stats_comunicados[2] or 0),
        "total_convenios_activos": total_convenios,
        "total_galeria": total_galeria,
    }