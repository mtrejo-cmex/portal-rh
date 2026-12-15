import React, { useState, useEffect, useCallback } from "react";
import { resolveUploadUrl } from "../../utils/media";

export default function GaleriaLightboxModal({
  album,
  fotos = [],
  indiceInicial = 0,
  enlaceExterno = null,
  onClose,
}) {
  const [currentIndex, setCurrentIndex] = useState(indiceInicial);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setCurrentIndex(indiceInicial);
    setIsPaused(false);
  }, [album, indiceInicial]);

  const handlePrev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (fotos.length <= 1) return;
      setCurrentIndex((prev) => (prev === 0 ? fotos.length - 1 : prev - 1));
    },
    [fotos.length],
  );

  const handleNext = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (fotos.length <= 1) return;
      setCurrentIndex((prev) => (prev === fotos.length - 1 ? 0 : prev + 1));
    },
    [fotos.length],
  );

  // Avance automático cada 5 segundos
  useEffect(() => {
    if (!album || isPaused || fotos.length <= 1) return;
    const interval = setInterval(() => handleNext(), 5000);
    return () => clearInterval(interval);
  }, [album, isPaused, fotos.length, handleNext]);

  // Navegación con teclado (Esc, flechas)
  useEffect(() => {
    if (!album) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [album, onClose, handlePrev, handleNext]);

  if (!album) return null;

  const fotoActual = fotos[currentIndex] || fotos[0];

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.85)", zIndex: 1055 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content rounded-4 border-0 shadow bg-dark text-white overflow-hidden">
          <div className="modal-header border-0 pb-0 align-items-center">
            <div>
              <h6 className="modal-title fw-bold text-white mb-0">
                {album.titulo}{" "}
                <span className="text-muted fw-normal fs-7 ms-2">
                  ({currentIndex + 1} de {fotos.length})
                </span>
              </h6>
              <span className="extra-small text-muted">{album.fecha}</span>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>

          <div
            className="modal-body text-center p-3 position-relative d-flex align-items-center justify-content-center"
            style={{ minHeight: "350px" }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {fotos.length > 1 && (
              <button
                type="button"
                className="btn btn-dark bg-opacity-75 text-white position-absolute start-0 ms-3 rounded-circle shadow border-0"
                style={{ width: "40px", height: "40px", zIndex: 10 }}
                onClick={handlePrev}
                title="Foto anterior"
              >
                <i className="bi bi-chevron-left"></i>
              </button>
            )}

            {fotoActual && (
              <img
                src={resolveUploadUrl(fotoActual.url)}
                alt={album.titulo}
                className="img-fluid rounded-3 shadow"
                style={{ maxHeight: "65vh", objectFit: "contain" }}
              />
            )}

            {fotos.length > 1 && (
              <button
                type="button"
                className="btn btn-dark bg-opacity-75 text-white position-absolute end-0 me-3 rounded-circle shadow border-0"
                style={{ width: "40px", height: "40px", zIndex: 10 }}
                onClick={handleNext}
                title="Siguiente foto"
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            )}
          </div>

          <div className="modal-footer border-0 pt-0 justify-content-between align-items-center extra-small text-muted">
            <span className="badge bg-danger rounded-pill">
              {album.categoria_etiqueta || album.categoria}
            </span>
            <p
              className="text-light mb-0 text-truncate px-2"
              style={{ maxWidth: "45%" }}
            >
              {album.descripcion}
            </p>

            <div className="d-flex align-items-center gap-2">
              {enlaceExterno && (
                <a
                  href={enlaceExterno}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-danger rounded-pill px-3 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1 extra-small shadow-sm"
                  onClick={(e) => e.stopPropagation()}
                  title="Abrir álbum completo o fotos adicionales"
                >
                  <i className="bi bi-box-arrow-up-right"></i> Ver más fotos
                </a>
              )}

              <button
                type="button"
                className="btn btn-sm btn-outline-light rounded-pill px-4"
                onClick={onClose}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
