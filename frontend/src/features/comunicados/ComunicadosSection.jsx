import React, { useState } from "react";
import { comunicadosApi } from "../../services/api/comunicados.api";
import { decodeHTMLEntities } from "../../utils/formatters";
import ToastNotification from "../../components/ui/ToastNotification.jsx";
import ComunicadoFormModal from "./ComunicadoFormModal.jsx";

export default function ComunicadosSection({ comunicados = [], onReload }) {
  const [showModal, setShowModal] = useState(false);
  const [comunicadoEditando, setComunicadoEditando] = useState(null);

  const [paginaActual, setPaginaActual] = useState(1);
  const [elementosPorPagina, setElementosPorPagina] = useState(10);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const totalComunicados = comunicados.length;
  const totalPaginas = Math.ceil(totalComunicados / elementosPorPagina) || 1;
  const indiceUltimo = paginaActual * elementosPorPagina;
  const indicePrimer = indiceUltimo - elementosPorPagina;
  const comunicadosPaginados = comunicados.slice(indicePrimer, indiceUltimo);

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const abrirCrear = () => {
    setComunicadoEditando(null);
    setShowModal(true);
  };

  const abrirEditar = (item) => {
    setComunicadoEditando(item);
    setShowModal(true);
  };

  const handleGuardadoExitoso = (mensaje) => {
    setShowModal(false);
    setComunicadoEditando(null);
    onReload?.();
    mostrarAlerta(mensaje, "success");
  };

  const handleCambiarEstado = async (id, nuevoEstado) => {
    const targetId = typeof id === "object" && id !== null ? id.id : id;
    const ok = await comunicadosApi.cambiarEstadoComunicado(
      targetId,
      nuevoEstado,
    );
    if (ok) {
      onReload?.();
      mostrarAlerta("Estado del comunicado actualizado con éxito.");
    } else {
      mostrarAlerta("Error al actualizar el estado del comunicado.", "error");
    }
  };

  const handleEliminar = async (id) => {
    if (
      !window.confirm(
        "¿Estás seguro de que deseas eliminar este comunicado de forma permanente?",
      )
    ) {
      return;
    }
    const ok = await comunicadosApi.eliminarComunicado(id);
    if (ok) {
      onReload?.();
      mostrarAlerta("Comunicado eliminado correctamente.");
    } else {
      mostrarAlerta("No se pudo eliminar el comunicado.", "error");
    }
  };

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-0">Gestión de Comunicados y Avisos</h5>
            <p className="text-muted extra-small mb-0">
              Monitorea publicaciones activas, programadas y archivadas.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm rounded-pill px-3 fw-semibold shadow-sm"
            onClick={abrirCrear}
          >
            <i className="bi bi-plus-circle me-1"></i> Crear Comunicado
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle extra-small mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: "5%" }}>ID</th>
                <th style={{ width: "28%" }}>Título</th>
                <th style={{ width: "12%" }}>Categoría</th>
                <th style={{ width: "15%" }}>Fecha Publicación</th>
                <th style={{ width: "10%" }}>Estado</th>
                <th style={{ width: "8%" }} className="text-center">
                  Reacciones
                </th>
                <th style={{ width: "8%" }} className="text-center">
                  Confirmaciones
                </th>
                <th style={{ width: "14%" }} className="text-end">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {totalComunicados === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-3">
                    No hay comunicados registrados.
                  </td>
                </tr>
              ) : (
                comunicadosPaginados.map((item) => {
                  const fechaObj = item.fecha_publicacion
                    ? new Date(item.fecha_publicacion)
                    : null;
                  const fechaFormateada = fechaObj
                    ? fechaObj.toLocaleString("es-ES", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "Inmediata";

                  const esProgramado =
                    item.estado === "programado" ||
                    (fechaObj && fechaObj > new Date());

                  let badgeEstado = (
                    <span className="badge bg-success">Activo</span>
                  );
                  if (item.estado === "archivado") {
                    badgeEstado = (
                      <span className="badge bg-secondary">Archivado</span>
                    );
                  } else if (esProgramado) {
                    badgeEstado = (
                      <span className="badge bg-warning text-dark">
                        <i className="bi bi-clock me-1"></i>Programado
                      </span>
                    );
                  }

                  return (
                    <tr key={item.id}>
                      <td className="fw-bold text-muted">{item.id}</td>
                      <td className="fw-semibold text-dark">
                        {decodeHTMLEntities(item.titulo)}
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {item.categoria}
                        </span>
                      </td>
                      <td>{fechaFormateada}</td>
                      <td>{badgeEstado}</td>
                      <td className="text-center">
                        <i className="bi bi-heart-fill text-danger me-1"></i>
                        {item.likes || 0}
                      </td>
                      <td className="text-center">
                        <i className="bi bi-check-circle-fill text-success me-1"></i>
                        {item.confirmaciones || 0}
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-xs btn-outline-primary px-2"
                            title="Editar"
                            onClick={() => abrirEditar(item)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>

                          {esProgramado && (
                            <button
                              type="button"
                              className="btn btn-xs btn-outline-success px-2"
                              title="Publicar Ahora"
                              onClick={() =>
                                handleCambiarEstado(item.id, "activo")
                              }
                            >
                              <i className="bi bi-play-fill"></i>
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn btn-xs btn-outline-secondary px-2"
                            title="Archivar"
                            onClick={() =>
                              handleCambiarEstado(item.id, "archivado")
                            }
                          >
                            <i className="bi bi-archive"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-xs btn-outline-danger px-2"
                            title="Eliminar"
                            onClick={() => handleEliminar(item.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalComunicados > 0 && (
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 pt-3 mt-3 border-top">
            <div className="d-flex align-items-center gap-2">
              <span className="text-muted extra-small fw-semibold">
                Mostrar:
              </span>
              <select
                className="form-select form-select-sm rounded-3 extra-small fw-bold border-secondary-subtle"
                style={{ width: "75px", cursor: "pointer" }}
                value={elementosPorPagina}
                onChange={(e) => {
                  setElementosPorPagina(Number(e.target.value));
                  setPaginaActual(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span className="text-muted extra-small ms-1">
                Mostrando <strong>{indicePrimer + 1}</strong> -{" "}
                <strong>{Math.min(indiceUltimo, totalComunicados)}</strong> de{" "}
                <strong>{totalComunicados}</strong> comunicados
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-pill px-3 extra-small fw-semibold"
                onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                disabled={paginaActual === 1}
              >
                <i className="bi bi-chevron-left me-1"></i> Anterior
              </button>

              <span className="extra-small fw-bold text-dark px-2">
                Pág. {paginaActual} de {totalPaginas}
              </span>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-pill px-3 extra-small fw-semibold"
                onClick={() =>
                  setPaginaActual((p) => Math.min(totalPaginas, p + 1))
                }
                disabled={paginaActual === totalPaginas}
              >
                Siguiente <i className="bi bi-chevron-right ms-1"></i>
              </button>
            </div>
          </div>
        )}
      </div>

      <ComunicadoFormModal
        show={showModal}
        comunicado={comunicadoEditando}
        onClose={() => setShowModal(false)}
        onSuccess={handleGuardadoExitoso}
        onNotify={mostrarAlerta}
      />

      <ToastNotification
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}
