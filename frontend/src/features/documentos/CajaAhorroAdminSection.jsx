import React, { useState, useEffect } from "react";
import { documentosApi } from "../../services/api/documentos.api";
import { getIconoExtension } from "../../utils/documentHelpers";
import { resolveUploadUrl } from "../../utils/media";
import ToastNotification from "../../components/ui/ToastNotification.jsx";

export default function CajaAhorroAdminSection({ documentos = [], onReload }) {
  const [documentoEditando, setDocumentoEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    if (!documentoEditando) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardando) setDocumentoEditando(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [documentoEditando, guardando]);

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (
      !documentoEditando?.titulo?.trim() ||
      !documentoEditando?.archivo_url?.trim()
    ) {
      mostrarAlerta(
        "El título y la URL del documento son obligatorios.",
        "warning",
      );
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        ...documentoEditando,
        titulo: documentoEditando.titulo.trim(),
        descripcion: documentoEditando.descripcion?.trim() || null,
        archivo_url: documentoEditando.archivo_url.trim(),
      };

      const exito = await documentosApi.guardarCajaAhorro(
        payload,
        documentoEditando.id,
      );
      if (exito) {
        mostrarAlerta("Documento actualizado correctamente.", "success");
        setDocumentoEditando(null);
        onReload?.();
      } else {
        mostrarAlerta("Error al actualizar el documento.", "error");
      }
    } catch {
      mostrarAlerta("Error de conexión al guardar.", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="container-fluid py-2">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Gestión de Caja de Ahorro</h4>
          <p className="text-muted small mb-0">
            Actualiza los enlaces de Google Drive para el Reglamento y la
            Solicitud de Inscripción.
          </p>
        </div>
      </div>

      {documentos.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 text-center text-muted small">
          No hay documentos configurados para Caja de Ahorro.
        </div>
      ) : (
        <div className="row g-3">
          {documentos.map((item) => {
            const { icon, color } = getIconoExtension(item.extension);
            const hrefPreview = resolveUploadUrl(item.archivo_url);

            return (
              <div key={item.id} className="col-md-6">
                <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="badge bg-danger-subtle text-danger extra-small px-3 py-1 rounded-pill d-inline-flex align-items-center gap-1">
                        <i className={`bi ${icon} ${color}`}></i>
                        {item.extension}
                      </span>
                      <small className="text-muted extra-small">
                        ID: {item.id}
                      </small>
                    </div>
                    <h5 className="fw-bold text-dark mb-2">{item.titulo}</h5>
                    <p className="text-muted small mb-3">{item.descripcion}</p>
                    <div
                      className="bg-light p-2 rounded-3 text-truncate mb-3 small text-secondary"
                      title={hrefPreview}
                    >
                      <i className="bi bi-link-45deg me-1"></i> {hrefPreview}
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                    <a
                      href={hrefPreview}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-light border rounded-pill px-3 fw-semibold extra-small d-inline-flex align-items-center gap-1"
                    >
                      <i className="bi bi-box-arrow-up-right text-primary"></i>{" "}
                      Probar enlace
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger rounded-pill px-4 fw-semibold extra-small d-flex align-items-center gap-1"
                      onClick={() => setDocumentoEditando({ ...item })}
                    >
                      <i className="bi bi-pencil-square"></i> Editar Enlace /
                      Datos
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {documentoEditando && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1055 }}
          onClick={() => !guardando && setDocumentoEditando(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <form onSubmit={handleGuardar}>
                <div className="modal-header border-0 pb-0 pt-4 px-4">
                  <h5 className="modal-title fw-bold text-dark">
                    Editar Documento
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    disabled={guardando}
                    onClick={() => setDocumentoEditando(null)}
                  ></button>
                </div>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold extra-small text-muted">
                      Título
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3"
                      value={documentoEditando.titulo}
                      onChange={(e) =>
                        setDocumentoEditando({
                          ...documentoEditando,
                          titulo: e.target.value,
                        })
                      }
                      disabled={guardando}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold extra-small text-muted">
                      Descripción
                    </label>
                    <textarea
                      className="form-control form-control-sm rounded-3"
                      rows="3"
                      value={documentoEditando.descripcion || ""}
                      onChange={(e) =>
                        setDocumentoEditando({
                          ...documentoEditando,
                          descripcion: e.target.value,
                        })
                      }
                      disabled={guardando}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold extra-small text-muted">
                      URL de Google Drive
                    </label>
                    <input
                      type="url"
                      className="form-control form-control-sm rounded-3"
                      value={documentoEditando.archivo_url}
                      onChange={(e) =>
                        setDocumentoEditando({
                          ...documentoEditando,
                          archivo_url: e.target.value,
                        })
                      }
                      disabled={guardando}
                      required
                    />
                    <div className="form-text text-muted extra-small mt-1">
                      Pega aquí el enlace de compartición de Google Drive.
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0 pb-4 px-4 justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-3 btn-sm fw-medium"
                    disabled={guardando}
                    onClick={() => setDocumentoEditando(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger rounded-pill px-4 btn-sm fw-semibold"
                    disabled={guardando}
                  >
                    {guardando ? "Guardando..." : "Guardar Cambios"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ToastNotification
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}
