from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class FormatoCreate(BaseModel):
    titulo: str
    categoria: str = "General"
    descripcion: Optional[str] = None
    extension: str = "PDF"
    archivo_url: str
    peso_bytes: Optional[int] = None
    estado: Optional[str] = "activo"


class FormatoUpdate(BaseModel):
    titulo: Optional[str] = None
    categoria: Optional[str] = None
    descripcion: Optional[str] = None
    extension: Optional[str] = None
    archivo_url: Optional[str] = None
    peso_bytes: Optional[int] = None
    estado: Optional[str] = None


class FormatoResponse(BaseModel):
    id: int
    titulo: str
    categoria: str
    descripcion: Optional[str] = None
    extension: str
    archivo_url: str
    peso_bytes: Optional[int] = None
    estado: Optional[str] = "activo"
    creado_el: datetime
    actualizado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Alias de retrocompatibilidad
FormatoOut = FormatoResponse


class CajaAhorroBase(BaseModel):
    titulo: str
    descripcion: Optional[str] = None
    categoria: Optional[str] = "General"
    extension: str = "PDF"
    archivo_url: str
    peso_bytes: Optional[int] = 0


class CajaAhorroCreate(CajaAhorroBase):
    pass


class CajaAhorroResponse(CajaAhorroBase):
    id: int
    fecha_actualizacion: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)