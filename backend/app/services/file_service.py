import logging
import uuid
from pathlib import Path
from fastapi import HTTPException, Request, UploadFile
from app.core.config import settings

logger = logging.getLogger(__name__)

EXTENSIONES_PERMITIDAS = {".jpg", ".jpeg", ".png", ".webp", ".pdf", ".doc", ".docx", ".gif"}
EXTENSIONES_IMAGEN = {".jpg", ".jpeg", ".png", ".webp"}


def asegurar_directorio_uploads() -> None:
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def eliminar_archivo_fisico(url_o_ruta: str | None) -> None:
    """Elimina de forma segura un archivo dentro de UPLOAD_DIR."""
    if not url_o_ruta:
        return
    try:
        nombre_archivo = Path(url_o_ruta).name
        ruta_completa = (settings.UPLOAD_DIR / nombre_archivo).resolve()
        # Evitar path traversal fuera de UPLOAD_DIR
        if settings.UPLOAD_DIR.resolve() in ruta_completa.parents and ruta_completa.exists():
            ruta_completa.unlink()
    except Exception as e:
        logger.warning("No se pudo eliminar el archivo '%s': %s", url_o_ruta, e)


async def guardar_archivo_subido(
    file: UploadFile,
    request: Request,
    extensiones_validas: set[str] = EXTENSIONES_PERMITIDAS,
    nombre_fijo: str | None = None,
) -> dict[str, str]:
    nombre_original = file.filename or "archivo_desconocido"
    ext = Path(nombre_original).suffix.lower()

    if ext not in extensiones_validas:
        raise HTTPException(
            status_code=400,
            detail=f"Formato no permitido. Extensiones válidas: {', '.join(sorted(extensiones_validas))}",
        )

    contenido = await file.read()
    if len(contenido) > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="El archivo excede el tamaño máximo permitido (10 MB).",
        )

    asegurar_directorio_uploads()
    nombre_final = f"{nombre_fijo}{ext}" if nombre_fijo else f"{uuid.uuid4().hex}{ext}"
    ruta_guardado = settings.UPLOAD_DIR / nombre_final

    try:
        ruta_guardado.write_bytes(contenido)
    except Exception as e:
        logger.error("Error guardando archivo '%s': %s", nombre_final, e)
        raise HTTPException(status_code=500, detail="Error al guardar el archivo en el servidor.")

    base_url = str(request.base_url).rstrip("/")
    return {
        "status": "success",
        "filename": nombre_original,
        "url": f"{base_url}/uploads/{nombre_final}",
    }