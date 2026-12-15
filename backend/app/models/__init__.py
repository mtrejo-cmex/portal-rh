from app.models.comunicados import Comunicado, ComunicadoReaccion
from app.models.convenios import CategoriaConvenio, Convenio, ConvenioContacto
from app.models.galeria import GaleriaEvento, GaleriaFoto
from app.models.calendario import CalendarioEvento
from app.models.documentos import Formato, CajaAhorroModel
from app.models.empleados import Empleado

__all__ = [
    "Comunicado",
    "ComunicadoReaccion",
    "CategoriaConvenio",
    "Convenio",
    "ConvenioContacto",
    "GaleriaEvento",
    "GaleriaFoto",
    "CalendarioEvento",
    "Formato",
    "CajaAhorroModel",
    "Empleado",
]