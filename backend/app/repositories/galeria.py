from sqlalchemy.orm import Session, joinedload
from app.models.galeria import GaleriaEvento, GaleriaFoto
from app.schemas.galeria import GaleriaEventoCreate


def get_galeria_eventos(db: Session) -> list[GaleriaEvento]:
    return (
        db.query(GaleriaEvento)
        .options(joinedload(GaleriaEvento.fotos))
        .order_by(GaleriaEvento.id.desc())
        .all()
    )


def create_galeria_evento(db: Session, evento: GaleriaEventoCreate) -> GaleriaEvento:
    db_evento = GaleriaEvento(
        titulo=evento.titulo,
        categoria=evento.categoria,
        categoria_etiqueta=evento.categoria_etiqueta,
        fecha=evento.fecha,
        descripcion=evento.descripcion,
        enlace_url=evento.enlace_url,
    )
    db.add(db_evento)
    db.flush()

    for foto in evento.fotos:
        db.add(
            GaleriaFoto(
                evento_id=db_evento.id,
                url=foto.url,
                es_portada=foto.es_portada,
            )
        )

    db.commit()
    db.refresh(db_evento)
    return db_evento


def update_galeria_evento(db: Session, evento_id: int, evento: GaleriaEventoCreate) -> GaleriaEvento | None:
    db_evento = db.query(GaleriaEvento).filter(GaleriaEvento.id == evento_id).first()
    if not db_evento:
        return None

    db_evento.titulo = evento.titulo
    db_evento.categoria = evento.categoria
    db_evento.categoria_etiqueta = evento.categoria_etiqueta
    db_evento.fecha = evento.fecha
    db_evento.descripcion = evento.descripcion
    db_evento.enlace_url = evento.enlace_url

    db.query(GaleriaFoto).filter(GaleriaFoto.evento_id == evento_id).delete()

    for foto in evento.fotos:
        db.add(
            GaleriaFoto(
                evento_id=db_evento.id,
                url=foto.url,
                es_portada=foto.es_portada,
            )
        )

    db.commit()
    db.refresh(db_evento)
    return db_evento