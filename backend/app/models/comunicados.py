from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Unicode, UnicodeText
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.core.datetime_utils import obtener_ahora_mexico


class Comunicado(Base):
    __tablename__ = "comunicados"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(Unicode(255), nullable=False)
    categoria = Column(String(50), nullable=False)
    autor = Column(String(100), nullable=True)
    resumen = Column(Unicode(500), nullable=True)
    contenido = Column(UnicodeText, nullable=True)
    imagen_url = Column(String(500), nullable=True)
    documento_url = Column(String(500), nullable=True)
    enlace_url = Column(String(500), nullable=True)
    fecha_publicacion = Column(DateTime, nullable=False, default=obtener_ahora_mexico)
    estado = Column(String(20), nullable=True, default="activo")
    likes = Column(Integer, nullable=True, default=0)
    confirmaciones = Column(Integer, nullable=True, default=0)
    creado_el = Column(DateTime, default=obtener_ahora_mexico)

    reacciones = relationship(
        "ComunicadoReaccion",
        back_populates="comunicado",
        cascade="all, delete-orphan",
    )


class ComunicadoReaccion(Base):
    __tablename__ = "comunicado_reacciones"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    comunicado_id = Column(Integer, ForeignKey("dbo.comunicados.id", ondelete="CASCADE"), nullable=False)
    usuario_email = Column(String(150), nullable=False)
    usuario_nombre = Column(String(150), nullable=True)
    tipo_reaccion = Column(String(20), nullable=False)  # 'like' o 'confirmar'
    creado_el = Column(DateTime, default=obtener_ahora_mexico)

    comunicado = relationship("Comunicado", back_populates="reacciones")