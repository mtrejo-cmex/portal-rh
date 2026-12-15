from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.repositories import documentos as repo
from app.schemas.documentos import (
    CajaAhorroCreate,
    CajaAhorroResponse,
    FormatoCreate,
    FormatoResponse,
    FormatoUpdate,
)

router = APIRouter(tags=["Documentos y Formatos"])


@router.get("/api/formatos", response_model=list[FormatoResponse])
def get_formatos_publicos(db: Session = Depends(get_db)):
    return repo.get_formatos_publicos(db)


@router.get("/api/admin/formatos", response_model=list[FormatoResponse], dependencies=[Depends(requerir_admin)])
def get_formatos_admin(db: Session = Depends(get_db)):
    return repo.get_formatos_admin(db)


@router.post(
    "/api/admin/formatos",
    response_model=FormatoResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_admin)],
)
def crear_formato(formato: FormatoCreate, db: Session = Depends(get_db)):
    return repo.create_formato(db, formato)


@router.put("/api/admin/formatos/{formato_id}", response_model=FormatoResponse, dependencies=[Depends(requerir_admin)])
def actualizar_formato(formato_id: int, formato: FormatoUpdate, db: Session = Depends(get_db)):
    updated = repo.update_formato(db, formato_id, formato)
    if not updated:
        raise HTTPException(status_code=404, detail="Formato no encontrado")
    return updated


@router.delete("/api/admin/formatos/{formato_id}", dependencies=[Depends(requerir_admin)])
def eliminar_formato(formato_id: int, db: Session = Depends(get_db)):
    if not repo.delete_formato(db, formato_id):
        raise HTTPException(status_code=404, detail="Formato no encontrado")
    return {"status": "success", "message": "Formato eliminado correctamente"}


@router.get("/api/caja-ahorro", response_model=list[CajaAhorroResponse])
def obtener_caja_ahorro_publico(db: Session = Depends(get_db)):
    return repo.get_caja_ahorro_todos(db)


@router.get("/api/admin/caja-ahorro/todos", response_model=list[CajaAhorroResponse], dependencies=[Depends(requerir_admin)])
def listar_caja_ahorro(db: Session = Depends(get_db)):
    return repo.get_caja_ahorro_todos(db)


@router.put("/api/admin/caja-ahorro/{item_id}", response_model=CajaAhorroResponse, dependencies=[Depends(requerir_admin)])
def modificar_caja_ahorro(item_id: int, payload: CajaAhorroCreate, db: Session = Depends(get_db)):
    item = repo.actualizar_caja_ahorro(db, item_id, payload)
    if not item:
        raise HTTPException(status_code=404, detail="Documento de caja de ahorro no encontrado")
    return item