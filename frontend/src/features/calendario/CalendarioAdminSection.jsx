import React, { useState, useEffect, useRef } from "react";
import { calendarioApi } from "../../services/api/calendario.api";
import { resolveUploadUrl } from "../../utils/media";
import ToastNotification from "../../components/ui/ToastNotification.jsx";

const MESES_OPCIONES = [
  { num: "01", label: "Enero" },
  { num: "02", label: "Febrero" },
  { num: "03", label: "Marzo" },
  { num: "04", label: "Abril" },
  { num: "05", label: "Mayo" },
  { num: "06", label: "Junio" },
  { num: "07", label: "Julio" },
  { num: "08", label: "Agosto" },
  { num: "09", label: "Septiembre" },
  { num: "10", label: "Octubre" },
  { num: "11", label: "Noviembre" },
  { num: "12", label: "Diciembre" },
];

function formatearHorario(hIni, hFin) {
  if (!hIni) return "Todo el día";
  const inicioStr = String(hIni).substring(0, 5);
  if (!hFin) return `${inicioStr} hrs`;
  const finStr = String(hFin).substring(0, 5);
  return `${inicioStr} - ${finStr} hrs`;
}

function formatearRangoFechas(fIni, fFin) {
  if (!fIni) return "-";
  if (!fFin || fFin === fIni) return fIni;
  return `${fIni} al ${fFin}`;
}

export default function CalendarioAdminSection({
  eventos: eventosProp,
  onReload,
}) {
  const eventos = eventosProp || [];
  const anioActual = new Date().getFullYear();

  const [showForm, setShowForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const [filtroMes, setFiltroMes] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");

  const [titulo, setTitulo] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFin, setHoraFin] = useState("");
  const [tipo, setTipo] = useState("canon");
  const [descripcion, setDescripcion] = useState("");
  const [enlaceUrl, setEnlaceUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // Gestión de Orienta PAE (Imagen y PDF)
  const [archivoPae, setArchivoPae] = useState(null);
  const [archivoImagenPae, setArchivoImagenPae] = useState(null);
  const [urlPaeActual, setUrlPaeActual] = useState("");
  const [imagenPaeActual, setImagenPaeActual] = useState("");
  const [loadingPae, setLoadingPae] = useState(false);

  const inputImgPaeRef = useRef(null);
  const inputPdfPaeRef = useRef(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    let activo = true;
    (async () => {
      const res = await calendarioApi.getPaeConfig();
      if (!activo || !res) return;
      if (res.url) setUrlPaeActual(resolveUploadUrl(res.url));
      if (res.imagen_url) {
        setImagenPaeActual(
          resolveUploadUrl(res.imagen_url, { cacheBust: true }),
        );
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const handleUploadPae = async (e) => {
    e.preventDefault();
    if (!archivoPae && !archivoImagenPae) {
      mostrarAlerta("Selecciona al menos un archivo (PDF o Imagen).", "error");
      return;
    }

    setLoadingPae(true);
    try {
      if (archivoImagenPae) {
        const resImg =
          await calendarioApi.subirImagenCalendarioPae(archivoImagenPae);
        if (resImg?.url) {
          setImagenPaeActual(resolveUploadUrl(resImg.url, { cacheBust: true }));
        }
      }
      if (archivoPae) {
        const resPdf = await calendarioApi.subirCalendarioPae(archivoPae);
        if (resPdf?.url) {
          setUrlPaeActual(resolveUploadUrl(resPdf.url));
        }
      }

      setArchivoPae(null);
      setArchivoImagenPae(null);
      if (inputImgPaeRef.current) inputImgPaeRef.current.value = "";
      if (inputPdfPaeRef.current) inputPdfPaeRef.current.value = "";
      mostrarAlerta("Calendario Orienta PAE actualizado correctamente.");
    } catch (err) {
      mostrarAlerta(err.message || "Error al subir los archivos.", "error");
    } finally {
      setLoadingPae(false);
    }
  };

  const limpiarFormulario = () => {
    setTitulo("");
    setFechaInicio("");
    setFechaFin("");
    setHoraInicio("");
    setHoraFin("");
    setDescripcion("");
    setEnlaceUrl("");
    setTipo("canon");
    setEditandoId(null);
    setShowForm(false);
  };

  const iniciarEdicion = (ev) => {
    setEditandoId(ev.id || ev._id);
    setTitulo(ev.titulo || "");
    setFechaInicio(ev.fecha_inicio || ev.fecha || "");
    setFechaFin(ev.fecha_fin || "");
    setHoraInicio(ev.hora_inicio ? String(ev.hora_inicio).substring(0, 5) : "");
    setHoraFin(ev.hora_fin ? String(ev.hora_fin).substring(0, 5) : "");
    setTipo(ev.tipo || "canon");
    setDescripcion(ev.descripcion || "");
    setEnlaceUrl(ev.enlace_url || ev.url || "");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const datosEvento = {
      titulo: titulo.trim(),
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin || null,
      hora_inicio: horaInicio || null,
      hora_fin: horaFin || null,
      tipo,
      descripcion: descripcion.trim(),
      enlace_url: enlaceUrl.trim() || null,
    };

    const res = await calendarioApi.guardarEventoCalendario(
      datosEvento,
      editandoId,
    );

    if (res) {
      mostrarAlerta(
        editandoId
          ? "Evento actualizado correctamente."
          : "Evento registrado correctamente.",
      );
      limpiarFormulario();
      onReload?.();
    } else {
      mostrarAlerta("Error al guardar el evento.", "error");
    }
    setLoading(false);
  };

  const eliminarEvento = async (id) => {
    if (!window.confirm("¿Eliminar este evento del calendario?")) return;
    const ok = await calendarioApi.eliminarEventoCalendario(id);
    if (ok) {
      mostrarAlerta("Evento eliminado.");
      onReload?.();
    } else {
      mostrarAlerta("Error al eliminar.", "error");
    }
  };

  const eventosFiltrados = eventos.filter((e) => {
    const fechaStr = e.fecha_inicio || e.fecha || "";
    const coincideMes = filtroMes
      ? fechaStr.startsWith(`${anioActual}-${filtroMes}`)
      : true;
    const coincideTipo = filtroTipo ? e.tipo === filtroTipo : true;
    return coincideMes && coincideTipo;
  });

  return (
    <div className="card border-0 bg-transparent p-0">
      {/* GESTIÓN DE IMAGEN Y PDF ORIENTA PAE */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4 mb-4 border-start border-4 border-danger">
        <div className="d-flex flex-column gap-3">
          <div>
            <h6 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              <i className="bi bi-file-earmark-pdf-fill text-danger fs-5"></i>
              Gestión Calendario Mensual Orienta PAE
            </h6>
            <p className="text-muted extra-small mb-0">
              Sube la <strong>Imagen de Vista Previa</strong> para el portal y
              el <strong>Archivo PDF</strong> que se abrirá al hacer clic.
            </p>
          </div>

          <form onSubmit={handleUploadPae} className="row g-3 align-items-end">
            <div className="col-md-5">
              <label className="form-label extra-small fw-bold text-muted">
                Imagen de Vista Previa
              </label>
              <input
                ref={inputImgPaeRef}
                type="file"
                accept="image/*"
                className="form-control form-control-sm rounded-3"
                onChange={(e) => setArchivoImagenPae(e.target.files[0] || null)}
              />
            </div>

            <div className="col-md-5">
              <label className="form-label extra-small fw-bold text-muted">
                Documento Calendario (PDF)
              </label>
              <input
                ref={inputPdfPaeRef}
                type="file"
                accept=".pdf"
                className="form-control form-control-sm rounded-3"
                onChange={(e) => setArchivoPae(e.target.files[0] || null)}
              />
            </div>

            <div className="col-md-2 d-grid">
              <button
                type="submit"
                className="btn btn-sm btn-danger rounded-pill shadow-sm"
                disabled={loadingPae || (!archivoPae && !archivoImagenPae)}
              >
                <i className="bi bi-upload me-1"></i>
                {loadingPae ? "Guardando..." : "Actualizar"}
              </button>
            </div>
          </form>

          {(urlPaeActual || imagenPaeActual) && (
            <div className="d-flex gap-3 align-items-center pt-2 border-top extra-small">
              {imagenPaeActual && (
                <a
                  href={imagenPaeActual}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-danger fw-semibold"
                >
                  <i className="bi bi-image me-1"></i> Ver imagen actual
                </a>
              )}
              {urlPaeActual && (
                <a
                  href={urlPaeActual}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-danger fw-semibold"
                >
                  <i className="bi bi-file-pdf me-1"></i> Ver PDF actual
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <hr className="my-4 text-muted opacity-25" />

      {/* Cabecera unificada de Eventos */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-1">Gestión de Calendario</h5>
          <p className="text-muted extra-small mb-0">
            MONITOREA Y ADMINISTRA LOS DÍAS FESTIVOS, CURSOS Y EVENTOS
            OFICIALES.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <select
            className="form-select form-select-sm rounded-pill px-3"
            style={{ width: "150px" }}
            value={filtroMes}
            onChange={(e) => setFiltroMes(e.target.value)}
          >
            <option value="">Todos los meses</option>
            {MESES_OPCIONES.map((m) => (
              <option key={m.num} value={m.num}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm rounded-pill px-3"
            style={{ width: "130px" }}
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="">Todos los tipos</option>
            <option value="oficial">Oficial</option>
            <option value="canon">Canon</option>
          </select>

          <button
            type="button"
            className="btn btn-sm btn-danger rounded-pill px-3 shadow-sm d-flex align-items-center gap-1"
            onClick={() => (showForm ? limpiarFormulario() : setShowForm(true))}
          >
            <i
              className={`bi ${showForm ? "bi-x-circle" : "bi-calendar-plus"} me-1`}
            ></i>
            {showForm ? "Cancelar" : "Nuevo Evento"}
          </button>
        </div>
      </div>

      {/* Formulario de Creación / Edición */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white rounded-4 shadow-sm mb-4 border"
        >
          <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
            <span className="fw-bold extra-small text-danger text-uppercase">
              {editandoId
                ? "Editando Evento Existente"
                : "Registrar Nuevo Evento"}
            </span>
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label extra-small fw-bold text-muted">
                Título del Evento
              </label>
              <input
                type="text"
                className="form-control form-control-sm rounded-3 shadow-none"
                placeholder="Ej. Taller de Liderazgo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                required
              />
            </div>

            <div className="col-md-2">
              <label className="form-label extra-small fw-bold text-muted">
                Fecha Inicio
              </label>
              <input
                type="date"
                className="form-control form-control-sm rounded-3 shadow-none"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                required
              />
            </div>

            <div className="col-md-2">
              <label className="form-label extra-small fw-bold text-muted">
                Fecha Fin (Opcional)
              </label>
              <input
                type="date"
                className="form-control form-control-sm rounded-3 shadow-none"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label extra-small fw-bold text-muted">
                Hora Inicio (Opcional)
              </label>
              <input
                type="time"
                className="form-control form-control-sm rounded-3 shadow-none"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label extra-small fw-bold text-muted">
                Hora Fin (Opcional)
              </label>
              <input
                type="time"
                className="form-control form-control-sm rounded-3 shadow-none"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label extra-small fw-bold text-muted">
                Tipo
              </label>
              <select
                className="form-select form-select-sm rounded-3 shadow-none"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option value="canon">Canon</option>
                <option value="oficial">Oficial / Ley</option>
              </select>
            </div>

            <div className="col-md-9">
              <label className="form-label extra-small fw-bold text-muted">
                Enlace URL del Evento (Opcional)
              </label>
              <input
                type="url"
                className="form-control form-control-sm rounded-3 shadow-none"
                placeholder="https://teams.microsoft.com/... o https://..."
                value={enlaceUrl}
                onChange={(e) => setEnlaceUrl(e.target.value)}
              />
            </div>

            <div className="col-12">
              <label className="form-label extra-small fw-bold text-muted">
                Descripción
              </label>
              <textarea
                className="form-control form-control-sm rounded-3 shadow-none"
                rows="3"
                placeholder="Detalles del evento, temario, sala o especificaciones..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              ></textarea>
            </div>

            <div className="col-12 mt-3 d-flex justify-content-end gap-2">
              {editandoId && (
                <button
                  type="button"
                  className="btn btn-light btn-sm rounded-pill px-4 border text-muted"
                  onClick={limpiarFormulario}
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                className="btn btn-danger btn-sm rounded-pill px-4 shadow-sm"
                disabled={loading}
              >
                {loading
                  ? "Guardando..."
                  : editandoId
                    ? "Actualizar Cambios"
                    : "Guardar Evento"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tabla de Eventos */}
      <div
        className="table-responsive bg-white rounded-4 border shadow-sm px-3"
        style={{ maxHeight: "380px", overflowY: "auto" }}
      >
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light sticky-top bg-white small text-muted">
            <tr>
              <th className="py-3">FECHA</th>
              <th className="py-3">HORARIO</th>
              <th className="py-3">TIPO</th>
              <th className="py-3">EVENTO</th>
              <th className="py-3">DESCRIPCIÓN</th>
              <th className="py-3 text-end">ACCIONES</th>
            </tr>
          </thead>
          <tbody className="extra-small">
            {eventosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-muted small">
                  No se encontraron eventos registrados con estos filtros.
                </td>
              </tr>
            ) : (
              eventosFiltrados.map((ev) => {
                const idUnico = ev.id || ev._id;
                const enlace = ev.enlace_url || ev.url;
                return (
                  <tr key={idUnico}>
                    <td className="fw-semibold text-dark">
                      {formatearRangoFechas(
                        ev.fecha_inicio || ev.fecha,
                        ev.fecha_fin,
                      )}
                    </td>
                    <td className="text-muted fw-semibold">
                      <i className="bi bi-clock me-1 text-danger"></i>
                      {formatearHorario(ev.hora_inicio, ev.hora_fin)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          ev.tipo === "oficial" ? "bg-secondary" : "bg-danger"
                        }`}
                      >
                        {(ev.tipo || "canon").toUpperCase()}
                      </span>
                    </td>
                    <td className="text-uppercase fw-bold text-dark">
                      {ev.titulo}
                    </td>
                    <td className="text-muted" style={{ maxWidth: "300px" }}>
                      <div className="text-truncate">
                        {ev.descripcion || "-"}
                      </div>
                      {enlace && (
                        <a
                          href={
                            enlace.startsWith("http")
                              ? enlace
                              : `https://${enlace}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-danger fw-semibold d-inline-flex align-items-center gap-1 extra-small text-decoration-none mt-1"
                        >
                          <i className="bi bi-link-45deg"></i> Ver Enlace
                        </a>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm px-2 py-1"
                          onClick={() => iniciarEdicion(ev)}
                          title="Editar evento"
                        >
                          <i className="bi bi-pencil fs-6"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm px-2 py-1"
                          onClick={() => eliminarEvento(idUnico)}
                          title="Eliminar evento"
                        >
                          <i className="bi bi-trash fs-6"></i>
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

      <ToastNotification
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}
