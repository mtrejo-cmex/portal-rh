from datetime import datetime
from sqlalchemy import func, case, or_, and_
from sqlalchemy.orm import Session
from app.models.comunicados import Comunicado, ComunicadoReaccion
from app.schemas.comunicados import ComunicadoCreate
from app.core.datetime_utils import obtener_ahora_mexico


def _query_comunicados_con_contadores(db: Session):
    reacciones_sq = (
        db.query(
            ComunicadoReaccion.comunicado_id,
            func.count(case((ComunicadoReaccion.tipo_reaccion == "like", 1))).label("total_likes"),
            func.count(case((ComunicadoReaccion.tipo_reaccion == "enterado", 1))).label("total_confirmaciones"),
        )
        .group_by(ComunicadoReaccion.comunicado_id)
        .subquery()
    )

    return (
        db.query(
            Comunicado,
            func.coalesce(reacciones_sq.c.total_likes, 0).label("likes_count"),
            func.coalesce(reacciones_sq.c.total_confirmaciones, 0).label("confirmaciones_count"),
        )
        .outerjoin(reacciones_sq, Comunicado.id == reacciones_sq.c.comunicado_id)
    )


def _hidratar_contadores(resultados) -> list[Comunicado]:
    comunicados = []
    for comunicado, likes, confirmaciones in resultados:
        comunicado.likes = likes
        comunicado.confirmaciones = confirmaciones
        comunicados.append(comunicado)
    return comunicados


def recalcular_contadores_comunicado(db: Session, comunicado: Comunicado) -> Comunicado:
    if not comunicado:
        return comunicado

    conteos = (
        db.query(
            func.count(case((ComunicadoReaccion.tipo_reaccion == "like", 1))).label("likes"),
            func.count(case((ComunicadoReaccion.tipo_reaccion == "enterado", 1))).label("confirmaciones"),
        )
        .filter(ComunicadoReaccion.comunicado_id == comunicado.id)
        .one()
    )

    comunicado.likes = conteos.likes or 0
    comunicado.confirmaciones = conteos.confirmaciones or 0
    return comunicado


def get_comunicados_activos(db: Session) -> list[Comunicado]:
    ahora = obtener_ahora_mexico()
    resultados = (
        _query_comunicados_con_contadores(db)
        .filter(
            or_(
                Comunicado.estado == "activo",
                and_(
                    Comunicado.estado == "programado",
                    Comunicado.fecha_publicacion <= ahora,
                ),
            )
        )
        .order_by(Comunicado.fecha_publicacion.desc())
        .all()
    )
    return _hidratar_contadores(resultados)


def get_todos_comunicados(db: Session) -> list[Comunicado]:
    resultados = (
        _query_comunicados_con_contadores(db)
        .order_by(Comunicado.fecha_publicacion.desc())
        .all()
    )
    return _hidratar_contadores(resultados)


def create_comunicado(db: Session, comunicado: ComunicadoCreate) -> Comunicado:
    ahora = obtener_ahora_mexico()
    fecha_pub = comunicado.fecha_publicacion.replace(tzinfo=None) if comunicado.fecha_publicacion else ahora
    estado_inicial = "programado" if fecha_pub > ahora else "activo"

    db_comunicado = Comunicado(
        titulo=comunicado.titulo.strip(),
        categoria=comunicado.categoria.strip() if comunicado.categoria else "General",
        autor=comunicado.autor.strip() if comunicado.autor else "Recursos Humanos",
        resumen=comunicado.resumen.strip() if comunicado.resumen else None,
        contenido=comunicado.contenido.strip() if comunicado.contenido else None,
        imagen_url=comunicado.imagen_url.strip() if comunicado.imagen_url else None,
        documento_url=comunicado.documento_url.strip() if comunicado.documento_url else None,
        enlace_url=comunicado.enlace_url.strip() if comunicado.enlace_url else None,
        fecha_publicacion=fecha_pub,
        estado=estado_inicial,
        creado_el=ahora,
    )
    db.add(db_comunicado)
    db.commit()
    db.refresh(db_comunicado)

    db_comunicado.likes = 0
    db_comunicado.confirmaciones = 0
    return db_comunicado


def update_comunicado(db: Session, comunicado_id: int, comunicado: ComunicadoCreate) -> Comunicado | None:
    db_comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not db_comunicado:
        return None

    ahora = obtener_ahora_mexico()
    datos = comunicado.model_dump(exclude_unset=True)

    fecha_pub = datos.get("fecha_publicacion")
    if isinstance(fecha_pub, datetime):
        datos["fecha_publicacion"] = fecha_pub.replace(tzinfo=None)
    else:
        datos["fecha_publicacion"] = db_comunicado.fecha_publicacion or ahora

    if db_comunicado.estado == "activo":
        datos["estado"] = "activo"
    elif datos["fecha_publicacion"] > ahora:
        datos["estado"] = "programado"
    else:
        datos["estado"] = "activo"

    for key, value in datos.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(db_comunicado, key, value)

    db.commit()
    db.refresh(db_comunicado)
    return recalcular_contadores_comunicado(db, db_comunicado)


def update_estado_comunicado(db: Session, comunicado_id: int, nuevo_estado: str) -> Comunicado | None:
    db_comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not db_comunicado:
        return None

    db_comunicado.estado = nuevo_estado
    if nuevo_estado == "activo":
        db_comunicado.fecha_publicacion = obtener_ahora_mexico()

    db.commit()
    db.refresh(db_comunicado)
    return db_comunicado


def delete_comunicado(db: Session, comunicado_id: int) -> bool:
    db_comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not db_comunicado:
        return False
    db.delete(db_comunicado)
    db.commit()
    return True


def toggle_like_comunicado(
    db: Session, comunicado_id: int, usuario_email: str, usuario_nombre: str | None = None
) -> tuple[Comunicado | None, str]:
    email_limpio = (usuario_email or "").strip().lower()
    if not email_limpio:
        return None, "invalidEmail"

    comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not comunicado:
        return None, "notFound"

    reaccion = (
        db.query(ComunicadoReaccion)
        .filter(
            ComunicadoReaccion.comunicado_id == comunicado_id,
            ComunicadoReaccion.usuario_email == email_limpio,
            ComunicadoReaccion.tipo_reaccion == "like",
        )
        .first()
    )

    if reaccion:
        db.delete(reaccion)
        accion = "unliked"
    else:
        db.add(
            ComunicadoReaccion(
                comunicado_id=comunicado_id,
                usuario_email=email_limpio,
                usuario_nombre=usuario_nombre,
                tipo_reaccion="like",
                creado_el=obtener_ahora_mexico(),
            )
        )
        accion = "liked"

    db.flush()
    recalcular_contadores_comunicado(db, comunicado)
    db.commit()
    db.refresh(comunicado)
    return comunicado, accion


def confirmar_lectura_comunicado(
    db: Session, comunicado_id: int, usuario_email: str, usuario_nombre: str | None = None
) -> tuple[Comunicado | None, str]:
    email_limpio = (usuario_email or "").strip().lower()
    if not email_limpio:
        return None, "invalidEmail"

    comunicado = db.query(Comunicado).filter(Comunicado.id == comunicado_id).first()
    if not comunicado:
        return None, "notFound"

    reaccion = (
        db.query(ComunicadoReaccion)
        .filter(
            ComunicadoReaccion.comunicado_id == comunicado_id,
            ComunicadoReaccion.usuario_email == email_limpio,
            ComunicadoReaccion.tipo_reaccion == "enterado",
        )
        .first()
    )

    if reaccion:
        recalcular_contadores_comunicado(db, comunicado)
        return comunicado, "already_confirmed"

    db.add(
        ComunicadoReaccion(
            comunicado_id=comunicado_id,
            usuario_email=email_limpio,
            usuario_nombre=usuario_nombre,
            tipo_reaccion="enterado",
            creado_el=obtener_ahora_mexico(),
        )
    )
    db.flush()
    recalcular_contadores_comunicado(db, comunicado)
    db.commit()
    db.refresh(comunicado)
    return comunicado, "confirmed"


def get_todas_reacciones_admin(db: Session) -> list[dict]:
    rows = (
        db.query(
            ComunicadoReaccion.id,
            ComunicadoReaccion.comunicado_id,
            Comunicado.titulo.label("comunicado_titulo"),
            ComunicadoReaccion.usuario_email,
            ComunicadoReaccion.usuario_nombre,
            ComunicadoReaccion.tipo_reaccion,
            ComunicadoReaccion.creado_el,
        )
        .outerjoin(Comunicado, Comunicado.id == ComunicadoReaccion.comunicado_id)
        .order_by(ComunicadoReaccion.creado_el.desc())
        .all()
    )

    return [
        {
            "id": row.id,
            "comunicado_id": row.comunicado_id,
            "comunicado_titulo": row.comunicado_titulo or "Comunicado Eliminado",
            "usuario_email": row.usuario_email,
            "usuario_nombre": row.usuario_nombre or "Colaborador",
            "tipo_reaccion": row.tipo_reaccion,
            "creado_el": row.creado_el.strftime("%Y-%m-%d %H:%M:%S") if row.creado_el else None,
        }
        for row in rows
    ]