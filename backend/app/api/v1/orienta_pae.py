from fastapi import APIRouter, Depends, File, Request, UploadFile
from app.core.config import settings
from app.core.dependencies import requerir_admin
from app.services.file_service import EXTENSIONES_IMAGEN, guardar_archivo_subido

router = APIRouter(tags=["Orienta PAE"])


@router.get("/api/orienta-pae/config")
async def obtener_calendario_pae(request: Request):
    base_url = str(request.base_url).rstrip("/")

    pdf_nombre = "calendario_orienta_pae.pdf"
    pdf_url = f"{base_url}/uploads/{pdf_nombre}" if (settings.UPLOAD_DIR / pdf_nombre).exists() else None

    img_url = None
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        img_nombre = f"calendario_orienta_pae_img{ext}"
        if (settings.UPLOAD_DIR / img_nombre).exists():
            img_url = f"{base_url}/uploads/{img_nombre}"
            break

    return {"status": "success", "url": pdf_url, "imagen_url": img_url}


@router.post("/api/admin/orienta-pae/upload", dependencies=[Depends(requerir_admin)])
async def subir_calendario_pae(request: Request, file: UploadFile = File(...)):
    res = await guardar_archivo_subido(
        file=file,
        request=request,
        extensiones_validas={".pdf"},
        nombre_fijo="calendario_orienta_pae",
    )
    return {"status": "success", "url": res["url"]}


@router.post("/api/admin/orienta-pae/upload-image", dependencies=[Depends(requerir_admin)])
async def subir_imagen_calendario_pae(request: Request, file: UploadFile = File(...)):
    # Limpiar imágenes previas con distinta extensión para evitar colisiones
    for ext in EXTENSIONES_IMAGEN:
        vieja = settings.UPLOAD_DIR / f"calendario_orienta_pae_img{ext}"
        if vieja.exists():
            vieja.unlink()

    res = await guardar_archivo_subido(
        file=file,
        request=request,
        extensiones_validas=EXTENSIONES_IMAGEN,
        nombre_fijo="calendario_orienta_pae_img",
    )
    return {"status": "success", "url": res["url"]}