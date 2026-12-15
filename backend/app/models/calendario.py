from sqlalchemy import Column, Integer, Date, DateTime, Time, Unicode, UnicodeText
from app.db.session import Base
from app.core.datetime_utils import obtener_ahora_mexico


class CalendarioEvento(Base):
    __tablename__ = "calendario_eventos"
    __table_args__ = {"schema": "dbo"}

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(Unicode(200), nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=True)
    hora_inicio = Column(Time, nullable=True)
    hora_fin = Column(Time, nullable=True)
    tipo = Column(Unicode(50), nullable=False, default="canon")
    descripcion = Column(UnicodeText, nullable=True)
    enlace_url = Column(UnicodeText, nullable=True)
    creado_el = Column(DateTime, default=obtener_ahora_mexico)