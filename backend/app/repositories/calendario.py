from sqlalchemy.orm import Session
from app.models.calendario import CalendarioEvento
from app.schemas.calendario import CalendarioCreate


def get_calendario_eventos(db: Session) -> list[CalendarioEvento]:
    return (
        db.query(CalendarioEvento)
        .order_by(
            CalendarioEvento.fecha_inicio.asc(),
            CalendarioEvento.hora_inicio.asc(),
        )
        .all()
    )


def create_calendario_evento(db: Session, evento: CalendarioCreate) -> CalendarioEvento:
    db_evento = CalendarioEvento(**evento.model_dump())
    db.add(db_evento)
    db.commit()
    db.refresh(db_evento)
    return db_evento


def update_calendario_evento(db: Session, evento_id: int, evento: CalendarioCreate) -> CalendarioEvento | None:
    db_evento = db.query(CalendarioEvento).filter(CalendarioEvento.id == evento_id).first()
    if not db_evento:
        return None

    for key, value in evento.model_dump().items():
        setattr(db_evento, key, value)

    db.commit()
    db.refresh(db_evento)
    return db_evento


def delete_calendario_evento(db: Session, evento_id: int) -> bool:
    db_evento = db.query(CalendarioEvento).filter(CalendarioEvento.id == evento_id).first()
    if not db_evento:
        return False
    db.delete(db_evento)
    db.commit()
    return True