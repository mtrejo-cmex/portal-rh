from app.schemas.auth import LoginColaboradorRequest, LoginAdminRequest
from app.schemas.comunicados import (
    ComunicadoReaccionBase,
    ComunicadoReaccionCreate,
    ComunicadoReaccionResponse,
    ComunicadoBase,
    ComunicadoCreate,
    EstadoUpdate,
    ComunicadoResponse,
    ComunicadoDetalleResponse,
)
from app.schemas.convenios import (
    CategoriaConvenioBase,
    CategoriaConvenioCreate,
    CategoriaConvenioResponse,
    ConvenioContactoBase,
    ConvenioContactoCreate,
    ConvenioContactoResponse,
    ConvenioBase,
    ConvenioCreate,
    ConvenioResponse,
)
from app.schemas.galeria import (
    GaleriaFotoBase,
    GaleriaFotoCreate,
    GaleriaFotoResponse,
    GaleriaEventoBase,
    GaleriaEventoCreate,
    GaleriaEventoResponse,
)
from app.schemas.calendario import CalendarioBase, CalendarioCreate, CalendarioResponse
from app.schemas.documentos import (
    FormatoCreate,
    FormatoUpdate,
    FormatoResponse,
    FormatoOut,
    CajaAhorroBase,
    CajaAhorroCreate,
    CajaAhorroResponse,
)