from sqlalchemy.orm import Session
from app.models.documentos import Formato, CajaAhorroModel
from app.schemas.documentos import FormatoCreate, FormatoUpdate, CajaAhorroCreate
from app.core.datetime_utils import obtener_ahora_mexico


# --- FORMATOS ---
def get_formatos_publicos(db: Session) -> list[Formato]:
    return (
        db.query(Formato)
        .filter(Formato.estado == "activo")
        .order_by(Formato.id.desc())
        .all()
    )


def get_formatos_admin(db: Session) -> list[Formato]:
    return db.query(Formato).order_by(Formato.id.desc()).all()


def create_formato(db: Session, formato: FormatoCreate) -> Formato:
    ahora = obtener_ahora_mexico()
    nuevo = Formato(
        titulo=formato.titulo.strip(),
        categoria=formato.categoria.strip(),
        descripcion=formato.descripcion.strip() if formato.descripcion else None,
        extension=formato.extension.upper().strip(),
        archivo_url=formato.archivo_url.strip(),
        peso_bytes=formato.peso_bytes,
        estado=formato.estado or "activo",
        creado_el=ahora,
        actualizado_el=ahora,
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


def update_formato(db: Session, formato_id: int, formato: FormatoUpdate) -> Formato | None:
    db_formato = db.query(Formato).filter(Formato.id == formato_id).first()
    if not db_formato:
        return None

    for key, value in formato.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(db_formato, key, value.strip() if isinstance(value, str) else value)

    db_formato.actualizado_el = obtener_ahora_mexico()
    db.commit()
    db.refresh(db_formato)
    return db_formato


def delete_formato(db: Session, formato_id: int) -> bool:
    db_formato = db.query(Formato).filter(Formato.id == formato_id).first()
    if not db_formato:
        return False
    db.delete(db_formato)
    db.commit()
    return True


# --- CAJA DE AHORRO ---
def get_caja_ahorro_todos(db: Session) -> list[CajaAhorroModel]:
    return db.query(CajaAhorroModel).all()


def actualizar_caja_ahorro(db: Session, item_id: int, payload: CajaAhorroCreate) -> CajaAhorroModel | None:
    item = db.query(CajaAhorroModel).filter(CajaAhorroModel.id == item_id).first()
    if not item:
        return None

    item.titulo = payload.titulo
    item.descripcion = payload.descripcion
    item.categoria = payload.categoria
    item.extension = payload.extension
    item.archivo_url = payload.archivo_url
    item.peso_bytes = payload.peso_bytes
    item.fecha_actualizacion = obtener_ahora_mexico()

    db.commit()
    db.refresh(item)
    return item