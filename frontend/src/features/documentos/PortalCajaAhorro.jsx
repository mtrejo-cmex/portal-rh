import React, { useState, useEffect } from "react";
import PortalHeader from "../../components/layout/PortalHeader.jsx";
import { documentosApi } from "../../services/api/documentos.api";
import { resolveUploadUrl } from "../../utils/media";
import { getIconoExtension, formatBytes } from "../../utils/documentHelpers";

const DOCUMENTOS_FALLBACK = [
  {
    id: "reglamento-caja",
    titulo: "Reglamento de Caja de Ahorro",
    descripcion:
      "Conoce las reglas de operación, porcentajes de aportación, periodos de ahorro y condiciones de retiro establecidas por la empresa.",
    categoria: "Normativa",
    extension: "PDF",
    peso_bytes: 1048576,
    archivo_url:
      "https://drive.google.com/file/d/1stkhgPVF2LQAiRaGAKBLn9joQ87IydZZ/view?usp=drive_link",
  },
  {
    id: "solicitud-caja",
    titulo: "Formato de Solicitud de Inscripción",
    descripcion:
      "Descarga el formato oficial editable, completa tus datos personales, monto de aportación y entrégalo firmado a Recursos Humanos.",
    categoria: "Formatos",
    extension: "DOCX",
    peso_bytes: 512000,
    archivo_url:
      "https://docs.google.com/document/d/1paW-n_Y9NGdvdlK_BTyf4rgtHEe16yFV/edit?usp=drive_link&ouid=110938826575393402259&rtpof=true&sd=true",
  },
];

export default function PortalCajaAhorro({
  documentos: documentosProp,
  onVolver,
  usuario,
  onSwitchView,
  onLogout,
}) {
  const [documentosCaja, setDocumentosCaja] = useState(
    Array.isArray(documentosProp) && documentosProp.length > 0
      ? documentosProp
      : DOCUMENTOS_FALLBACK,
  );
  const [cargando, setCargando] = useState(!documentosProp);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todas");

  useEffect(() => {
    if (Array.isArray(documentosProp) && documentosProp.length > 0) {
      setDocumentosCaja(documentosProp);
      setCargando(false);
      return;
    }

    let activo = true;
    (async () => {
      const res = await documentosApi.getCajaAhorro();
      if (!activo) return;
      if (Array.isArray(res) && res.length > 0) {
        setDocumentosCaja(res);
      }
      setCargando(false);
    })();

    return () => {
      activo = false;
    };
  }, [documentosProp]);

  const categoriasDisponibles = [
    "Todas",
    ...new Set(documentosCaja.map((f) => f.categoria || "General")),
  ];

  const documentosFiltrados = documentosCaja.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchTerm =
      (item.titulo || "").toLowerCase().includes(term) ||
      (item.descripcion && item.descripcion.toLowerCase().includes(term));

    const matchCategoria =
      categoriaSeleccionada === "Todas" ||
      (item.categoria || "General") === categoriaSeleccionada;

    return matchTerm && matchCategoria;
  });

  return (
    <div className="bg-light min-vh-100 pb-5">
      <PortalHeader
        usuario={usuario}
        onSwitchView={onSwitchView}
        onLogout={onLogout}
      />

      <main className="container mb-5 pt-3">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-2 extra-small">
                <li className="breadcrumb-item">
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      onVolver();
                    }}
                    className="text-decoration-none text-danger fw-semibold d-inline-flex align-items-center gap-1"
                  >
                    <i className="bi bi-house-door-fill"></i>
                    <span>Inicio</span>
                  </a>
                </li>
                <li
                  className="breadcrumb-item active text-muted"
                  aria-current="page"
                >
                  Caja de Ahorro
                </li>
              </ol>
            </nav>

            <h2 className="fw-bold text-dark mb-1">
              Caja de Ahorro Corporativa
            </h2>
            <p className="text-muted small mb-0">
              Consulta las normativas vigentes y descarga el formato oficial de
              solicitud de inscripción.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-dark border shadow-sm"
              onClick={onVolver}
            >
              <i className="bi bi-arrow-left text-danger me-1"></i> Volver al
              Portal
            </button>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
            <div className="d-flex flex-wrap gap-2">
              {categoriasDisponibles.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`btn btn-sm rounded-pill extra-small px-3 ${
                    categoriaSeleccionada === cat
                      ? "btn-outline-danger active fw-bold"
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => setCategoriaSeleccionada(cat)}
                >
                  {cat === "Todas" ? "Todos los documentos" : cat}
                </button>
              ))}
            </div>

            <div style={{ maxWidth: "280px" }} className="w-100">
              <div className="input-group input-group-sm rounded-pill border overflow-hidden shadow-sm">
                <span className="input-group-text bg-white border-0 text-muted ps-3">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0 ps-1 py-1 extra-small"
                  placeholder="Buscar documento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>
          </div>

          {cargando ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          ) : documentosFiltrados.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-folder2-open fs-2 d-block mb-2"></i>
              No se encontraron documentos coincidentes con tus criterios.
            </div>
          ) : (
            <div className="row g-3">
              {documentosFiltrados.map((item) => {
                const { icon, color } = getIconoExtension(item.extension);
                const pesoTexto = formatBytes(item.peso_bytes);
                const archivoHref = resolveUploadUrl(item.archivo_url);

                return (
                  <div key={item.id} className="col-md-6 col-lg-6">
                    <div className="card h-100 border-0 shadow-sm rounded-4 hover-elevate transition-all bg-white border">
                      <div className="card-body p-4 d-flex flex-column justify-content-between">
                        <div>
                          <div className="d-flex align-items-center justify-content-between mb-3">
                            <div
                              className="rounded-3 p-2 bg-light d-flex align-items-center justify-content-center"
                              style={{ width: "48px", height: "48px" }}
                            >
                              <i className={`bi ${icon} fs-2 ${color}`}></i>
                            </div>
                            <span className="badge bg-light text-dark border rounded-pill px-3 py-2 extra-small">
                              {item.categoria || "General"}
                            </span>
                          </div>

                          <h6 className="fw-bold text-dark mb-2 lh-base">
                            {item.titulo}
                          </h6>
                          {item.descripcion && (
                            <p className="text-muted small mb-3 line-clamp-2">
                              {item.descripcion}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-top mt-3 d-flex justify-content-between align-items-center gap-2">
                          <small className="text-muted extra-small">
                            <i className="bi bi-hdd me-1"></i>
                            {pesoTexto
                              ? `${pesoTexto} • ${item.extension}`
                              : item.extension}
                          </small>

                          <div className="d-flex align-items-center gap-1">
                            <a
                              href={archivoHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-light border rounded-pill px-2.5 extra-small fw-semibold text-dark d-inline-flex align-items-center gap-1"
                              title="Abrir vista previa del archivo"
                            >
                              <i className="bi bi-box-arrow-up-right text-primary"></i>{" "}
                              Abrir
                            </a>

                            <a
                              href={archivoHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline-danger rounded-pill px-2.5 extra-small fw-semibold d-inline-flex align-items-center gap-1"
                              download
                              title="Descargar archivo"
                            >
                              <i className="bi bi-download"></i> Descargar
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="text-center py-4 text-muted border-top bg-white">
        <div className="container">
          <p className="mb-0 extra-small">
            &copy; 2026 Canon Group. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
