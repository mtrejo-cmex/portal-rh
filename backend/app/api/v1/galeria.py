from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.dependencies import requerir_admin
from app.db.session import get_db
from app.models.galeria import GaleriaEvento
from app.repositories import galeria as repo
from app.schemas.galeria import GaleriaEventoCreate, GaleriaEventoResponse
from app.services.file_service import eliminar_archivo_fisico

router = APIRouter(tags=["Galería"])


def _formatear_eventos(eventos: list[GaleriaEvento]) -> list[dict]:
    resultado = []
    for e in eventos:
        fotos_list = [
            {"id": f.id, "evento_id": f.evento_id, "url": f.url, "es_portada": f.es_portada}
            for f in e.fotos
        ]
        resultado.append({
            "id": e.id,
            "titulo": e.titulo,
            "categoria": e.categoria,
            "categoria_etiqueta": e.categoria_etiqueta,
            "fecha": e.fecha,
            "descripcion": e.descripcion,
            "enlace_url": e.enlace_url,
            "fotos_count": len(fotos_list) if fotos_list else 1,
            "fotos": fotos_list,
            "creado_el": e.creado_el,
        })
    return resultado


@router.get("/api/galeria", response_model=list[GaleriaEventoResponse])
def listar_galeria_publica(db: Session = Depends(get_db)):
    return _formatear_eventos(repo.get_galeria_eventos(db))


@router.get("/api/admin/galeria", response_model=list[GaleriaEventoResponse], dependencies=[Depends(requerir_admin)])
def listar_galeria_admin(db: Session = Depends(get_db)):
    return _formatear_eventos(repo.get_galeria_eventos(db))


@router.post("/api/admin/galeria", response_model=GaleriaEventoResponse, dependencies=[Depends(requerir_admin)])
def crear_evento_galeria(evento: GaleriaEventoCreate, db: Session = Depends(get_db)):
    return repo.create_galeria_evento(db, evento)


@router.put("/api/admin/galeria/{evento_id}", response_model=GaleriaEventoResponse, dependencies=[Depends(requerir_admin)])
def actualizar_evento_galeria(evento_id: int, evento: GaleriaEventoCreate, db: Session = Depends(get_db)):
    db_evento = db.query(GaleriaEvento).filter(GaleriaEvento.id == evento_id).first()
    if not db_evento:
        raise HTTPException(status_code=404, detail="Evento no encontrado")

    fotos_viejas_urls = {f.url for f in db_evento.fotos}
    fotos_nuevas_urls = {f.url for f in evento.fotos}
    for url_vieja in fotos_viejas_urls - fotos_nuevas_urls:
        eliminar_archivo_fisico(url_vieja)

    return repo.update_galeria_evento(db, evento_id, evento)


@router.delete("/api/admin/galeria/{evento_id}", dependencies=[Depends(requerir_admin)])
def eliminar_evento_galeria(evento_id: int, db: Session = Depends(get_db)):
    db_evento = db.query(GaleriaEvento).filter(GaleriaEvento.id == evento_id).first()
    if not db_evento:
        raise HTTPException(status_code=404, detail="Evento no encontrado")

    for foto in db_evento.fotos:
        eliminar_archivo_fisico(foto.url)

    db.delete(db_evento)
    db.commit()
    return {"status": "success", "message": "Evento y sus fotos eliminados correctamente"}