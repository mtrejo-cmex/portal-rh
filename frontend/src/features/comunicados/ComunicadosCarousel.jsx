import React, { useState, useEffect } from "react";
import { comunicadosApi } from "../../services/api/comunicados.api";
import { decodeHTMLEntities } from "../../utils/formatters";
import { resolveUploadUrl } from "../../utils/media";

function limpiarTextoPlano(texto, maxLen = 120) {
  if (!texto) return "";
  let limpio = "";
  if (typeof window !== "undefined") {
    try {
      const doc = new DOMParser().parseFromString(texto, "text/html");
      limpio = doc.body.textContent || doc.body.innerText || "";
    } catch {
      limpio = texto.replace(/<[^>]*>/g, " ");
    }
  } else {
    limpio = texto.replace(/<[^>]*>/g, " ");
  }

  limpio = limpio
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[\u00A0\s]+/g, " ")
    .trim();

  return maxLen && limpio.length > maxLen
    ? `${limpio.substring(0, maxLen).trim()}...`
    : limpio;
}

export default function ComunicadosCarousel({
  comunicados = [],
  searchTerm = "",
  usuario,
  onReload,
  onNotify,
}) {
  const [listaComunicados, setListaComunicados] = useState(comunicados);
  const [carruselIndex, setCarruselIndex] = useState(0);
  const [comunicadoSeleccionado, setComunicadoSeleccionado] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setListaComunicados(comunicados);
  }, [comunicados]);

  const comunicadosFiltrados = listaComunicados.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.titulo.toLowerCase().includes(term) ||
      (item.categoria && item.categoria.toLowerCase().includes(term))
    );
  });

  useEffect(() => {
    setCarruselIndex(0);
  }, [searchTerm]);

  const moverCarrusel = (direccion) => {
    if (comunicadosFiltrados.length === 0) return;
    const maxIndex = comunicadosFiltrados.length - 1;
    setCarruselIndex((prev) => {
      const siguiente = prev + direccion;
      if (siguiente < 0) return maxIndex;
      if (siguiente > maxIndex) return 0;
      return siguiente;
    });
  };

  useEffect(() => {
    if (comunicadosFiltrados.length <= 1 || isPaused) return;
    const interval = setInterval(() => moverCarrusel(1), 10000);
    return () => clearInterval(interval);
  }, [comunicadosFiltrados.length, isPaused, carruselIndex]);

  const handleLike = async (e, id) => {
    e.stopPropagation();
    const idUsuario = usuario?.email || usuario?.user_id || usuario?.usuario_rh;
    if (!idUsuario) {
      onNotify?.("Debes ingresar con tu usuario RH para reaccionar.", "danger");
      return;
    }

    const res = await comunicadosApi.darLike(id, usuario);
    if (res && typeof res.likes === "number") {
      setListaComunicados((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, likes: res.likes } : item,
        ),
      );
      setComunicadoSeleccionado((prev) =>
        prev && prev.id === id ? { ...prev, likes: res.likes } : prev,
      );
      onReload?.();
    }
  };

  const handleConfirmar = async (e, id) => {
    e.stopPropagation();
    const idUsuario = usuario?.email || usuario?.user_id || usuario?.usuario_rh;
    if (!idUsuario) {
      onNotify?.("Debes ingresar con tu usuario RH para confirmar.", "danger");
      return;
    }

    const res = await comunicadosApi.confirmarLectura(id, usuario);
    if (res?.status === "already_confirmed") {
      onNotify?.(
        res.message || "Ya has confirmado la lectura anteriormente.",
        "info",
      );
    } else if (res && typeof res.confirmaciones === "number") {
      onNotify?.(
        "¡Gracias! Se ha registrado tu confirmación de lectura.",
        "success",
      );
      setListaComunicados((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, confirmaciones: res.confirmaciones }
            : item,
        ),
      );
      setComunicadoSeleccionado((prev) =>
        prev && prev.id === id
          ? { ...prev, confirmaciones: res.confirmaciones }
          : prev,
      );
      onReload?.();
    } else {
      onNotify?.("Error al registrar la confirmación.", "danger");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="section-title mt-0 mb-0 fs-5">Comunicados</h2>
        <div className="d-flex gap-1">
          <button
            type="button"
            className="btn btn-outline-secondary btn-xs rounded-circle p-0 d-flex align-items-center justify-content-center"
            style={{ width: "28px", height: "28px" }}
            onClick={() => moverCarrusel(-1)}
          >
            <i className="bi bi-chevron-left"></i>
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-xs rounded-circle p-0 d-flex align-items-center justify-content-center"
            style={{ width: "28px", height: "28px" }}
            onClick={() => moverCarrusel(1)}
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-4 mb-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="d-flex flex-nowrap"
          style={{
            transform: `translateX(-${carruselIndex * 100}%)`,
            transition: "transform 0.4s ease-in-out",
          }}
        >
          {comunicadosFiltrados.length === 0 ? (
            <div className="w-100 p-4 text-center text-muted bg-white rounded-4 border">
              No hay comunicados.
            </div>
          ) : (
            comunicadosFiltrados.map((item) => {
              const textoBase = item.contenido || item.resumen || "";
              const resumenFormateado = limpiarTextoPlano(textoBase, 120);

              return (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-100"
                  style={{ cursor: "pointer" }}
                  onClick={() => setComunicadoSeleccionado(item)}
                >
                  <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white h-100">
                    {item.imagen_url && (
                      <div
                        className="bg-light border-bottom d-flex align-items-center justify-content-center overflow-hidden"
                        style={{ height: "240px" }}
                      >
                        <img
                          src={resolveUploadUrl(item.imagen_url)}
                          alt={item.titulo}
                          className="img-fluid w-100 h-100"
                          style={{ objectFit: "contain", padding: "8px" }}
                        />
                      </div>
                    )}
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <span className="badge bg-danger-subtle text-danger extra-small rounded-pill px-3 py-1">
                          {item.categoria || "Aviso"}
                        </span>
                        <small className="text-muted extra-small">
                          {item.fecha_publicacion
                            ? new Date(
                                item.fecha_publicacion,
                              ).toLocaleDateString("es-ES")
                            : ""}
                        </small>
                      </div>
                      <h5 className="fw-bold text-dark mb-2 fs-6">
                        {decodeHTMLEntities(item.titulo)}
                      </h5>
                      <p className="text-muted small mb-3 lh-sm">
                        {resumenFormateado}
                      </p>

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <button
                          type="button"
                          className="btn btn-xs btn-light text-danger rounded-pill fw-semibold px-3 py-1 d-flex align-items-center gap-1"
                          onClick={(e) => handleLike(e, item.id)}
                        >
                          <i className="bi bi-heart-fill"></i>
                          <span>{item.likes ?? 0}</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-xs btn-outline-success rounded-pill fw-semibold px-3 py-1 d-flex align-items-center gap-1"
                          onClick={(e) => handleConfirmar(e, item.id)}
                        >
                          <i className="bi bi-check2-circle"></i>
                          <span>
                            Enterado{" "}
                            {item.confirmaciones
                              ? `(${item.confirmaciones})`
                              : ""}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL DETALLE COMUNICADO */}
      {comunicadoSeleccionado && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1050 }}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            style={{ maxWidth: "800px", width: "90%" }}
          >
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0 mt-2 mx-2">
                <h5 className="modal-title fw-bold fs-5 text-dark">
                  {decodeHTMLEntities(comunicadoSeleccionado.titulo)}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setComunicadoSeleccionado(null)}
                ></button>
              </div>
              <div className="modal-body mx-2 pb-4 pt-2">
                <div className="mb-3 d-flex align-items-center gap-2">
                  <span className="badge bg-danger rounded-pill extra-small">
                    {comunicadoSeleccionado.categoria}
                  </span>
                  <small className="text-muted extra-small">
                    {comunicadoSeleccionado.fecha_publicacion
                      ? new Date(
                          comunicadoSeleccionado.fecha_publicacion,
                        ).toLocaleDateString("es-ES")
                      : ""}
                  </small>
                </div>

                {comunicadoSeleccionado.imagen_url && (
                  <div className="bg-light border rounded-3 mb-3 text-center overflow-hidden p-2 w-100 position-relative">
                    <a
                      href={resolveUploadUrl(comunicadoSeleccionado.imagen_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Haz clic para abrir la imagen completa"
                      style={{ cursor: "pointer", display: "block" }}
                    >
                      <img
                        src={resolveUploadUrl(
                          comunicadoSeleccionado.imagen_url,
                        )}
                        alt="Banner Comunicado"
                        className="img-fluid rounded-3 w-100 h-auto"
                        style={{ maxHeight: "700px", objectFit: "contain" }}
                      />
                    </a>
                    <div
                      className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-50 text-white py-1 extra-small text-center"
                      style={{ pointerEvents: "none", fontSize: "0.7rem" }}
                    >
                      <i className="bi bi-box-arrow-up-right me-1"></i> Clic en
                      la imagen para abrir en tamaño completo
                    </div>
                  </div>
                )}

                <div className="comunicado-contenido-body text-dark small lh-lg mb-3">
                  <div
                    className="ql-editor p-0"
                    dangerouslySetInnerHTML={{
                      __html: comunicadoSeleccionado.contenido,
                    }}
                  />
                </div>

                {(comunicadoSeleccionado.enlace_url ||
                  comunicadoSeleccionado.documento_url) && (
                  <div className="p-3 bg-light rounded-3 border border-light d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-link-45deg text-danger fs-4"></i>
                      <div>
                        <span className="fw-bold d-block text-dark extra-small">
                          Enlace o Documento Adjunto
                        </span>
                        <small className="text-muted extra-small">
                          Este comunicado incluye información complementaria.
                        </small>
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      {comunicadoSeleccionado.enlace_url && (
                        <a
                          href={
                            comunicadoSeleccionado.enlace_url.startsWith("http")
                              ? comunicadoSeleccionado.enlace_url
                              : `https://${comunicadoSeleccionado.enlace_url}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-danger rounded-pill px-3 extra-small border-0"
                          style={{ backgroundColor: "#CC0000" }}
                        >
                          <i className="bi bi-box-arrow-up-right me-1"></i> Ir
                          al Enlace
                        </a>
                      )}
                      {comunicadoSeleccionado.documento_url && (
                        <a
                          href={resolveUploadUrl(
                            comunicadoSeleccionado.documento_url,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-danger rounded-pill px-3 extra-small"
                        >
                          <i className="bi bi-file-earmark-arrow-down me-1"></i>{" "}
                          Abrir Adjunto
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer border-0 pt-0 pb-3 justify-content-center">
                <button
                  type="button"
                  className="btn btn-light rounded-pill px-4 btn-sm fw-medium"
                  onClick={() => setComunicadoSeleccionado(null)}
                >
                  Cerrar comunicado
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
