from pydantic import BaseModel, ConfigDict, Field, field_validator
from datetime import datetime, date, time
from typing import Optional, List

# ==============================================================================
# --- SCHEMAS AUTENTICACIÓN ---
# ==============================================================================

class LoginColaboradorRequest(BaseModel):
    user_id: str = Field(..., min_length=1, description="Número de colaborador / ID de usuario")

    @field_validator("user_id")
    @classmethod
    def limpiar_user_id(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("El user_id no puede estar vacío")
        return v_clean


class LoginAdminRequest(BaseModel):
    user_id: str = Field(..., min_length=1, description="ID del administrador o super_admin")
    password: str = Field(..., min_length=1, description="Contraseña de acceso")

    @field_validator("user_id")
    @classmethod
    def limpiar_user_id(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("El user_id no puede estar vacío")
        return v_clean


# ==============================================================================
# --- SCHEMAS COMUNICADOS Y REACCIONES ---
# ==============================================================================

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


# ==============================================================================
# --- SCHEMAS CATEGORÍAS DE CONVENIOS ---
# ==============================================================================

class CategoriaConvenioBase(BaseModel):
    nombre: str
    estado: Optional[str] = "activo"

class CategoriaConvenioCreate(CategoriaConvenioBase):
    pass

class CategoriaConvenioResponse(CategoriaConvenioBase):
    id: int
    creado_el: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# --- SCHEMAS CONTACTOS DE CONVENIOS ---
# ==============================================================================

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


# ==============================================================================
# --- SCHEMAS CONVENIOS ---
# ==============================================================================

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


# ==============================================================================
# --- SCHEMAS GALERÍA DE EVENTOS ---
# ==============================================================================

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


# ==============================================================================
# --- SCHEMAS CALENDARIO CORPORATIVO ---
# ==============================================================================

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


# ==============================================================================
# --- SCHEMAS FORMATOS ---
# ==============================================================================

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

class FormatoOut(BaseModel):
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


# ==============================================================================
# --- SCHEMAS CAJA DE AHORRO ---
# ==============================================================================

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