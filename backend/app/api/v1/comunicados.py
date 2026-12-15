from fastapi import APIRouter, Body, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.models.comunicados import Comunicado
from app.repositories import comunicados as repo
from app.schemas.comunicados import ComunicadoCreate, ComunicadoReaccionCreate, ComunicadoResponse
from app.services.file_service import eliminar_archivo_fisico

router = APIRouter(tags=["Comunicados"])


@router.get("/api/comunicados", response_model=list[ComunicadoResponse])
def listar_comunicados(db: Session = Depends(get_db)):
    return repo.get_comunicados_activos(db)


@router.post("/api/comunicados/{comunicado_id}/like")
def dar_like(comunicado_id: int, payload: ComunicadoReaccionCreate, db: Session = Depends(get_db)):
    comunicado, accion = repo.toggle_like_comunicado(
        db, comunicado_id, payload.usuario_email, payload.usuario_nombre
    )
    if accion == "invalidEmail":
        raise HTTPException(status_code=400, detail="El correo del usuario es obligatorio.")
    if accion == "notFound":
        raise HTTPException(status_code=404, detail="Comunicado no encontrado.")
    return {"status": accion, "id": comunicado_id, "likes": comunicado.likes}


@router.post("/api/comunicados/{comunicado_id}/confirmar")
def confirmar_lectura(comunicado_id: int, payload: ComunicadoReaccionCreate, db: Session = Depends(get_db)):
    comunicado, accion = repo.confirmar_lectura_comunicado(
        db, comunicado_id, payload.usuario_email, payload.usuario_nombre
    )
    if accion == "invalidEmail":
        raise HTTPException(status_code=400, detail="El correo del usuario es obligatorio.")
    if accion == "notFound":
        raise HTTPException(status_code=404, detail="Comunicado no encontrado.")
    if accion == "already_confirmed":
        return {
            "status": "already_confirmed",
            "message": "Ya has confirmado la lectura de este comunicado anteriormente.",
            "confirmaciones": comunicado.confirmaciones,
        }
    return {
        "status": "success",
        "message": "Confirmación registrada",
        "confirmaciones": comunicado.confirmaciones,
    }


@router.get("/api/admin/comunicados/todos", response_model=list[ComunicadoResponse], dependencies=[Depends(requerir_admin)])
@router.get("/api/admin/comunicados", response_model=list[ComunicadoResponse], dependencies=[Depends(requerir_admin)])
def listar_todos_los_comunicados(db: Session = Depends(get_db)):
    return repo.get_todos_comunicados(db)


@router.post(
    "/api/admin/comunicados",
    response_model=ComunicadoResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_admin)],
)
def guardar_comunicado(comunicado: ComunicadoCreate, db: Session = Depends(get_db)):
    return repo.create_comunicado(db, comunicado)


@router.put("/api/admin/comunicados/{comunicado_id}", response_model=ComunicadoResponse, dependencies=[Depends(requerir_admin)])
def actualizar_comunicado(comunicado_id: int, comunicado: ComunicadoCreate, db: Session = Depends(get_db)):
    updated = repo.update_comunicado(db, comunicado_id, comunicado)
    if not updated:
        raise HTTPException(status_code=404, detail="Comunicado no encontrado")
    return updated


@router.put("/api/admin/comunicados/{comunicado_id}/estado", dependencies=[Depends(requerir_admin)])
def cambiar_estado_comunicado(
    comunicado_id: int,
    estado: str = Body(..., embed=True),
    db: Session = Depends(get_db),
):
    estado_limpio = estado.strip().lower()
    updated = repo.update_estado_comunicado(db, comunicado_id, estado_limpio)
    if not updated:
        raise HTTPException(status_code=404, detail="Comunicado no encontrado")
    return {"status": "success", "comunicado_id": comunicado_id, "nuevo_estado": estado_limpio}


@router.delete("/api/admin/comunicados/{comunicado_id}", dependencies=[Depends(requerir_admin)])
def eliminar_comunicado(comunicado_id: int, db: Session = Depends(get_db)):
    db_comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not db_comunicado:
        raise HTTPException(status_code=404, detail="Comunicado no encontrado")

    if db_comunicado.imagen_url:
        eliminar_archivo_fisico(db_comunicado.imagen_url)

    repo.delete_comunicado(db, comunicado_id)
    return {"status": "success", "message": "Comunicado eliminado correctamente"}


@router.get("/api/admin/comunicados/reacciones", dependencies=[Depends(requerir_admin)])
def obtener_reacciones_admin(db: Session = Depends(get_db)):
    return repo.get_todas_reacciones_admin(db)