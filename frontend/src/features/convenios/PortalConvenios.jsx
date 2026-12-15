import React, { useState } from "react";
import { decodeHTMLEntities } from "../../utils/formatters";
import { resolveUploadUrl } from "../../utils/media";
import PortalHeader from "../../components/layout/PortalHeader.jsx";
import ConvenioDetalleModal from "./ConvenioDetalleModal.jsx";

const ORDEN_CATEGORIAS_BASE = [
  "Entretenimiento y Cultura",
  "Educación",
  "Electrodomésticos",
  "Compras y Moda",
  "Viajes & Turismo",
  "Transporte",
  "Salud",
  "Deportes y Bienestar",
];

function getCategoriaNombre(item) {
  if (!item) return "General";
  return item.categoria_rel?.nombre || item.categoria || "General";
}

export default function PortalConvenios({
  convenios = [],
  onVolver,
  usuario,
  onSwitchView,
  onLogout,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");
  const [convenioSeleccionado, setConvenioSeleccionado] = useState(null);

  const todasLasCategoriasPresentes = Array.from(
    new Set(convenios.map((c) => getCategoriaNombre(c))),
  );

  const listaCategoriasFiltro = [
    "Todas",
    ...ORDEN_CATEGORIAS_BASE.filter((cat) =>
      todasLasCategoriasPresentes.includes(cat),
    ),
    ...todasLasCategoriasPresentes.filter(
      (cat) => !ORDEN_CATEGORIAS_BASE.includes(cat),
    ),
  ];

  const conveniosFiltrados = convenios.filter((item) => {
    const catNombre = getCategoriaNombre(item);
    const coincideCategoria =
      categoriaFiltro === "Todas" ||
      catNombre.toLowerCase() === categoriaFiltro.toLowerCase();

    const term = searchTerm.toLowerCase();
    const coincideBusqueda =
      (item.empresa || "").toLowerCase().includes(term) ||
      (item.titulo || "").toLowerCase().includes(term) ||
      (item.descripcion || "").toLowerCase().includes(term) ||
      catNombre.toLowerCase().includes(term);

    return coincideCategoria && coincideBusqueda;
  });

  const conveniosPorCategoria = conveniosFiltrados.reduce((acc, item) => {
    const cat = getCategoriaNombre(item);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const categoriasEncontradas = Object.keys(conveniosPorCategoria);
  const categoriasOrdenadas = [
    ...ORDEN_CATEGORIAS_BASE.filter((cat) =>
      categoriasEncontradas.includes(cat),
    ),
    ...categoriasEncontradas.filter(
      (cat) => !ORDEN_CATEGORIAS_BASE.includes(cat),
    ),
  ];

  return (
    <div className="bg-light min-vh-100 pb-5">
      <PortalHeader
        usuario={usuario}
        onSwitchView={onSwitchView}
        onLogout={onLogout}
      />

      <main
        className="container-fluid px-3 px-md-4 px-lg-5 mb-5"
        style={{ maxWidth: "1600px", margin: "0 auto" }}
      >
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
                  Convenios Corporativos
                </li>
              </ol>
            </nav>

            <h2 className="fw-bold text-dark mb-1">Convenios</h2>
            <p className="text-muted small mb-0">
              Descubre los programas de descuento, promociones y alianzas
              exclusivas para colaboradores de Canon.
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
            <span className="badge bg-danger-subtle text-danger fw-semibold px-3 py-2 rounded-pill extra-small">
              <i className="bi bi-gift-fill me-1"></i> Beneficios Exclusivos
              CMEX
            </span>
          </div>
        </div>

        {/* BUSCADOR Y FILTROS POR CATEGORÍA */}
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 mb-4">
          <div className="row mb-3">
            <div className="col-md-6 col-lg-5">
              <div className="input-group search-container rounded-pill border overflow-hidden shadow-sm">
                <span className="input-group-text bg-white border-0 text-muted ps-3">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0 ps-1 py-2 extra-small"
                  placeholder="Buscar por empresa, beneficio o palabra clave..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                />
                {searchTerm && (
                  <button
                    className="btn btn-link text-muted pe-3 text-decoration-none"
                    type="button"
                    onClick={() => setSearchTerm("")}
                  >
                    <i className="bi bi-x-circle-fill"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 pt-3 border-top">
            <span className="extra-small text-muted fw-semibold me-1">
              <i className="bi bi-funnel-fill text-danger me-1"></i>Filtrar por
              categoría:
            </span>
            {listaCategoriasFiltro.map((cat) => {
              const isActive = categoriaFiltro === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`btn btn-sm rounded-pill extra-small px-3 py-1 transition-all ${
                    isActive
                      ? "btn-danger fw-bold shadow-sm"
                      : "btn-outline-secondary text-dark border-light-subtle bg-light"
                  }`}
                  onClick={() => setCategoriaFiltro(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* LISTADO DE TARJETAS POR CATEGORÍA */}
        {categoriasOrdenadas.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center text-muted">
            <i className="bi bi-search fs-2 d-block mb-2"></i>
            No se encontraron convenios que coincidan con la búsqueda o filtro
            seleccionado.
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            {categoriasOrdenadas.map((categoria) => {
              const itemsCategoria = conveniosPorCategoria[categoria];

              return (
                <div
                  key={categoria}
                  className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden p-4"
                >
                  <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-4">
                    <div className="d-flex align-items-center gap-2">
                      <div className="bg-danger-subtle text-danger p-2 rounded-3 d-flex align-items-center justify-content-center">
                        <i className="bi bi-tag-fill fs-5"></i>
                      </div>
                      <h4 className="fw-bold text-dark mb-0 fs-5">
                        {categoria}
                      </h4>
                    </div>
                    <span className="badge bg-light text-muted border rounded-pill px-3 py-2 extra-small fw-semibold">
                      {itemsCategoria.length}{" "}
                      {itemsCategoria.length === 1 ? "Convenio" : "Convenios"}
                    </span>
                  </div>

                  <div className="row g-4">
                    {itemsCategoria.map((item) => {
                      const rawImg =
                        item.logo_url || item.imagen_url || item.imagen;
                      const imgPath = rawImg ? resolveUploadUrl(rawImg) : null;

                      const descuentoLimpio = item.descuento
                        ? decodeHTMLEntities(item.descuento)
                            .replace(/&nbsp;/g, " ")
                            .trim()
                        : "";

                      const descLimpia = item.descripcion
                        ? decodeHTMLEntities(
                            item.descripcion.replace(/<[^>]*>/g, ""),
                          )
                            .replace(/&nbsp;/g, " ")
                            .trim()
                        : "";

                      return (
                        <div
                          className="col-sm-6 col-lg-4 col-xxl-3"
                          key={item.id || item.empresa}
                        >
                          <div
                            className="card h-100 border border-light-subtle shadow-sm rounded-4 overflow-hidden bg-white d-flex flex-column transition-all hover-elevate"
                            style={{ cursor: "pointer" }}
                            onClick={() => setConvenioSeleccionado(item)}
                          >
                            {imgPath && (
                              <div
                                className="bg-light border-bottom d-flex align-items-center justify-content-center p-3"
                                style={{ height: "130px" }}
                              >
                                <img
                                  src={imgPath}
                                  alt={item.empresa}
                                  className="img-fluid h-100"
                                  style={{ objectFit: "contain" }}
                                />
                              </div>
                            )}

                            <div className="p-3 d-flex flex-column flex-grow-1">
                              <div className="mb-2">
                                <h5 className="fw-bold text-dark mb-1 fs-6">
                                  {decodeHTMLEntities(
                                    item.titulo || item.empresa,
                                  )}
                                </h5>

                                {item.titulo &&
                                  item.titulo !== item.empresa && (
                                    <span className="text-muted extra-small d-block mb-2">
                                      {decodeHTMLEntities(item.empresa)}
                                    </span>
                                  )}

                                {descuentoLimpio && (
                                  <div className="mb-2">
                                    {descuentoLimpio.length <= 25 ? (
                                      <span
                                        className="badge bg-danger extra-small px-3 py-1.5 rounded-pill fw-bold"
                                        style={{ backgroundColor: "#CC0000" }}
                                      >
                                        {descuentoLimpio}
                                      </span>
                                    ) : (
                                      <div className="p-2 rounded-3 bg-danger-subtle text-danger border border-danger-subtle extra-small">
                                        <strong
                                          className="d-block mb-0.5 text-uppercase"
                                          style={{ fontSize: "0.7rem" }}
                                        >
                                          <i className="bi bi-tag-fill me-1"></i>{" "}
                                          Beneficio:
                                        </strong>
                                        <span className="text-dark fw-medium lh-sm d-block">
                                          {descuentoLimpio}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {descLimpia && (
                                  <p
                                    className="text-secondary extra-small mb-0 mt-2"
                                    style={{
                                      display: "-webkit-box",
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden",
                                      lineHeight: "1.4",
                                    }}
                                  >
                                    {descLimpia}
                                  </p>
                                )}
                              </div>

                              <div className="pt-2 border-top mt-auto text-end">
                                <span className="text-danger extra-small fw-semibold">
                                  Ver detalle{" "}
                                  <i className="bi bi-arrow-right ms-1"></i>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <ConvenioDetalleModal
        convenio={convenioSeleccionado}
        categoriaNombre={getCategoriaNombre(convenioSeleccionado)}
        onClose={() => setConvenioSeleccionado(null)}
      />

      <footer className="text-center py-4 text-muted border-top bg-white container-fluid">
        <div className="px-3">
          <p className="mb-0 extra-small">
            &copy; 2026 Canon Group. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
