from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.models.convenios import CategoriaConvenio, Convenio
from app.repositories import convenios as repo
from app.schemas.convenios import (
    CategoriaConvenioCreate,
    CategoriaConvenioResponse,
    ConvenioCreate,
    ConvenioResponse,
)
from app.services.file_service import eliminar_archivo_fisico

router = APIRouter(tags=["Convenios"])


@router.get("/api/convenios", response_model=list[ConvenioResponse])
def listar_convenios(categoria: str | None = None, db: Session = Depends(get_db)):
    return repo.get_convenios(db, categoria_nombre=categoria)


@router.get("/api/convenios/categorias", response_model=list[CategoriaConvenioResponse])
def listar_categorias_convenios(db: Session = Depends(get_db)):
    return repo.get_categorias_convenios(db)


@router.get("/api/admin/convenios/todos", response_model=list[ConvenioResponse], dependencies=[Depends(requerir_admin)])
def listar_todos_los_convenios(db: Session = Depends(get_db)):
    return repo.get_todos_convenios_admin(db)


@router.post("/api/admin/convenios", response_model=ConvenioResponse, dependencies=[Depends(requerir_admin)])
def guardar_convenio(convenio: ConvenioCreate, db: Session = Depends(get_db)):
    try:
        return repo.create_convenio(db, convenio)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Error de integridad: La categoría seleccionada no existe o hay conflicto de claves.",
        )


@router.put("/api/admin/convenios/{convenio_id}", response_model=ConvenioResponse, dependencies=[Depends(requerir_admin)])
def actualizar_convenio(convenio_id: int, convenio: ConvenioCreate, db: Session = Depends(get_db)):
    db_convenio = db.query(Convenio).filter(Convenio.id == convenio_id).first()
    if not db_convenio:
        raise HTTPException(status_code=404, detail="Convenio no encontrado")

    logo_viejo = db_convenio.logo_url
    logo_nuevo = convenio.logo_url
    if logo_viejo and logo_nuevo and logo_viejo != logo_nuevo:
        eliminar_archivo_fisico(logo_viejo)

    actualizado = repo.update_convenio(db, convenio_id, convenio)
    if not actualizado:
        raise HTTPException(status_code=400, detail="Error al actualizar los datos del convenio")
    return actualizado


@router.delete("/api/admin/convenios/{convenio_id}", dependencies=[Depends(requerir_admin)])
def eliminar_convenio(convenio_id: int, db: Session = Depends(get_db)):
    if not repo.archivar_convenio(db, convenio_id):
        raise HTTPException(status_code=404, detail="Convenio no encontrado")
    return {"status": "success", "message": "Convenio archivado correctamente"}


@router.patch("/api/admin/convenios/{convenio_id}/reactivar", response_model=ConvenioResponse, dependencies=[Depends(requerir_admin)])
def reactivar_convenio(convenio_id: int, db: Session = Depends(get_db)):
    db_convenio = db.query(Convenio).filter(Convenio.id == convenio_id).first()
    if not db_convenio:
        raise HTTPException(status_code=404, detail="Convenio no encontrado")
    repo.reactivar_convenio(db, convenio_id)
    db.refresh(db_convenio)
    return db_convenio


@router.post(
    "/api/admin/convenios/categorias",
    response_model=CategoriaConvenioResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_admin)],
)
def crear_categoria_convenio(categoria: CategoriaConvenioCreate, db: Session = Depends(get_db)):
    return repo.create_categoria_convenio(db, categoria)


@router.put("/api/admin/convenios/categorias/{categoria_id}", response_model=CategoriaConvenioResponse, dependencies=[Depends(requerir_admin)])
def actualizar_categoria_convenio(categoria_id: int, categoria: CategoriaConvenioCreate, db: Session = Depends(get_db)):
    db_cat = db.query(CategoriaConvenio).filter(CategoriaConvenio.id == categoria_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    db_cat.nombre = categoria.nombre
    db.commit()
    db.refresh(db_cat)
    return db_cat


@router.delete("/api/admin/convenios/categorias/{categoria_id}", dependencies=[Depends(requerir_admin)])
def eliminar_categoria_convenio(categoria_id: int, db: Session = Depends(get_db)):
    db_cat = db.query(CategoriaConvenio).filter(CategoriaConvenio.id == categoria_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    try:
        db.delete(db_cat)
        db.commit()
        return {"status": "success", "message": "Categoría eliminada correctamente"}
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar la categoría porque hay convenios asociados a ella.",
        )