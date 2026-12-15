from sqlalchemy import Column, Integer, String, DateTime, Text, Unicode, UnicodeText
from app.db.session import Base
from app.core.datetime_utils import obtener_ahora_mexico


class Formato(Base):
    __tablename__ = "formatos"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(Unicode(255), nullable=False)
    categoria = Column(Unicode(100), nullable=False, default="General")
    descripcion = Column(UnicodeText, nullable=True)
    extension = Column(String(10), nullable=False)
    archivo_url = Column(String(500), nullable=False)
    peso_bytes = Column(Integer, nullable=True)
    estado = Column(String(20), nullable=True, default="activo")
    creado_el = Column(DateTime, default=obtener_ahora_mexico)
    actualizado_el = Column(
        DateTime,
        nullable=True,
        default=obtener_ahora_mexico,
        onupdate=obtener_ahora_mexico,
    )


class CajaAhorroModel(Base):
    __tablename__ = "caja_ahorro"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(255), nullable=False)
    descripcion = Column(Text, nullable=True)
    categoria = Column(String(100), nullable=True)
    extension = Column(String(10), nullable=False)
    archivo_url = Column(Text, nullable=False)
    peso_bytes = Column(Integer, default=0)
    fecha_actualizacion = Column(
        DateTime,
        default=obtener_ahora_mexico,
        onupdate=obtener_ahora_mexico,
    )