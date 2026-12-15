import React, { useState, useEffect } from "react";
import { calendarioApi } from "../../services/api/calendario.api";
import { resolveUploadUrl } from "../../utils/media";

const DEFAULT_PAE_PDF = "/uploads/calendario_orienta_pae.pdf";

export default function OrientaPaeWidget() {
  const [showModalPae, setShowModalPae] = useState(false);
  const [urlPaeActual, setUrlPaeActual] = useState("");
  const [imagenPaeActual, setImagenPaeActual] = useState("");

  useEffect(() => {
    let activo = true;
    (async () => {
      const res = await calendarioApi.getPaeConfig();
      if (!activo || !res) return;
      if (res.url) setUrlPaeActual(resolveUploadUrl(res.url));
      if (res.imagen_url)
        setImagenPaeActual(
          resolveUploadUrl(res.imagen_url, { cacheBust: true }),
        );
    })();
    return () => {
      activo = false;
    };
  }, []);

  const pdfHref = urlPaeActual || DEFAULT_PAE_PDF;

  return (
    <>
      <div className="card border-0 rounded-4 bg-white shadow-sm overflow-hidden mt-4">
        <div className="row g-0 align-items-center">
          <div
            className="col-sm-5 bg-light p-2 text-center border-end border-light position-relative overflow-hidden cursor-pointer"
            onClick={() => setShowModalPae(true)}
            title="Haz clic para ampliar imagen"
            style={{ cursor: "pointer" }}
          >
            <div
              style={{ height: "165px" }}
              className="d-flex align-items-center justify-content-center overflow-hidden rounded-3 bg-white"
            >
              {imagenPaeActual ? (
                <img
                  src={imagenPaeActual}
                  alt="Calendario Orienta PAE"
                  className="img-fluid w-100 h-100"
                  style={{ objectFit: "cover", objectPosition: "top" }}
                />
              ) : (
                <i className="bi bi-calendar-event fs-1 text-danger"></i>
              )}
            </div>
            <div
              className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-60 text-white py-1 extra-small"
              style={{ fontSize: "0.68rem" }}
            >
              <i className="bi bi-arrows-angle-expand me-1"></i> Clic para
              ampliar
            </div>
          </div>

          <div className="col-sm-7 p-3">
            <span className="badge bg-danger-subtle text-danger extra-small fw-bold px-2 py-1 mb-1">
              BIENESTAR ORIENTA PAE
            </span>
            <h6 className="fw-bold text-dark mb-1">
              Calendario de Eventos & Actividades
            </h6>
            <p
              className="text-muted extra-small mb-3 lh-sm"
              style={{ fontSize: "0.75rem" }}
            >
              Consulta los próximos talleres, webinars y actividades de salud
              mental y financiera.
            </p>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold extra-small"
                onClick={() => setShowModalPae(true)}
              >
                <i className="bi bi-eye me-1"></i> Ver Imagen
              </button>
              <a
                href={pdfHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-danger rounded-pill px-3 fw-semibold extra-small border-0"
                style={{ backgroundColor: "#CC0000" }}
              >
                <i className="bi bi-file-earmark-pdf me-1"></i> Abrir PDF
              </a>
            </div>
          </div>
        </div>
      </div>

      {showModalPae && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.75)", zIndex: 1055 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
              <div className="modal-header border-0 pb-2 pt-3 px-4 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-calendar-event text-danger fs-5"></i>
                  <h5 className="modal-title fw-bold text-dark mb-0 fs-6">
                    Calendario Orienta PAE
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModalPae(false)}
                ></button>
              </div>

              <div className="modal-body p-3 bg-light text-center">
                {imagenPaeActual ? (
                  <img
                    src={imagenPaeActual}
                    alt="Calendario Orienta PAE"
                    className="img-fluid rounded-3 shadow-sm"
                    style={{ maxHeight: "72vh", objectFit: "contain" }}
                  />
                ) : (
                  <div className="py-5 text-muted">
                    <i className="bi bi-file-earmark-pdf fs-1 d-block text-danger mb-2"></i>
                    No hay vista previa disponible.
                  </div>
                )}
              </div>

              <div className="modal-footer border-0 p-3 bg-white justify-content-between">
                <small className="text-muted extra-small">
                  Programa de Asistencia a Empleados — Canon Group
                </small>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-light border rounded-pill px-3 fw-semibold extra-small"
                    onClick={() => setShowModalPae(false)}
                  >
                    Cerrar
                  </button>
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-danger rounded-pill px-3 fw-semibold extra-small border-0"
                    style={{ backgroundColor: "#CC0000" }}
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i> Abrir PDF
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
