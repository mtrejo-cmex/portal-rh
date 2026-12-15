import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { comunicadosApi } from "../../services/api/comunicados.api";
import { adminApi } from "../../services/api/admin.api";
import { resolveUploadUrl } from "../../utils/media";

const QUILL_MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

function formatearFechaLocalInput(fechaIso) {
  if (!fechaIso) return "";
  try {
    const fechaObj = new Date(fechaIso);
    const tzOffset = fechaObj.getTimezoneOffset() * 60000;
    return new Date(fechaObj.getTime() - tzOffset).toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

export default function ComunicadoFormModal({
  show,
  comunicado = null,
  onClose,
  onSuccess,
  onNotify,
}) {
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("Importante");
  const [fechaProg, setFechaProg] = useState("");
  const [contenido, setContenido] = useState("");
  const [enlaceUrl, setEnlaceUrl] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [imagenActual, setImagenActual] = useState("");
  const [documentoActual, setDocumentoActual] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!show) return;
    if (comunicado) {
      setTitulo(comunicado.titulo || "");
      setCategoria(comunicado.categoria || "Importante");
      setFechaProg(formatearFechaLocalInput(comunicado.fecha_publicacion));
      setContenido(comunicado.contenido || "");
      setEnlaceUrl(comunicado.enlace_url || "");
      setImagenActual(comunicado.imagen_url || "");
      setDocumentoActual(comunicado.documento_url || "");
      setArchivo(null);
    } else {
      setTitulo("");
      setCategoria("Importante");
      setFechaProg("");
      setContenido("");
      setEnlaceUrl("");
      setImagenActual("");
      setDocumentoActual("");
      setArchivo(null);
    }
  }, [show, comunicado]);

  if (!show) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim()) {
      onNotify("Por favor completa al menos el título.", "error");
      return;
    }

    setLoading(true);
    try {
      let imagenUrlFinal = imagenActual;
      let documentoUrlFinal = documentoActual;

      if (archivo) {
        const uploadRes = await adminApi.uploadFile(archivo);
        if (uploadRes?.url) {
          const esPdf = archivo.name.toLowerCase().endsWith(".pdf");
          if (esPdf) {
            documentoUrlFinal = uploadRes.url;
          } else {
            imagenUrlFinal = uploadRes.url;
          }
        }
      }

      const textoPlano = contenido
        ? contenido.replace(/<[^>]*>/g, "").trim()
        : "";
      const enlaceLimpio = enlaceUrl.trim();

      const payload = {
        titulo: titulo.trim(),
        categoria,
        enlace_url: enlaceLimpio !== "" ? enlaceLimpio : null,
        resumen: textoPlano
          ? textoPlano.substring(0, 90) + (textoPlano.length > 90 ? "..." : "")
          : null,
        contenido: contenido || null,
        imagen_url: imagenUrlFinal || null,
        documento_url: documentoUrlFinal || null,
        fecha_publicacion: fechaProg.trim() !== "" ? fechaProg : null,
      };

      const ok = await comunicadosApi.guardarComunicado(
        payload,
        comunicado?.id || null,
      );
      if (ok) {
        onSuccess(
          comunicado?.id
            ? "Comunicado actualizado con éxito."
            : "Comunicado publicado con éxito.",
        );
      } else {
        onNotify("Error al guardar el comunicado en el servidor.", "error");
      }
    } catch (err) {
      onNotify(err.message || "Error al procesar el comunicado.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content rounded-4 border-0 shadow overflow-hidden">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold fs-6 text-danger">
              <i className="bi bi-megaphone me-2"></i>
              {comunicado?.id
                ? "Editar Comunicado"
                : "Publicar o Programar Comunicado"}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label extra-small fw-semibold">
                  Título del aviso
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                  placeholder="Ej. Campaña de Salud 2026"
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label extra-small fw-semibold">
                    Categoría
                  </label>
                  <select
                    className="form-select form-select-sm"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                  >
                    <option value="Importante">Importante</option>
                    <option value="Comunicado">Comunicado</option>
                    <option value="Evento">Evento</option>
                    <option value="Salud">Salud y Bienestar</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label extra-small fw-semibold">
                    Programar publicación (Opcional)
                  </label>
                  <input
                    type="datetime-local"
                    className="form-control form-control-sm"
                    value={fechaProg}
                    onChange={(e) => setFechaProg(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label extra-small fw-semibold">
                  <i className="bi bi-link-45deg me-1 text-danger"></i> Enlace
                  de Registro o Web Externa (Opcional)
                </label>
                <input
                  type="url"
                  className="form-control form-control-sm"
                  value={enlaceUrl}
                  onChange={(e) => setEnlaceUrl(e.target.value)}
                  placeholder="https://ejemplo.com/registro-evento"
                />
                <div className="form-text extra-small text-muted">
                  Si el comunicado requiere un botón de registro, ingresa la URL
                  completa aquí.
                </div>
              </div>

              <div className="mb-3 p-3 bg-light rounded-3 border">
                <label className="form-label extra-small fw-semibold text-dark mb-1">
                  <i className="bi bi-paperclip me-1 text-danger"></i>
                  Adjuntar Archivo o Banner (Opcional)
                </label>

                {imagenActual && !archivo && (
                  <div className="mb-2 d-flex align-items-center gap-2">
                    <img
                      src={resolveUploadUrl(imagenActual)}
                      alt="Banner actual"
                      style={{
                        height: "45px",
                        width: "45px",
                        objectFit: "cover",
                      }}
                      className="rounded border"
                    />
                    <small className="text-muted extra-small">
                      Imagen actual conservada.
                    </small>
                  </div>
                )}

                {documentoActual && !archivo && (
                  <div className="mb-2 d-flex align-items-center gap-2 text-danger">
                    <i className="bi bi-file-earmark-pdf fs-4"></i>
                    <small className="fw-semibold extra-small">
                      Documento PDF adjunto conservado.
                    </small>
                  </div>
                )}

                <input
                  type="file"
                  className="form-control form-control-sm"
                  onChange={(e) => setArchivo(e.target.files[0])}
                  accept="image/*,.gif,.pdf"
                />
              </div>

              <div className="mb-3">
                <label className="form-label extra-small fw-semibold">
                  Contenido del Comunicado (Opcional)
                </label>
                <div className="bg-white rounded-3 overflow-hidden border">
                  <ReactQuill
                    theme="snow"
                    value={contenido}
                    onChange={setContenido}
                    modules={QUILL_MODULES}
                    placeholder="Escribe aquí el contenido del comunicado con formato (negritas, listas, etc.)..."
                    style={{ height: "160px", marginBottom: "45px" }}
                  />
                </div>
              </div>

              <div className="text-end pt-2">
                <button
                  type="button"
                  className="btn btn-light rounded-pill px-3 btn-sm me-1"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-danger rounded-pill px-4 btn-sm fw-semibold shadow-sm"
                  disabled={loading}
                >
                  {loading
                    ? "Guardando..."
                    : comunicado?.id
                      ? "Actualizar Comunicado"
                      : "Guardar Comunicado"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
