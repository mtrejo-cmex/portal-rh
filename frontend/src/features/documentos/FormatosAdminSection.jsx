import React, { useState, useMemo, useRef } from "react";
import { documentosApi } from "../../services/api/documentos.api";
import { getIconoExtension } from "../../utils/documentHelpers";
import { resolveUploadUrl } from "../../utils/media";
import ToastNotification from "../../components/ui/ToastNotification.jsx";

const CATEGORIAS_DISPONIBLES = [
  "Formatos de Solicitud",
  "Gastos Médicos Mayores",
  "Gastos Médicos Menores",
  "Calendario",
  "Políticas y Manuales",
  "Prestaciones y Beneficios",
  "Guías y Procedimientos",
  "Recursos Humanos",
  "Plantillas / Fondos",
  "Beneficios",
  "Capacitación",
  "General",
];

const REGISTROS_POR_PAGINA = 10;

export default function FormatosAdminSection({ formatos = [], onReload }) {
  const listaFormatos = Array.isArray(formatos) ? formatos : [];

  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("Formatos de Solicitud");
  const [descripcion, setDescripcion] = useState("");
  const [archivoUrl, setArchivoUrl] = useState("");
  const [extension, setExtension] = useState("PDF");
  const [guardando, setGuardando] = useState(false);
  const [formatoEditandoId, setFormatoEditandoId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [paginaActual, setPaginaActual] = useState(1);

  const formRef = useRef(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const limpiarFormulario = () => {
    setFormatoEditandoId(null);
    setTitulo("");
    setCategoria("Formatos de Solicitud");
    setDescripcion("");
    setArchivoUrl("");
    setExtension("PDF");
  };

  const handleCargarEdicion = (item) => {
    if (!item) return;
    setFormatoEditandoId(item.id);
    setTitulo(item.titulo || "");
    setCategoria(item.categoria || "Formatos de Solicitud");
    setDescripcion(item.descripcion || "");
    setArchivoUrl(item.archivo_url || "");
    setExtension(item.extension ? item.extension.toUpperCase() : "PDF");

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || !archivoUrl.trim()) {
      mostrarAlerta(
        "Por favor indica un título y la URL del archivo (Google Drive).",
        "warning",
      );
      return;
    }

    const payload = {
      titulo: titulo.trim(),
      categoria,
      descripcion: descripcion.trim() || null,
      archivo_url: archivoUrl.trim(),
      extension: extension.toUpperCase(),
      peso_bytes: null,
      estado: "activo",
    };

    try {
      setGuardando(true);
      if (formatoEditandoId) {
        await documentosApi.actualizarFormato(formatoEditandoId, payload);
        mostrarAlerta("Formato / Documento actualizado con éxito.");
      } else {
        await documentosApi.crearFormato(payload);
        mostrarAlerta("Documento / Formato publicado con éxito.");
      }

      limpiarFormulario();
      onReload?.();
    } catch (err) {
      mostrarAlerta(
        `Error al ${formatoEditandoId ? "actualizar" : "publicar"} formato: ${
          err.message || "Error del servidor"
        }`,
        "error",
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id, tituloFormato) => {
    if (
      !window.confirm(
        `¿Seguro que deseas eliminar el formato "${tituloFormato}"?`,
      )
    ) {
      return;
    }
    try {
      await documentosApi.eliminarFormato(id);
      if (formatoEditandoId === id) limpiarFormulario();
      mostrarAlerta("Formato eliminado correctamente.");
      onReload?.();
    } catch (err) {
      mostrarAlerta(`Error al eliminar formato: ${err.message}`, "error");
    }
  };

  const formatosFiltrados = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return listaFormatos.filter((item) => {
      const matchBusqueda =
        (item.titulo || "").toLowerCase().includes(term) ||
        (item.descripcion && item.descripcion.toLowerCase().includes(term));

      const matchCategoria =
        filtroCategoria === "Todas" || item.categoria === filtroCategoria;

      return matchBusqueda && matchCategoria;
    });
  }, [listaFormatos, searchTerm, filtroCategoria]);

  const totalPaginas =
    Math.ceil(formatosFiltrados.length / REGISTROS_POR_PAGINA) || 1;
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const indiceInicial = (paginaSegura - 1) * REGISTROS_POR_PAGINA;
  const formatosPaginados = formatosFiltrados.slice(
    indiceInicial,
    indiceInicial + REGISTROS_POR_PAGINA,
  );

  return (
    <div className="p-2" ref={formRef}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">
          <i
            className={`bi ${
              formatoEditandoId
                ? "bi-pencil-square text-warning"
                : "bi-google-drive text-success"
            } me-2`}
          ></i>
          {formatoEditandoId
            ? "Editar Formato o Documento Corporativo"
            : "Publicar Nuevo Formato o Documento Corporativo"}
        </h5>
        {formatoEditandoId && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary rounded-pill px-3"
            onClick={limpiarFormulario}
          >
            <i className="bi bi-x-circle me-1"></i> Cancelar Edición
          </button>
        )}
      </div>

      {/* FORMULARIO DE ALTA Y EDICIÓN */}
      <form
        onSubmit={handleSubmit}
        className={`bg-white p-4 rounded-4 shadow-sm mb-4 border-start border-4 ${
          formatoEditandoId ? "border-warning" : "border-danger"
        }`}
      >
        <div className="row g-3">
          <div className="col-md-7">
            <label className="form-label small fw-semibold">
              Título del Formato <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Formato de Solicitud de Vacaciones 2026"
              required
            />
          </div>

          <div className="col-md-5">
            <label className="form-label small fw-semibold">Categoría</label>
            <select
              className="form-select"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              {CATEGORIAS_DISPONIBLES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-12">
            <label className="form-label small fw-semibold">
              Descripción u Observaciones
            </label>
            <textarea
              className="form-control"
              rows="2"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej. Formato obligatorio para solicitar días de vacaciones. Entregar firmado a RH."
            ></textarea>
          </div>

          <div className="col-md-9">
            <label className="form-label small fw-semibold">
              <i className="bi bi-link-45deg text-primary me-1"></i>
              URL del Archivo en Google Drive / Repositorio{" "}
              <span className="text-danger">*</span>
            </label>
            <input
              type="url"
              className="form-control"
              placeholder="https://drive.google.com/file/d/..."
              value={archivoUrl}
              onChange={(e) => setArchivoUrl(e.target.value)}
              required
            />
            <small className="text-muted extra-small d-block mt-1">
              Verifica que el enlace en Google Drive esté configurado con acceso
              público de lectura ("Cualquier persona con el enlace").
            </small>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold">
              Tipo / Formato
            </label>
            <select
              className="form-select"
              value={extension}
              onChange={(e) => setExtension(e.target.value)}
            >
              <option value="PDF">PDF (.pdf)</option>
              <option value="DOCX">Word (.docx)</option>
              <option value="DOC">Word Antiguo (.doc)</option>
              <option value="XLSX">Excel (.xlsx)</option>
              <option value="XLS">Excel Antiguo (.xls)</option>
              <option value="PPTX">PowerPoint (.pptx)</option>
              <option value="JPG">Imagen (.jpg / .png)</option>
              <option value="ZIP">Comprimido (.zip / .rar)</option>
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary rounded-pill px-4"
            onClick={limpiarFormulario}
            disabled={guardando}
          >
            {formatoEditandoId ? "Cancelar" : "Limpiar"}
          </button>

          <button
            type="submit"
            className={`btn ${
              formatoEditandoId ? "btn-warning" : "btn-danger"
            } rounded-pill fw-semibold px-4`}
            disabled={guardando}
          >
            {guardando ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                ></span>
                Guardando...
              </>
            ) : formatoEditandoId ? (
              <>
                <i className="bi bi-check-circle me-2"></i> Actualizar Formato
              </>
            ) : (
              <>
                <i className="bi bi-check-lg me-2"></i> Publicar Formato
              </>
            )}
          </button>
        </div>
      </form>

      {/* TABLA DE FORMATOS REGISTRADOS Y BARRA DE FILTROS */}
      <div className="bg-white p-4 rounded-4 shadow-sm">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 border-bottom pb-3">
          <h6 className="fw-bold mb-0">
            Documentos y Formatos Publicados ({formatosFiltrados.length})
          </h6>

          <div
            className="d-flex flex-column flex-sm-row gap-2"
            style={{ maxWidth: "550px" }}
          >
            <select
              className="form-select form-select-sm rounded-pill"
              value={filtroCategoria}
              onChange={(e) => {
                setFiltroCategoria(e.target.value);
                setPaginaActual(1);
              }}
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIAS_DISPONIBLES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="input-group input-group-sm rounded-pill border overflow-hidden">
              <span className="input-group-text bg-white border-0 text-muted ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-0 ps-1 py-1 extra-small"
                placeholder="Buscar formato..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPaginaActual(1);
                }}
              />
            </div>
          </div>
        </div>

        {formatosPaginados.length === 0 ? (
          <div className="text-center text-muted py-4">
            <i className="bi bi-folder-x fs-1 d-block mb-2 text-secondary"></i>
            No se encontraron formatos coincidentes con los criterios de
            búsqueda.
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "40px" }}>Tipo</th>
                    <th>Título</th>
                    <th>Categoría</th>
                    <th>Enlace</th>
                    <th>Fecha de Registro</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {formatosPaginados.map((item) => {
                    const { icon, color } = getIconoExtension(item.extension);
                    const isEditingThis = formatoEditandoId === item.id;
                    const esCalendario = item.categoria === "Calendario";
                    const esGastosMayores =
                      item.categoria === "Gastos Médicos Mayores";
                    const hrefArchivo = resolveUploadUrl(item.archivo_url);

                    return (
                      <tr
                        key={item.id}
                        className={isEditingThis ? "table-warning" : ""}
                      >
                        <td className="text-center">
                          <i className={`bi ${icon} fs-4 ${color}`}></i>
                        </td>
                        <td>
                          <div className="fw-semibold text-dark">
                            {item.titulo}
                          </div>
                          {item.descripcion && (
                            <small
                              className="text-muted text-truncate d-block"
                              style={{ maxWidth: "350px" }}
                            >
                              {item.descripcion}
                            </small>
                          )}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              esCalendario || esGastosMayores
                                ? "bg-danger-subtle text-danger border border-danger-subtle fw-bold"
                                : "bg-light text-dark border"
                            }`}
                          >
                            {esCalendario && (
                              <i className="bi bi-calendar-event me-1"></i>
                            )}
                            {esGastosMayores && (
                              <i className="bi bi-hospital me-1"></i>
                            )}
                            {item.categoria}
                          </span>
                        </td>
                        <td>
                          <a
                            href={hrefArchivo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-truncate d-inline-block text-danger fw-semibold small"
                            style={{ maxWidth: "200px" }}
                            title={hrefArchivo}
                          >
                            <i className="bi bi-box-arrow-up-right me-1"></i>
                            Ver Enlace
                          </a>
                        </td>
                        <td>
                          <small className="text-muted">
                            {item.creado_el
                              ? new Date(item.creado_el).toLocaleDateString(
                                  "es-MX",
                                )
                              : "-"}
                          </small>
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning border-0 rounded-circle"
                              onClick={() => handleCargarEdicion(item)}
                              title="Editar Formato"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>

                            <a
                              href={hrefArchivo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline-primary border-0 rounded-circle"
                              title="Abrir Enlace"
                            >
                              <i className="bi bi-box-arrow-up-right"></i>
                            </a>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger border-0 rounded-circle"
                              onClick={() =>
                                handleEliminar(item.id, item.titulo)
                              }
                              title="Eliminar"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPaginas > 1 && (
              <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                <small className="text-muted extra-small">
                  Mostrando del {indiceInicial + 1} al{" "}
                  {Math.min(
                    indiceInicial + REGISTROS_POR_PAGINA,
                    formatosFiltrados.length,
                  )}{" "}
                  de {formatosFiltrados.length} formatos
                </small>

                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill px-3 extra-small"
                    onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                    disabled={paginaSegura === 1}
                  >
                    <i className="bi bi-chevron-left me-1"></i> Anterior
                  </button>

                  <span className="extra-small fw-semibold text-muted px-2">
                    Página {paginaSegura} de {totalPaginas}
                  </span>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 extra-small fw-semibold"
                    onClick={() =>
                      setPaginaActual((p) => Math.min(totalPaginas, p + 1))
                    }
                    disabled={paginaSegura === totalPaginas}
                  >
                    Siguiente <i className="bi bi-chevron-right ms-1"></i>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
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
