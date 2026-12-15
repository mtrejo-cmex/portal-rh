import React, { useState } from "react";
import { galeriaApi } from "../../services/api/galeria.api";
import { adminApi } from "../../services/api/admin.api";
import { resolveUploadUrl } from "../../utils/media";
import ToastNotification from "../../components/ui/ToastNotification.jsx";

const CATEGORIAS_OPCIONES = [
  { value: "integracion", label: "Integración Equipo" },
  { value: "cumpleanos", label: "Cumpleaños del Mes" },
  { value: "capacitacion", label: "Capacitaciones" },
  { value: "corporativo", label: "Eventos Corporativos" },
  { value: "reconocimiento", label: "Reconocimientos" },
];

export default function GaleriaSection({ galeria = [], onReload }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("integracion");
  const [categoriaEtiqueta, setCategoriaEtiqueta] =
    useState("Integración Equipo");
  const [fecha, setFecha] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [enlaceUrl, setEnlaceUrl] = useState("");
  const [fotosAlbum, setFotosAlbum] = useState([]);
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const mostrarAlerta = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const handleCategoriaChange = (e) => {
    const selectedVal = e.target.value;
    setCategoria(selectedVal);
    const item = CATEGORIAS_OPCIONES.find((c) => c.value === selectedVal);
    if (item) setCategoriaEtiqueta(item.label);
  };

  const handleOpenNuevo = () => {
    setEditingId(null);
    setTitulo("");
    setCategoria("integracion");
    setCategoriaEtiqueta("Integración Equipo");
    setFecha(
      new Date().toLocaleDateString("es-ES", {
        month: "long",
        year: "numeric",
      }),
    );
    setDescripcion("");
    setEnlaceUrl("");
    setFotosAlbum([]);
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setTitulo(item.titulo || "");
    setCategoria(item.categoria || "integracion");
    setCategoriaEtiqueta(item.categoria_etiqueta || "Integración Equipo");
    setFecha(item.fecha || "");
    setDescripcion(item.descripcion || "");
    setEnlaceUrl(item.enlace_url || item.url_externa || item.enlace || "");

    const fotosMapeadas = (item.fotos || []).map((f) => ({
      url: typeof f === "string" ? f : f.url,
      es_portada: typeof f === "string" ? false : Boolean(f.es_portada),
    }));

    if (fotosMapeadas.length === 0 && item.imagen_portada) {
      fotosMapeadas.push({ url: item.imagen_portada, es_portada: true });
    } else if (
      fotosMapeadas.length > 0 &&
      !fotosMapeadas.some((f) => f.es_portada)
    ) {
      fotosMapeadas[0].es_portada = true;
    }

    setFotosAlbum(fotosMapeadas);
    setShowModal(true);
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Deseas eliminar este registro de la galería?"))
      return;
    const ok = await galeriaApi.eliminarGaleria(id);
    if (ok) {
      onReload?.();
      mostrarAlerta("Registro de galería eliminado correctamente.");
    } else {
      mostrarAlerta("Error al eliminar el registro.", "error");
    }
  };

  const handleArchivosSeleccionados = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setLoading(true);
    try {
      const resultados = await Promise.all(
        files.map((file) => adminApi.uploadFile(file)),
      );
      const subidasValidas = resultados
        .filter((res) => res?.url)
        .map((res) => res.url);

      if (subidasValidas.length > 0) {
        setFotosAlbum((prev) => {
          const yaTienePortada = prev.some((f) => f.es_portada);
          const nuevas = subidasValidas.map((url, idx) => ({
            url,
            es_portada: !yaTienePortada && prev.length === 0 && idx === 0,
          }));
          return [...prev, ...nuevas];
        });
        mostrarAlerta(
          `${subidasValidas.length} imagen(es) agregada(s) con éxito.`,
        );
      }
    } catch {
      mostrarAlerta("Error al subir una o más imágenes.", "error");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  const handleMarcarPortada = (indexSeleccionado) => {
    setFotosAlbum((prev) =>
      prev.map((foto, index) => ({
        ...foto,
        es_portada: index === indexSeleccionado,
      })),
    );
  };

  const handleRemoverFoto = (indexRemover) => {
    setFotosAlbum((prev) => {
      const actualizadas = prev.filter((_, index) => index !== indexRemover);
      if (prev[indexRemover]?.es_portada && actualizadas.length > 0) {
        actualizadas[0] = { ...actualizadas[0], es_portada: true };
      }
      return actualizadas;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || fotosAlbum.length === 0) {
      mostrarAlerta(
        "Completa el título y asegúrate de tener al menos una fotografía en el álbum.",
        "error",
      );
      return;
    }

    const tienePortada = fotosAlbum.some((f) => f.es_portada);
    const fotosFinales = fotosAlbum.map((f, idx) => ({
      ...f,
      es_portada: tienePortada ? f.es_portada : idx === 0,
    }));

    setLoading(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        categoria,
        categoria_etiqueta: categoriaEtiqueta,
        fecha: fecha.trim() || "Reciente",
        descripcion: descripcion.trim() || titulo.trim(),
        enlace_url: enlaceUrl.trim() || null,
        fotos: fotosFinales,
      };

      const ok = await galeriaApi.guardarGaleria(payload, editingId);
      if (ok) {
        setShowModal(false);
        onReload?.();
        mostrarAlerta(
          editingId
            ? "Galería actualizada con éxito."
            : "Galería creada con éxito.",
        );
      } else {
        mostrarAlerta("Error al guardar en la galería.", "error");
      }
    } catch {
      mostrarAlerta("Error de red al guardar el registro.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-0">Gestión de Galería de Eventos</h5>
          <p className="text-muted extra-small mb-0">
            Administra los álbumes y fotografías del personal.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold shadow-sm"
          onClick={handleOpenNuevo}
        >
          <i className="bi bi-images me-1"></i> Nueva Galería
        </button>
      </div>

      {/* GRID DE ÁLBUMES */}
      <div className="row g-3">
        {galeria.length === 0 ? (
          <div className="col-12 text-center text-muted py-4">
            No hay galerías registradas.
          </div>
        ) : (
          galeria.map((item) => {
            const portadaObj =
              (item.fotos || []).find((f) => f.es_portada) || item.fotos?.[0];
            const rawUrl =
              typeof portadaObj === "string" ? portadaObj : portadaObj?.url;
            const urlPortada = rawUrl ? resolveUploadUrl(rawUrl) : "";

            return (
              <div className="col-md-4 col-lg-3" key={item.id}>
                <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden position-relative">
                  <div
                    className="bg-light d-flex align-items-center justify-content-center overflow-hidden position-relative"
                    style={{ height: "150px" }}
                  >
                    {urlPortada && (
                      <img
                        src={urlPortada}
                        alt={item.titulo}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    )}
                    <span className="badge bg-dark bg-opacity-75 position-absolute top-0 end-0 m-2 extra-small">
                      <i className="bi bi-camera me-1"></i>
                      {item.fotos?.length || item.fotos_count || 1}
                    </span>
                  </div>
                  <div className="card-body p-2 d-flex flex-column justify-content-between">
                    <div>
                      <span className="badge bg-danger-subtle text-danger extra-small mb-1">
                        {item.categoria_etiqueta || item.categoria}
                      </span>
                      <h6 className="fw-bold text-dark mb-1 extra-small text-truncate">
                        {item.titulo}
                      </h6>
                      <small className="text-muted extra-small d-block">
                        <i className="bi bi-calendar3 me-1"></i>
                        {item.fecha}
                      </small>
                    </div>
                    <div className="d-flex justify-content-end gap-1 pt-2 border-top mt-2">
                      <button
                        type="button"
                        className="btn btn-xs btn-outline-primary rounded-circle"
                        title="Editar Galería"
                        onClick={() => handleEdit(item)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-outline-danger rounded-circle"
                        title="Eliminar Galería"
                        onClick={() => handleEliminar(item.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL CREAR / EDITAR REGISTRO */}
      {showModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold fs-6 text-primary">
                  <i
                    className={`bi ${
                      editingId ? "bi-pencil-square" : "bi-plus-circle"
                    } me-2`}
                  ></i>
                  {editingId
                    ? "Editar Álbum / Evento"
                    : "Crear Nuevo Álbum / Evento"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label extra-small fw-semibold">
                      Título del Evento
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      placeholder="Ej. Celebración Día del Empleado"
                      required
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-md-6">
                      <label className="form-label extra-small fw-semibold">
                        Categoría
                      </label>
                      <select
                        className="form-select form-select-sm"
                        value={categoria}
                        onChange={handleCategoriaChange}
                      >
                        {CATEGORIAS_OPCIONES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label extra-small fw-semibold">
                        Fecha Visible
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                        placeholder="Ej. Mayo 2026"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label extra-small fw-semibold d-block">
                      Fotografías del Álbum (Selecciona o arrastra varias
                      imágenes)
                    </label>
                    <div className="input-group input-group-sm mb-2">
                      <input
                        type="file"
                        className="form-control"
                        onChange={handleArchivosSeleccionados}
                        accept="image/*"
                        multiple
                        disabled={loading}
                      />
                    </div>
                    <small className="text-muted extra-small d-block mb-2">
                      Haz clic en <strong>"Hacer Portada"</strong> en la foto
                      que deseas mostrar en la tarjeta principal del portal.
                    </small>

                    {fotosAlbum.length > 0 && (
                      <div
                        className="row g-2 p-2 bg-light rounded border"
                        style={{ maxHeight: "200px", overflowY: "auto" }}
                      >
                        {fotosAlbum.map((foto, index) => (
                          <div className="col-3 position-relative" key={index}>
                            <div
                              className={`card h-100 border ${
                                foto.es_portada
                                  ? "border-primary border-2 shadow-sm"
                                  : "border-secondary"
                              }`}
                            >
                              <img
                                src={resolveUploadUrl(foto.url)}
                                alt={`Preview ${index}`}
                                className="w-100"
                                style={{ height: "80px", objectFit: "cover" }}
                              />
                              <div className="card-body p-1 text-center bg-white">
                                {foto.es_portada ? (
                                  <span className="badge bg-primary extra-small w-100 mb-1">
                                    Portada
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn btn-xxs btn-outline-primary w-100 mb-1 extra-small py-0"
                                    onClick={() => handleMarcarPortada(index)}
                                  >
                                    Hacer Portada
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-xxs btn-outline-danger w-100 extra-small py-0"
                                  onClick={() => handleRemoverFoto(index)}
                                >
                                  Quitar
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label extra-small fw-semibold">
                      Descripción del Evento
                    </label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="3"
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      placeholder="Resumen del evento o actividad..."
                      required
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label className="form-label extra-small fw-semibold d-flex align-items-center gap-1">
                      <i className="bi bi-link-45deg text-primary"></i> Enlace /
                      URL para ver más fotos (Opcional)
                    </label>
                    <input
                      type="url"
                      className="form-control form-control-sm"
                      value={enlaceUrl}
                      onChange={(e) => setEnlaceUrl(e.target.value)}
                      placeholder="https://drive.google.com/drive/folders/..."
                    />
                    <small className="text-muted extra-small d-block mt-1">
                      Ingresa el enlace a un álbum externo (Google Drive,
                      OneDrive, etc.) si deseas que los usuarios accedan a más
                      fotos.
                    </small>
                  </div>

                  <div className="d-flex justify-content-end pt-3 border-top">
                    <button
                      type="button"
                      className="btn btn-light rounded-pill px-3 btn-sm me-1"
                      onClick={() => setShowModal(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary rounded-pill px-4 btn-sm fw-semibold shadow-sm"
                      disabled={loading || fotosAlbum.length === 0}
                    >
                      {loading
                        ? "Guardando..."
                        : editingId
                          ? "Actualizar Álbum"
                          : "Crear Galería"}
                    </button>
                  </div>
                </form>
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
