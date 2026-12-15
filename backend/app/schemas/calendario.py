from datetime import datetime, date, time
from typing import Optional
from pydantic import BaseModel, ConfigDict


class CalendarioBase(BaseModel):
    titulo: str
    fecha_inicio: date
    fecha_fin: Optional[date] = None
    hora_inicio: Optional[time] = None
    hora_fin: Optional[time] = None
    tipo: str = "canon"
    descripcion: Optional[str] = None
    enlace_url: Optional[str] = None


class CalendarioCreate(CalendarioBase):
    pass


class CalendarioResponse(CalendarioBase):
    id: int
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)