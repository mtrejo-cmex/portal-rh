import React, { useState } from "react";
import { conveniosApi } from "../../services/api/convenios.api";
import { decodeHTMLEntities } from "../../utils/formatters";
import { resolveUploadUrl } from "../../utils/media";
import ToastNotification from "../../components/ui/ToastNotification.jsx";
import ConvenioFormModal from "./ConvenioFormModal.jsx";

function CeldaBeneficio({ descuento, descripcion, onVerDetalles }) {
  const descripcionLimpia = descripcion
    ? decodeHTMLEntities(descripcion.replace(/<[^>]*>/g, ""))
        .replace(/&nbsp;/g, " ")
        .trim()
    : "";

  const descuentoLimpio = descuento
    ? decodeHTMLEntities(descuento)
        .replace(/&nbsp;/g, " ")
        .trim()
    : "";

  const textoCompleto = `${descuentoLimpio ? `${descuentoLimpio} - ` : ""}${descripcionLimpia}`;
  const LIMITE = 120;
  const esLargo = textoCompleto.length > LIMITE;
  const textoCorto = esLargo
    ? `${textoCompleto.substring(0, LIMITE)}...`
    : textoCompleto;

  return (
    <div>
      {descuentoLimpio && (
        <strong
          className="text-danger me-1 d-block"
          style={{ color: "#CC0000" }}
        >
          {descuentoLimpio}
        </strong>
      )}
      <span className="text-secondary extra-small lh-sm d-block">
        {descripcionLimpia
          ? descuentoLimpio && esLargo
            ? `${descripcionLimpia.substring(0, LIMITE)}...`
            : textoCorto
          : "Sin descripción"}
      </span>
      {esLargo && (
        <button
          type="button"
          className="btn btn-link p-0 extra-small text-danger fw-bold text-decoration-none mt-1"
          onClick={onVerDetalles}
        >
          <i className="bi bi-eye me-1"></i>Ver detalles completos
        </button>
      )}
    </div>
  );
}

export default function ConveniosSection({
  convenios = [],
  categorias = [],
  onReload,
}) {
  const [showModal, setShowModal] = useState(false);
  const [convenioEditando, setConvenioEditando] = useState(null);
  const [detalleConvenioModal, setDetalleConvenioModal] = useState(null);

  const [paginaActual, setPaginaActual] = useState(1);
  const [elementosPorPagina, setElementosPorPagina] = useState(10);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const totalConvenios = convenios.length;
  const totalPaginas = Math.ceil(totalConvenios / elementosPorPagina) || 1;
  const indiceUltimo = paginaActual * elementosPorPagina;
  const indicePrimer = indiceUltimo - elementosPorPagina;
  const conveniosPaginados = convenios.slice(indicePrimer, indiceUltimo);

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const abrirNuevo = () => {
    setConvenioEditando(null);
    setShowModal(true);
  };

  const abrirEditar = (item) => {
    setConvenioEditando(item);
    setShowModal(true);
  };

  const handleGuardadoExitoso = (mensaje) => {
    setShowModal(false);
    setConvenioEditando(null);
    onReload?.();
    mostrarAlerta(mensaje, "success");
  };

  const handleArchivar = async (id) => {
    if (!window.confirm("¿Deseas archivar este convenio?")) return;
    const ok = await conveniosApi.eliminarConvenio(id);
    if (ok) {
      onReload?.();
      mostrarAlerta("Convenio archivado correctamente.", "success");
    } else {
      mostrarAlerta("Error al archivar el convenio.", "danger");
    }
  };

  const handleReactivar = async (id) => {
    if (!window.confirm("¿Deseas reactivar este convenio?")) return;
    const ok = await conveniosApi.reactivarConvenio(id);
    if (ok) {
      onReload?.();
      mostrarAlerta("Convenio reactivado correctamente.", "success");
    } else {
      mostrarAlerta("Error al reactivar el convenio.", "danger");
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <div>
          <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
            <span
              className="d-inline-block rounded-square bg-danger"
              style={{ width: "4px", height: "20px" }}
            ></span>
            Gestión de Convenios Corporativos
          </h5>
          <p className="text-muted extra-small mb-0 ms-2">
            Administra los beneficios corporativos y contactos comerciales de
            Canon Group.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-danger btn-sm rounded-pill px-3 fw-bold shadow-sm d-flex align-items-center gap-1"
          style={{ backgroundColor: "#CC0000", borderColor: "#CC0000" }}
          onClick={abrirNuevo}
        >
          <i className="bi bi-plus-circle-fill"></i> Nuevo Convenio
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle extra-small mb-0 border">
          <thead className="table-light text-dark">
            <tr>
              <th style={{ width: "5%" }} className="text-center">
                ID
              </th>
              <th style={{ width: "20%" }}>Empresa / Título</th>
              <th style={{ width: "13%" }}>Categoría</th>
              <th style={{ width: "32%" }}>Descuento / Beneficio</th>
              <th style={{ width: "18%" }}>Contactos</th>
              <th style={{ width: "6%" }} className="text-center">
                Estado
              </th>
              <th style={{ width: "6%" }} className="text-end">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {totalConvenios === 0 ? (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No hay convenios registrados.
                </td>
              </tr>
            ) : (
              conveniosPaginados.map((item) => (
                <tr key={item.id}>
                  <td className="fw-bold text-secondary text-center">
                    {item.id}
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {item.logo_url && (
                        <img
                          src={resolveUploadUrl(item.logo_url)}
                          alt="Logo"
                          className="rounded border bg-light p-1"
                          style={{
                            width: "32px",
                            height: "32px",
                            objectFit: "contain",
                          }}
                        />
                      )}
                      <div>
                        <div className="fw-bold text-dark">
                          {decodeHTMLEntities(item.titulo || item.empresa)}
                        </div>
                        {item.titulo && (
                          <span className="text-muted extra-small d-block">
                            {decodeHTMLEntities(item.empresa)}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border border-secondary-subtle px-2 py-1">
                      {item.categoria_rel?.nombre || "Sin categoría"}
                    </span>
                  </td>
                  <td style={{ maxWidth: "350px" }}>
                    <CeldaBeneficio
                      descuento={item.descuento}
                      descripcion={item.descripcion}
                      onVerDetalles={() => setDetalleConvenioModal(item)}
                    />
                  </td>
                  <td>
                    {item.contactos?.length > 0 ? (
                      <div className="extra-small">
                        {item.contactos.map((c, idx) => (
                          <div
                            key={idx}
                            className="mb-1 text-truncate"
                            style={{ maxWidth: "180px" }}
                          >
                            <i className="bi bi-person-badge-fill text-danger me-1"></i>
                            <strong>{c.nombre}</strong>
                            {c.email && (
                              <span className="text-muted d-block ms-3 extra-small">
                                {c.email}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted fst-italic">
                        Sin contacto
                      </span>
                    )}
                  </td>
                  <td className="text-center">
                    {item.estado === "archivado" ? (
                      <span className="badge bg-secondary rounded-pill">
                        Archivado
                      </span>
                    ) : (
                      <span className="badge bg-success rounded-pill">
                        Activo
                      </span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-xs btn-outline-dark rounded-circle me-1"
                      title="Editar Convenio"
                      onClick={() => abrirEditar(item)}
                    >
                      <i className="bi bi-pencil-fill"></i>
                    </button>

                    {item.estado === "archivado" ? (
                      <button
                        type="button"
                        className="btn btn-xs btn-outline-success rounded-circle"
                        title="Reactivar Convenio"
                        onClick={() => handleReactivar(item.id)}
                      >
                        <i className="bi bi-arrow-counterclockwise"></i>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-xs btn-outline-danger rounded-circle"
                        title="Archivar Convenio"
                        onClick={() => handleArchivar(item.id)}
                      >
                        <i className="bi bi-trash-fill"></i>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalConvenios > 0 && (
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 pt-3 mt-3 border-top">
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted extra-small fw-semibold">Mostrar:</span>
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
              <strong>{Math.min(indiceUltimo, totalConvenios)}</strong> de{" "}
              <strong>{totalConvenios}</strong> convenios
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

      <ConvenioFormModal
        show={showModal}
        convenio={convenioEditando}
        categorias={categorias}
        onClose={() => setShowModal(false)}
        onSuccess={handleGuardadoExitoso}
        onNotify={mostrarAlerta}
      />

      {detalleConvenioModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header bg-white border-bottom px-4 py-3">
                <h6 className="modal-title fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <span
                    className="d-inline-block rounded-square bg-danger"
                    style={{ width: "4px", height: "18px" }}
                  ></span>
                  Detalles del Descuento y Beneficio
                </h6>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setDetalleConvenioModal(null)}
                ></button>
              </div>
              <div className="modal-body p-4 bg-light-subtle">
                {detalleConvenioModal.descuento && (
                  <div className="mb-3 p-2 bg-danger-subtle text-danger rounded-3 border border-danger-subtle fw-bold extra-small">
                    <i className="bi bi-tag-fill me-1"></i> Descuento:{" "}
                    {detalleConvenioModal.descuento}
                  </div>
                )}
                <div
                  className="extra-small text-secondary lh-lg bg-white p-3 rounded-3 border shadow-sm"
                  style={{ maxHeight: "400px", overflowY: "auto" }}
                  dangerouslySetInnerHTML={{
                    __html: detalleConvenioModal.descripcion || "",
                  }}
                />
              </div>
              <div className="modal-footer border-0 pt-0 bg-light-subtle">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm rounded-pill px-4"
                  onClick={() => setDetalleConvenioModal(null)}
                >
                  Cerrar
                </button>
              </div>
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
