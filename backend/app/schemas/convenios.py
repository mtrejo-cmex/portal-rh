from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class CategoriaConvenioBase(BaseModel):
    nombre: str
    estado: Optional[str] = "activo"


class CategoriaConvenioCreate(CategoriaConvenioBase):
    pass


class CategoriaConvenioResponse(CategoriaConvenioBase):
    id: int
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ConvenioContactoBase(BaseModel):
    nombre: str
    email: Optional[str] = None
    telefono: Optional[str] = None
    puesto: Optional[str] = None


class ConvenioContactoCreate(ConvenioContactoBase):
    pass


class ConvenioContactoResponse(ConvenioContactoBase):
    id: int
    convenio_id: int

    model_config = ConfigDict(from_attributes=True)


class ConvenioBase(BaseModel):
    empresa: str
    titulo: Optional[str] = None
    descripcion: str
    descuento: Optional[str] = None
    categoria_id: Optional[int] = None
    categoria: Optional[str] = None
    condiciones: Optional[str] = None
    vigencia: Optional[date] = None
    codigo_promocional: Optional[str] = None
    logo_url: Optional[str] = None
    sitio_web: Optional[str] = None
    destacado: Optional[bool] = False
    estado: Optional[str] = "activo"
    archivos_adjuntos: Optional[str] = None


class ConvenioCreate(ConvenioBase):
    contactos: List[ConvenioContactoCreate] = Field(default_factory=list)


class ConvenioResponse(ConvenioBase):
    id: int
    creado_el: Optional[datetime] = None
    actualizado_el: Optional[datetime] = None
    categoria_rel: Optional[CategoriaConvenioResponse] = None
    contactos: List[ConvenioContactoResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)