import React, { useState } from "react";
import { decodeHTMLEntities } from "../../utils/formatters";
import { resolveUploadUrl } from "../../utils/media";

function CarouselFlyers({ urls }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const rawUrl = urls[currentIndex];
  const url = resolveUploadUrl(rawUrl);
  const lower = url.toLowerCase();
  const esPdf = lower.endsWith(".pdf");
  const esDoc = lower.endsWith(".doc") || lower.endsWith(".docx");

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? urls.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === urls.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="mb-4">
      <div
        className="card bg-dark rounded-3 overflow-hidden shadow-sm position-relative border-0"
        style={{ minHeight: "300px" }}
      >
        <div
          className="d-flex align-items-center justify-content-center h-100"
          style={{ minHeight: "300px", maxHeight: "350px" }}
        >
          {esPdf || esDoc ? (
            <div className="d-flex flex-column align-items-center justify-content-center py-5 text-white h-100 bg-secondary bg-opacity-25 w-100">
              <i
                className={`bi ${
                  esPdf
                    ? "bi-file-earmark-pdf-fill text-danger"
                    : "bi-file-earmark-word-fill text-primary"
                } display-4 mb-2`}
              ></i>
              <p className="fw-bold mb-2">
                Documento {esPdf ? "PDF" : "Word"} Adjunto ({currentIndex + 1}{" "}
                de {urls.length})
              </p>
              <button
                type="button"
                className="btn btn-outline-light btn-sm rounded-pill px-3"
                onClick={() => window.open(url, "_blank")}
              >
                <i className="bi bi-box-arrow-up-right me-1"></i> Abrir
                documento en ventana nueva
              </button>
            </div>
          ) : (
            <div
              className="d-flex align-items-center justify-content-center h-100 position-relative w-100"
              style={{ cursor: "pointer", minHeight: "300px" }}
              onClick={() => window.open(url, "_blank")}
              title="Haz clic para ver la imagen a tamaño completo"
            >
              <img
                src={url}
                alt={`Flyer ${currentIndex + 1}`}
                className="d-block w-100 h-100 object-fit-contain"
                style={{ maxHeight: "330px", backgroundColor: "#1a1a1a" }}
              />
              <div className="position-absolute bottom-0 end-0 m-2 badge bg-dark bg-opacity-75 text-white extra-small">
                <i className="bi bi-arrows-fullscreen me-1"></i> Clic para
                ampliar ({currentIndex + 1}/{urls.length})
              </div>
            </div>
          )}
        </div>

        {urls.length > 1 && (
          <>
            <button
              type="button"
              className="btn btn-dark position-absolute top-50 start-0 translate-middle-y ms-2 rounded-circle p-2 d-flex align-items-center justify-content-center shadow"
              style={{
                width: "40px",
                height: "40px",
                opacity: 0.85,
                zIndex: 5,
              }}
              onClick={handlePrev}
              title="Anterior"
            >
              <i className="bi bi-chevron-left fs-5 text-white"></i>
            </button>
            <button
              type="button"
              className="btn btn-dark position-absolute top-50 end-0 translate-middle-y me-2 rounded-circle p-2 d-flex align-items-center justify-content-center shadow"
              style={{
                width: "40px",
                height: "40px",
                opacity: 0.85,
                zIndex: 5,
              }}
              onClick={handleNext}
              title="Siguiente"
            >
              <i className="bi bi-chevron-right fs-5 text-white"></i>
            </button>

            <div
              className="position-absolute bottom-0 start-50 translate-middle-x mb-2 d-flex gap-1"
              style={{ zIndex: 5 }}
            >
              {urls.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`rounded-circle border-0 ${
                    idx === currentIndex
                      ? "bg-danger"
                      : "bg-white bg-opacity-50"
                  }`}
                  style={{ width: "8px", height: "8px", padding: 0 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ConvenioDetalleModal({
  convenio,
  categoriaNombre,
  onClose,
}) {
  if (!convenio) return null;

  let adjuntosUrls = [];
  if (convenio.archivos_adjuntos) {
    try {
      const parsed = JSON.parse(convenio.archivos_adjuntos);
      if (Array.isArray(parsed)) adjuntosUrls = parsed;
    } catch {
      adjuntosUrls = [];
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content rounded-4 border-0 shadow">
          <div className="modal-header border-0 pb-0">
            <div>
              <h5 className="modal-title fw-bold text-dark fs-5">
                {decodeHTMLEntities(convenio.titulo || convenio.empresa)}
              </h5>
              {convenio.titulo && (
                <span className="text-muted small">
                  {decodeHTMLEntities(convenio.empresa)}
                </span>
              )}
            </div>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body p-4">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge bg-danger-subtle text-danger extra-small px-3 py-2 rounded-pill">
                {categoriaNombre}
              </span>
              {convenio.descuento && (
                <span
                  className="badge bg-danger extra-small px-3 py-2 rounded-pill text-wrap text-start"
                  style={{ maxWidth: "100%", lineHeight: "1.3" }}
                >
                  {decodeHTMLEntities(convenio.descuento).replace(
                    /&nbsp;/g,
                    " ",
                  )}
                </span>
              )}
            </div>

            {adjuntosUrls.length > 0 && <CarouselFlyers urls={adjuntosUrls} />}

            <div
              className="text-secondary small mb-3 lh-base"
              style={{ wordBreak: "break-word" }}
              dangerouslySetInnerHTML={{ __html: convenio.descripcion || "" }}
            />

            <div className="bg-light p-3 rounded-3 mb-3 border">
              <h6 className="fw-bold extra-small mb-1 text-dark">
                <i className="bi bi-info-circle me-1 text-danger"></i>¿Cómo
                hacer válido este beneficio?
              </h6>
              <p className="extra-small text-muted mb-0 lh-sm">
                {convenio.condiciones ||
                  "Presenta tu credencial vigente de colaborador CMEX en sucursal o ingresa el código promocional."}
              </p>
            </div>

            {convenio.contactos?.length > 0 && (
              <div className="mb-3">
                <h6 className="fw-bold extra-small text-dark mb-2">
                  <i className="bi bi-people-fill text-danger me-1"></i>
                  Contactos de Atención Directa
                </h6>
                <div className="row g-2">
                  {convenio.contactos.map((c, idx) => (
                    <div key={idx} className="col-md-6">
                      <div className="p-2 bg-light rounded-3 border extra-small">
                        <div className="fw-bold text-dark">{c.nombre}</div>
                        {c.puesto && (
                          <div className="text-muted">{c.puesto}</div>
                        )}
                        {c.telefono && (
                          <div className="text-danger fw-semibold">
                            <i className="bi bi-telephone-fill me-1"></i>
                            {c.telefono}
                          </div>
                        )}
                        {c.email && (
                          <div className="text-muted">
                            <i className="bi bi-envelope-fill me-1"></i>
                            {c.email}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="row g-2 mb-3 extra-small text-muted border-top pt-3">
              <div className="col-6">
                <i className="bi bi-tag me-1 text-danger"></i>Código:{" "}
                <strong className="text-dark">
                  {convenio.codigo_promocional || "N/A"}
                </strong>
              </div>
              <div className="col-6">
                <i className="bi bi-calendar-event me-1 text-danger"></i>
                Vigencia:{" "}
                <strong className="text-dark">
                  {convenio.vigencia
                    ? new Date(convenio.vigencia).toLocaleDateString("es-ES")
                    : "Permanente"}
                </strong>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
              {convenio.sitio_web ? (
                <a
                  href={convenio.sitio_web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-danger btn-sm rounded-pill px-3 extra-small fw-semibold"
                >
                  <i className="bi bi-box-arrow-up-right me-1"></i> Visitar
                  sitio web
                </a>
              ) : (
                <div></div>
              )}

              <button
                type="button"
                className="btn btn-danger rounded-pill px-4 btn-sm fw-bold"
                onClick={onClose}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
