import React, { useState, useEffect } from "react";
import { galeriaApi } from "../../services/api/galeria.api";
import { resolveUploadUrl } from "../../utils/media";
import PortalHeader from "../../components/layout/PortalHeader.jsx";
import GaleriaLightboxModal from "./GaleriaLightboxModal.jsx";

const CATEGORIAS_GALERIA = [
  { id: "todos", label: "Todos los eventos" },
  { id: "integracion", label: "Integración" },
  { id: "cumpleanos", label: "Cumpleaños" },
  { id: "capacitacion", label: "Capacitaciones" },
  { id: "corporativo", label: "Eventos Corporativos" },
];

function obtenerEnlaceExterno(item) {
  if (!item) return null;
  const rawUrl =
    item.enlace_url ||
    item.url_externa ||
    item.enlace ||
    item.link ||
    item.url_fotos ||
    item.link_fotos ||
    item.url_album;

  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
}

function obtenerFotosAlbum(item) {
  if (!item) return [];
  let raw = item.fotos;

  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = [raw];
    }
  }

  if (!Array.isArray(raw) || raw.length === 0) {
    const portada = item.imagen_portada || item.imagen_url || item.url;
    return portada ? [{ url: portada, es_portada: true }] : [];
  }

  return raw.map((f, idx) =>
    typeof f === "string"
      ? { url: f, es_portada: idx === 0 }
      : {
          url: f.url || f.imagen_url || f.src || "",
          es_portada: !!f.es_portada,
        },
  );
}

export default function PortalGaleria({
  galeria: galeriaProp,
  onVolver,
  usuario,
  onSwitchView,
  onLogout,
}) {
  const [filter, setFilter] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [albumSeleccionado, setAlbumSeleccionado] = useState(null);
  const [indiceInicial, setIndiceInicial] = useState(0);
  const [galeriaData, setGaleriaData] = useState(galeriaProp || []);
  const [cargando, setCargando] = useState(!galeriaProp);

  useEffect(() => {
    if (Array.isArray(galeriaProp)) {
      setGaleriaData(galeriaProp);
      setCargando(false);
    }
  }, [galeriaProp]);

  useEffect(() => {
    if (galeriaProp) return;
    let activo = true;
    (async () => {
      const res = await galeriaApi.getGaleriaPublica();
      if (!activo) return;
      if (Array.isArray(res)) setGaleriaData(res);
      setCargando(false);
    })();
    return () => {
      activo = false;
    };
  }, [galeriaProp]);

  const handleAbrirAlbum = (item) => {
    const fotos = obtenerFotosAlbum(item);
    const indexPortada = fotos.findIndex((f) => f.es_portada);
    setIndiceInicial(indexPortada !== -1 ? indexPortada : 0);
    setAlbumSeleccionado(item);
  };

  const fotosFiltradas = galeriaData.filter((item) => {
    const coincideCategoria = filter === "todos" || item.categoria === filter;
    const term = searchTerm.toLowerCase();
    const coincideBusqueda =
      (item.titulo || "").toLowerCase().includes(term) ||
      (item.descripcion || "").toLowerCase().includes(term) ||
      (item.fecha || "").toLowerCase().includes(term);

    return coincideCategoria && coincideBusqueda;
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
                  Galería de Eventos
                </li>
              </ol>
            </nav>

            <h2 className="fw-bold text-dark mb-1">
              Galería Fotográfica Corporativa
            </h2>
            <p className="text-muted small mb-0">
              Revive los mejores momentos de nuestras integraciones,
              voluntariados y eventos de la comunidad Canon.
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
              <i className="bi bi-camera-fill me-1"></i> Momentos CMEX 2026
            </span>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
            <div className="d-flex flex-wrap gap-2">
              {CATEGORIAS_GALERIA.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`btn btn-sm rounded-pill extra-small px-3 ${
                    filter === cat.id
                      ? "btn-outline-danger active fw-bold"
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => setFilter(cat.id)}
                >
                  {cat.label}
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
                  placeholder="Buscar evento o año..."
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
          ) : fotosFiltradas.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-camera fs-2 d-block mb-2"></i>
              No se encontraron fotografías para los criterios seleccionados.
            </div>
          ) : (
            <div className="row g-4">
              {fotosFiltradas.map((item) => {
                const fotos = obtenerFotosAlbum(item);
                const portadaObj = fotos.find((f) => f.es_portada) || fotos[0];
                const urlPortada = portadaObj
                  ? resolveUploadUrl(portadaObj.url)
                  : "";
                const urlEnlaceCard = obtenerEnlaceExterno(item);

                return (
                  <div className="col-md-6 col-lg-3" key={item.id}>
                    <div
                      className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden bg-white hover-elevate d-flex flex-column"
                      style={{ cursor: "pointer" }}
                      onClick={() => handleAbrirAlbum(item)}
                    >
                      <div
                        className="position-relative overflow-hidden bg-light"
                        style={{ height: "180px" }}
                      >
                        <img
                          src={urlPortada}
                          alt={item.titulo}
                          className="w-100 h-100"
                          style={{ objectFit: "cover" }}
                        />
                        <span className="badge bg-danger position-absolute top-0 end-0 m-2 extra-small rounded-pill">
                          {item.categoria_etiqueta || item.categoria}
                        </span>
                      </div>

                      <div className="card-body p-3 d-flex flex-column flex-grow-1">
                        <h6 className="fw-bold text-dark mb-1 fs-6 text-truncate">
                          {item.titulo}
                        </h6>
                        <small className="text-muted extra-small mb-2 d-block">
                          <i className="bi bi-calendar3 me-1"></i>
                          {item.fecha}
                        </small>
                        <p className="text-muted extra-small mb-2 flex-grow-1 line-clamp-2">
                          {item.descripcion}
                        </p>

                        {urlEnlaceCard && (
                          <div className="pt-2 border-top mt-auto">
                            <a
                              href={urlEnlaceCard}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-xs btn-outline-danger rounded-pill px-3 py-1 extra-small fw-semibold d-inline-flex align-items-center gap-1 w-100 justify-content-center text-decoration-none"
                              onClick={(e) => e.stopPropagation()}
                              title="Ver fotos adicionales en enlace externo"
                            >
                              <i className="bi bi-box-arrow-up-right"></i> Ver
                              más fotos
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <GaleriaLightboxModal
        album={albumSeleccionado}
        fotos={obtenerFotosAlbum(albumSeleccionado)}
        indiceInicial={indiceInicial}
        enlaceExterno={obtenerEnlaceExterno(albumSeleccionado)}
        onClose={() => setAlbumSeleccionado(null)}
      />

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
