from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class ComunicadoReaccionBase(BaseModel):
    tipo_reaccion: str


class ComunicadoReaccionCreate(BaseModel):
    usuario_email: str
    usuario_nombre: Optional[str] = None
    tipo_reaccion: Optional[str] = "like"


class ComunicadoReaccionResponse(ComunicadoReaccionBase):
    id: int
    comunicado_id: int
    usuario_email: Optional[str] = None
    usuario_nombre: Optional[str] = None
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ComunicadoBase(BaseModel):
    titulo: str
    categoria: str
    resumen: Optional[str] = None
    contenido: Optional[str] = None
    autor: Optional[str] = "Recursos Humanos"
    imagen_url: Optional[str] = None
    documento_url: Optional[str] = None
    enlace_url: Optional[str] = None
    fecha_publicacion: Optional[datetime] = None


class ComunicadoCreate(ComunicadoBase):
    pass


class EstadoUpdate(BaseModel):
    estado: str


class ComunicadoResponse(ComunicadoBase):
    id: int
    estado: Optional[str] = "activo"
    likes: Optional[int] = 0
    confirmaciones: Optional[int] = 0
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ComunicadoDetalleResponse(ComunicadoResponse):
    reacciones: List[ComunicadoReaccionResponse] = Field(default_factory=list)