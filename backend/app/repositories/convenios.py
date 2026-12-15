from sqlalchemy.orm import Session, joinedload
from app.models.convenios import CategoriaConvenio, Convenio, ConvenioContacto
from app.schemas.convenios import CategoriaConvenioCreate, ConvenioCreate


def get_categorias_convenios(db: Session) -> list[CategoriaConvenio]:
    return (
        db.query(CategoriaConvenio)
        .filter(CategoriaConvenio.estado == "activo")
        .order_by(CategoriaConvenio.nombre.asc())
        .all()
    )


def create_categoria_convenio(db: Session, categoria: CategoriaConvenioCreate) -> CategoriaConvenio:
    db_cat = CategoriaConvenio(
        nombre=categoria.nombre.strip(),
        estado=categoria.estado or "activo",
    )
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat


def get_convenios(
    db: Session, categoria_id: int | None = None, categoria_nombre: str | None = None
) -> list[Convenio]:
    query = (
        db.query(Convenio)
        .options(
            joinedload(Convenio.categoria_rel),
            joinedload(Convenio.contactos),
        )
        .filter(Convenio.estado == "activo")
    )

    if categoria_id:
        query = query.filter(Convenio.categoria_id == categoria_id)
    elif categoria_nombre and categoria_nombre.lower() != "todos":
        query = query.join(Convenio.categoria_rel).filter(
            CategoriaConvenio.nombre == categoria_nombre
        )

    return query.order_by(Convenio.destacado.desc(), Convenio.id.desc()).all()


def get_todos_convenios_admin(db: Session) -> list[Convenio]:
    return (
        db.query(Convenio)
        .options(
            joinedload(Convenio.categoria_rel),
            joinedload(Convenio.contactos),
        )
        .order_by(Convenio.id.desc())
        .all()
    )


def create_convenio(db: Session, convenio: ConvenioCreate) -> Convenio:
    datos = convenio.model_dump()
    contactos_data = datos.pop("contactos", [])
    datos.pop("categoria", None)

    db_convenio = Convenio(**datos)
    db.add(db_convenio)
    db.flush()  # Obtiene ID sin cerrar la transacción

    for c in contactos_data:
        db.add(
            ConvenioContacto(
                convenio_id=db_convenio.id,
                nombre=c.get("nombre"),
                email=c.get("email"),
                telefono=c.get("telefono"),
                puesto=c.get("puesto"),
            )
        )

    db.commit()
    db.refresh(db_convenio)
    return db_convenio


def update_convenio(db: Session, convenio_id: int, convenio: ConvenioCreate) -> Convenio | None:
    db_convenio = db.query(Convenio).filter(Convenio.id == convenio_id).first()
    if not db_convenio:
        return None

    datos = convenio.model_dump()
    contactos_data = datos.pop("contactos", [])
    datos.pop("categoria", None)

    for key, value in datos.items():
        setattr(db_convenio, key, value)

    db.query(ConvenioContacto).filter(ConvenioContacto.convenio_id == convenio_id).delete()

    for c in contactos_data:
        db.add(
            ConvenioContacto(
                convenio_id=convenio_id,
                nombre=c.get("nombre"),
                email=c.get("email"),
                telefono=c.get("telefono"),
                puesto=c.get("puesto"),
            )
        )

    db.commit()
    db.refresh(db_convenio)
    return db_convenio


def cambiar_estado_convenio(db: Session, convenio_id: int, estado: str) -> bool:
    db_convenio = db.query(Convenio).filter(Convenio.id == convenio_id).first()
    if not db_convenio:
        return False
    db_convenio.estado = estado
    db.commit()
    return True


def archivar_convenio(db: Session, convenio_id: int) -> bool:
    return cambiar_estado_convenio(db, convenio_id, "archivado")


def reactivar_convenio(db: Session, convenio_id: int) -> bool:
    return cambiar_estado_convenio(db, convenio_id, "activo")