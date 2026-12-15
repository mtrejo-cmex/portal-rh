import React, { useState } from "react";
import PortalHeader from "../../components/layout/PortalHeader.jsx";
import { resolveUploadUrl } from "../../utils/media";
import { getIconoExtension, formatBytes } from "../../utils/documentHelpers";

function getIconoCategoria(cat = "") {
  const c = cat.toLowerCase();
  if (c.includes("calendario")) return "bi-calendar-event-fill text-danger";
  if (
    c.includes("gastos médicos menores") ||
    c.includes("gastos medicos menores")
  ) {
    return "bi-heart-pulse-fill text-danger";
  }
  if (c.includes("solicitud") || c.includes("formato")) {
    return "bi-file-earmark-text-fill text-primary";
  }
  if (c.includes("normativa") || c.includes("politica")) {
    return "bi-shield-check text-success";
  }
  return "bi-folder-fill text-warning";
}

export default function PortalFormatos({
  formatos = [],
  onVolver,
  usuario,
  onSwitchView,
  onLogout,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todas");

  // Excluir Gastos Médicos Mayores (tienen su propia vista dedicada)
  const formatosGenerales = formatos.filter(
    (item) => item?.categoria !== "Gastos Médicos Mayores",
  );

  const categoriasDisponibles = [
    "Todas",
    ...Array.from(
      new Set(formatosGenerales.map((f) => f.categoria || "General")),
    ),
  ];

  const formatosFiltrados = formatosGenerales.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchTerm =
      (item.titulo || "").toLowerCase().includes(term) ||
      (item.descripcion && item.descripcion.toLowerCase().includes(term));

    const matchCategoria =
      categoriaSeleccionada === "Todas" ||
      (item.categoria || "General") === categoriaSeleccionada;

    return matchTerm && matchCategoria;
  });

  const formatosAgrupados = formatosFiltrados.reduce((acc, item) => {
    const cat = item.categoria || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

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
                  Formatos y Documentos
                </li>
              </ol>
            </nav>

            <h2 className="fw-bold text-dark mb-1">
              Formatos y Documentos Corporativos
            </h2>
            <p className="text-muted small mb-0">
              Descarga plantillas, calendarios laborales, solicitudes de gastos
              médicos menores y manuales oficiales de Recursos Humanos.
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
                  {cat === "Todas" ? "Todos los formatos" : cat}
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
                  placeholder="Buscar formato o documento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>
          </div>

          {Object.keys(formatosAgrupados).length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-folder2-open fs-2 d-block mb-2"></i>
              No se encontraron formatos o calendarios coincidentes con tus
              criterios.
            </div>
          ) : (
            <div className="d-flex flex-column gap-5">
              {Object.entries(formatosAgrupados).map(([categoria, items]) => (
                <div key={categoria} className="categoria-bloque">
                  <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <i
                      className={`bi ${getIconoCategoria(categoria)} fs-5`}
                    ></i>
                    <h6 className="fw-bold text-dark mb-0">{categoria}</h6>
                    <span className="badge bg-light text-muted border rounded-pill extra-small ms-1">
                      {items.length}{" "}
                      {items.length === 1 ? "documento" : "documentos"}
                    </span>
                  </div>

                  <div className="row g-3 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4">
                    {items.map((item) => {
                      const { icon, color } = getIconoExtension(item.extension);
                      const pesoFormateado = formatBytes(item.peso_bytes);
                      const archivoHref = resolveUploadUrl(item.archivo_url);

                      return (
                        <div key={item.id} className="col d-flex">
                          <div className="card w-100 border-0 shadow-sm rounded-3 hover-elevate transition-all bg-white border">
                            <div className="card-body p-3 d-flex flex-column justify-content-between">
                              <div>
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                  <div
                                    className="rounded-2 p-1.5 bg-light d-flex align-items-center justify-content-center"
                                    style={{ width: "38px", height: "38px" }}
                                  >
                                    <i
                                      className={`bi ${icon} fs-4 ${color}`}
                                    ></i>
                                  </div>
                                  <span className="badge bg-light text-secondary border rounded-pill px-2 py-1 extra-small">
                                    {item.categoria || "General"}
                                  </span>
                                </div>

                                <h6
                                  className="fw-bold text-dark mb-1 small lh-sm"
                                  style={{
                                    fontSize: "0.875rem",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                  title={item.titulo}
                                >
                                  {item.titulo}
                                </h6>
                                {item.descripcion && (
                                  <p
                                    className="text-muted extra-small mb-2"
                                    style={{
                                      fontSize: "0.75rem",
                                      display: "-webkit-box",
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden",
                                    }}
                                  >
                                    {item.descripcion}
                                  </p>
                                )}
                              </div>

                              <div className="pt-2 border-top mt-2 d-flex justify-content-between align-items-center gap-1">
                                <small
                                  className="text-muted extra-small text-truncate fw-semibold"
                                  style={{ fontSize: "0.7rem" }}
                                >
                                  {pesoFormateado
                                    ? `${pesoFormateado} • ${item.extension}`
                                    : item.extension}
                                </small>

                                <div className="d-flex align-items-center gap-1">
                                  <a
                                    href={archivoHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-xs btn-light border rounded-pill px-2 py-1 extra-small fw-semibold text-dark d-inline-flex align-items-center gap-1"
                                    title="Abrir vista previa"
                                    style={{ fontSize: "0.7rem" }}
                                  >
                                    <i className="bi bi-box-arrow-up-right text-primary"></i>{" "}
                                    Ver
                                  </a>

                                  <a
                                    href={archivoHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-xs btn-outline-danger rounded-pill px-2 py-1 extra-small fw-semibold d-inline-flex align-items-center gap-1"
                                    download
                                    title="Descargar archivo"
                                    style={{ fontSize: "0.7rem" }}
                                  >
                                    <i className="bi bi-download"></i>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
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
