from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.core.datetime_utils import obtener_ahora_mexico


class GaleriaEvento(Base):
    __tablename__ = "galeria_eventos"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(255), nullable=False)
    categoria = Column(String(100), nullable=False)
    categoria_etiqueta = Column(String(100), nullable=False)
    fecha = Column(String(50), nullable=False)
    descripcion = Column(String, nullable=False)
    enlace_url = Column(String(500), nullable=True)
    creado_el = Column(DateTime, default=obtener_ahora_mexico)

    fotos = relationship("GaleriaFoto", back_populates="evento", cascade="all, delete-orphan")


class GaleriaFoto(Base):
    __tablename__ = "galeria_fotos"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    evento_id = Column(Integer, ForeignKey("dbo.galeria_eventos.id", ondelete="CASCADE"), nullable=False)
    url = Column(String(500), nullable=False)
    es_portada = Column(Boolean, default=False)

    evento = relationship("GaleriaEvento", back_populates="fotos")