from sqlalchemy import Column, Integer, String, Date, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.core.datetime_utils import obtener_ahora_mexico


class CategoriaConvenio(Base):
    __tablename__ = "categorias_convenios"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False, unique=True)
    estado = Column(String(20), nullable=True, default="activo")
    creado_el = Column(DateTime, default=obtener_ahora_mexico)

    convenios = relationship("Convenio", back_populates="categoria_rel")


class ConvenioContacto(Base):
    __tablename__ = "convenio_contacto"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    convenio_id = Column(Integer, ForeignKey("dbo.convenios.id", ondelete="CASCADE"), nullable=False)
    nombre = Column(String(150), nullable=False)
    email = Column(String(100), nullable=True)
    telefono = Column(String(50), nullable=True)
    puesto = Column(String(100), nullable=True)
    creado_el = Column(DateTime, default=obtener_ahora_mexico)

    convenio = relationship("Convenio", back_populates="contactos")


class Convenio(Base):
    __tablename__ = "convenios"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    empresa = Column(String(150), nullable=False)
    titulo = Column(String(200), nullable=True)
    categoria_id = Column(Integer, ForeignKey("dbo.categorias_convenios.id"), nullable=True)
    descuento = Column(String(500), nullable=True)
    descripcion = Column(Text, nullable=False)
    condiciones = Column(Text, nullable=True)
    vigencia = Column(Date, nullable=True)
    codigo_promocional = Column(String(50), nullable=True)
    contacto_email = Column(String(100), nullable=True)
    logo_url = Column(String(500), nullable=True)
    sitio_web = Column(String(500), nullable=True)
    archivos_adjuntos = Column(Text, nullable=True)
    destacado = Column(Boolean, nullable=True, default=False)
    estado = Column(String(20), nullable=True, default="activo")
    creado_el = Column(DateTime, default=obtener_ahora_mexico)
    actualizado_el = Column(
        DateTime,
        nullable=True,
        default=obtener_ahora_mexico,
        onupdate=obtener_ahora_mexico,
    )

    categoria_rel = relationship("CategoriaConvenio", back_populates="convenios", lazy="joined")
    contactos = relationship(
        "ConvenioContacto",
        back_populates="convenio",
        cascade="all, delete-orphan",
        lazy="joined",
    )