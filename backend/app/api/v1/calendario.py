from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.repositories import calendario as repo
from app.schemas.calendario import CalendarioCreate, CalendarioResponse

router = APIRouter(tags=["Calendario"])


@router.get("/api/calendario", response_model=list[CalendarioResponse])
def listar_calendario(db: Session = Depends(get_db)):
    return repo.get_calendario_eventos(db)


@router.post("/api/admin/calendario", response_model=CalendarioResponse, dependencies=[Depends(requerir_admin)])
def crear_evento_calendario(evento: CalendarioCreate, db: Session = Depends(get_db)):
    return repo.create_calendario_evento(db, evento)


@router.put("/api/admin/calendario/{evento_id}", response_model=CalendarioResponse, dependencies=[Depends(requerir_admin)])
def actualizar_evento_calendario(evento_id: int, evento: CalendarioCreate, db: Session = Depends(get_db)):
    updated = repo.update_calendario_evento(db, evento_id, evento)
    if not updated:
        raise HTTPException(status_code=404, detail="Evento no encontrado")
    return updated


@router.delete("/api/admin/calendario/{evento_id}", dependencies=[Depends(requerir_admin)])
def eliminar_evento_calendario(evento_id: int, db: Session = Depends(get_db)):
    if not repo.delete_calendario_evento(db, evento_id):
        raise HTTPException(status_code=404, detail="Evento no encontrado")
    return {"status": "success", "message": "Evento eliminado correctamente"}