from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class GaleriaFotoBase(BaseModel):
    url: str
    es_portada: bool = False


class GaleriaFotoCreate(GaleriaFotoBase):
    pass


class GaleriaFotoResponse(GaleriaFotoBase):
    id: int
    evento_id: int

    model_config = ConfigDict(from_attributes=True)


class GaleriaEventoBase(BaseModel):
    titulo: str
    categoria: str
    categoria_etiqueta: str
    fecha: str
    descripcion: str
    enlace_url: Optional[str] = None


class GaleriaEventoCreate(GaleriaEventoBase):
    fotos: List[GaleriaFotoCreate] = Field(default_factory=list)


class GaleriaEventoResponse(GaleriaEventoBase):
    id: int
    fotos_count: int = 1
    fotos: List[GaleriaFotoResponse] = Field(default_factory=list)
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)