import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { conveniosApi } from "../../services/api/convenios.api";
import { adminApi } from "../../services/api/admin.api";
import { resolveUploadUrl } from "../../utils/media";

const QUILL_MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

const CONTACTO_VACIO = { nombre: "", email: "", telefono: "", puesto: "" };

export default function ConvenioFormModal({
  show,
  convenio = null,
  categorias = [],
  onClose,
  onSuccess,
  onNotify,
}) {
  const [empresa, setEmpresa] = useState("");
  const [titulo, setTitulo] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [descuento, setDescuento] = useState("");
  const [sitioWeb, setSitioWeb] = useState("");
  const [codigo, setCodigo] = useState("");
  const [vigencia, setVigencia] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [condiciones, setCondiciones] = useState("");

  const [logoUrl, setLogoUrl] = useState("");
  const [logoNuevo, setLogoNuevo] = useState(null);
  const [archivosNuevos, setArchivosNuevos] = useState([]);
  const [archivosExistentes, setArchivosExistentes] = useState([]);
  const [contactos, setContactos] = useState([{ ...CONTACTO_VACIO }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!show) return;
    if (convenio) {
      setEmpresa(convenio.empresa || "");
      setTitulo(convenio.titulo || "");
      setCategoriaId(convenio.categoria_id || (categorias[0]?.id ?? ""));
      setDescuento(convenio.descuento || "");
      setSitioWeb(convenio.sitio_web || "");
      setCodigo(convenio.codigo_promocional || "");
      setVigencia(convenio.vigencia ? convenio.vigencia.split("T")[0] : "");
      setDescripcion(convenio.descripcion || "");
      setCondiciones(convenio.condiciones || "");
      setLogoUrl(convenio.logo_url || "");
      setLogoNuevo(null);
      setArchivosNuevos([]);

      try {
        const parsed = convenio.archivos_adjuntos
          ? JSON.parse(convenio.archivos_adjuntos)
          : [];
        setArchivosExistentes(Array.isArray(parsed) ? parsed : []);
      } catch {
        setArchivosExistentes([]);
      }

      if (Array.isArray(convenio.contactos) && convenio.contactos.length > 0) {
        setContactos(
          convenio.contactos.map((c) => ({
            nombre: c.nombre || "",
            email: c.email || "",
            telefono: c.telefono || "",
            puesto: c.puesto || "",
          })),
        );
      } else {
        setContactos([
          {
            nombre: "",
            email: convenio.contacto_email || "",
            telefono: "",
            puesto: "",
          },
        ]);
      }
    } else {
      setEmpresa("");
      setTitulo("");
      setCategoriaId(categorias[0]?.id ?? "");
      setDescuento("");
      setSitioWeb("");
      setCodigo("");
      setVigencia("");
      setDescripcion("");
      setCondiciones("");
      setLogoUrl("");
      setLogoNuevo(null);
      setArchivosNuevos([]);
      setArchivosExistentes([]);
      setContactos([{ ...CONTACTO_VACIO }]);
    }
  }, [show, convenio, categorias]);

  if (!show) return null;

  const handleAgregarContacto = () => {
    setContactos((prev) => [...prev, { ...CONTACTO_VACIO }]);
  };

  const handleEliminarContacto = (index) => {
    if (contactos.length === 1) {
      onNotify("Debe haber al menos un contacto asignado.", "warning");
      return;
    }
    setContactos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleContactoChange = (index, field, value) => {
    setContactos((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!empresa.trim()) {
      onNotify("El nombre de la empresa es obligatorio.", "warning");
      return;
    }

    const descLimpia = descripcion.replace(/<[^>]*>/g, "").trim();
    if (!descLimpia) {
      onNotify("La descripción del beneficio es obligatoria.", "warning");
      return;
    }

    if (!contactos.some((c) => c.nombre.trim() !== "")) {
      onNotify(
        "Debes ingresar al menos el nombre del contacto principal.",
        "warning",
      );
      return;
    }

    setLoading(true);
    try {
      let finalLogoUrl = logoUrl;
      if (logoNuevo) {
        const uploadLogoRes = await adminApi.uploadFile(logoNuevo);
        if (uploadLogoRes?.url) finalLogoUrl = uploadLogoRes.url;
      }

      const rutasFinales = [...archivosExistentes];
      for (const file of archivosNuevos) {
        const uploadRes = await adminApi.uploadFile(file);
        if (uploadRes?.url) rutasFinales.push(uploadRes.url);
      }

      const contactosFinales = contactos
        .filter((c) => c.nombre.trim() !== "")
        .map((c) => ({
          nombre: c.nombre.trim(),
          email: c.email.trim() || null,
          telefono: c.telefono.trim() || null,
          puesto: c.puesto.trim() || null,
        }));

      const payload = {
        empresa: empresa.trim(),
        titulo: titulo.trim() || null,
        categoria_id: categoriaId ? parseInt(categoriaId, 10) : null,
        descuento: descuento || null,
        sitio_web: sitioWeb || null,
        descripcion,
        condiciones: condiciones || null,
        vigencia: vigencia || null,
        codigo_promocional: codigo || null,
        logo_url: finalLogoUrl || null,
        archivos_adjuntos: JSON.stringify(rutasFinales),
        destacado: false,
        estado: convenio?.estado || "activo",
        contactos: contactosFinales,
      };

      const ok = await conveniosApi.guardarConvenio(
        payload,
        convenio?.id || null,
      );
      if (ok) {
        onSuccess(
          convenio?.id
            ? "Convenio actualizado con éxito."
            : "Nuevo convenio registrado con éxito.",
        );
      } else {
        onNotify("Error al guardar el convenio en el servidor.", "danger");
      }
    } catch (err) {
      onNotify(err.message || "Error al guardar el convenio.", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
          <div className="modal-header bg-white border-bottom px-4 py-3">
            <h5 className="modal-title fw-bold fs-6 text-dark d-flex align-items-center gap-2">
              <span
                className="d-inline-block rounded-square bg-danger"
                style={{ width: "4px", height: "18px" }}
              ></span>
              {convenio?.id
                ? `Editando Convenio (ID #${convenio.id})`
                : "Registrar Nuevo Convenio Corporativo"}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body p-4 bg-light-subtle">
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Empresa / Proveedor <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm border-secondary-subtle"
                    value={empresa}
                    onChange={(e) => setEmpresa(e.target.value)}
                    required
                    placeholder="Ej. Smart Fit"
                  />
                </div>
                <div className="col-md-5">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Título del Convenio / Beneficio
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm border-secondary-subtle"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Plan Black sin costo de inscripción"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Categoría <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select form-select-sm border-secondary-subtle"
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    required
                  >
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label extra-small fw-bold text-secondary">
                  Descuento / Beneficio Resumido
                </label>
                <textarea
                  className="form-control form-control-sm border-secondary-subtle"
                  rows="2"
                  value={descuento}
                  onChange={(e) => setDescuento(e.target.value)}
                  maxLength={500}
                  placeholder="Ej. 15% de descuento en pago en efectivo, tarjeta de crédito o débito..."
                ></textarea>
                <div className="form-text extra-small text-muted text-end">
                  {descuento ? descuento.length : 0} / 500 caracteres máx.
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-md-5">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Sitio Web / Enlace Corporativo
                  </label>
                  <input
                    type="url"
                    className="form-control form-control-sm border-secondary-subtle"
                    value={sitioWeb}
                    onChange={(e) => setSitioWeb(e.target.value)}
                    placeholder="https://empresa.com"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Código Promocional
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm border-secondary-subtle"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Ej. CANON2026"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label extra-small fw-bold text-secondary">
                    Vigencia
                  </label>
                  <input
                    type="date"
                    className="form-control form-control-sm border-secondary-subtle"
                    value={vigencia}
                    onChange={(e) => setVigencia(e.target.value)}
                  />
                </div>
              </div>

              {/* LOGO DE LA EMPRESA */}
              <div className="mb-3 border rounded-3 p-3 bg-white shadow-sm">
                <label className="form-label extra-small fw-bold text-secondary d-flex align-items-center gap-1 mb-2">
                  <i className="bi bi-image text-danger"></i> Logo de la Empresa
                  / Marca (PNG, JPG)
                </label>

                {logoUrl && !logoNuevo && (
                  <div
                    className="mb-2 d-flex align-items-center gap-2 bg-light p-2 rounded border"
                    style={{ maxWidth: "300px" }}
                  >
                    <img
                      src={resolveUploadUrl(logoUrl)}
                      alt="Logo actual"
                      style={{
                        height: "40px",
                        maxWidth: "80px",
                        objectFit: "contain",
                      }}
                      className="rounded border bg-white p-1"
                    />
                    <div className="extra-small text-truncate flex-grow-1">
                      <span className="fw-bold d-block text-dark">
                        Logo actual
                      </span>
                      <span className="text-muted text-truncate d-block">
                        {logoUrl.split("/").pop()}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline-danger"
                      onClick={() => setLogoUrl("")}
                      title="Quitar logo"
                    >
                      &times;
                    </button>
                  </div>
                )}

                <input
                  type="file"
                  className="form-control form-control-sm border-secondary-subtle"
                  onChange={(e) => setLogoNuevo(e.target.files[0] || null)}
                  accept="image/*"
                />
                <div className="form-text extra-small text-muted mt-1">
                  Selecciona una imagen con fondo transparente (PNG) o sobre
                  fondo blanco para la tarjeta del convenio.
                </div>
              </div>

              {/* CONTACTOS */}
              <div className="border rounded-3 p-3 bg-white shadow-sm mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                  <h6 className="fw-bold mb-0 text-dark extra-small d-flex align-items-center gap-1">
                    <i className="bi bi-people-fill text-danger"></i>
                    Contactos del Convenio{" "}
                    <span className="text-danger">*</span>
                  </h6>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-xs rounded-pill font-weight-bold"
                    onClick={handleAgregarContacto}
                  >
                    <i className="bi bi-person-plus-fill me-1"></i> Agregar
                    Contacto
                  </button>
                </div>

                {contactos.map((c, index) => (
                  <div
                    key={index}
                    className="row g-2 mb-2 pb-2 border-bottom align-items-center"
                  >
                    <div className="col-md-3">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Nombre Completo *"
                        value={c.nombre}
                        onChange={(e) =>
                          handleContactoChange(index, "nombre", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="email"
                        className="form-control form-control-sm"
                        placeholder="Correo Electrónico"
                        value={c.email}
                        onChange={(e) =>
                          handleContactoChange(index, "email", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Teléfono Directo"
                        value={c.telefono}
                        onChange={(e) =>
                          handleContactoChange(
                            index,
                            "telefono",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                    <div className="col-md-2 col-10">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Puesto / Cargo"
                        value={c.puesto}
                        onChange={(e) =>
                          handleContactoChange(index, "puesto", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-1 col-2 text-end">
                      <button
                        type="button"
                        className="btn btn-xs btn-link text-danger p-0"
                        onClick={() => handleEliminarContacto(index)}
                        title="Quitar contacto"
                      >
                        <i className="bi bi-x-circle-fill fs-6"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* DOCUMENTOS / FLYERS ADJUNTOS */}
              <div className="mb-3 border rounded-3 p-3 bg-white shadow-sm">
                <label className="form-label extra-small fw-bold text-secondary d-flex align-items-center gap-1 mb-2">
                  <i className="bi bi-paperclip text-danger"></i> Flyers o
                  Documentos Adjuntos (Múltiples)
                </label>

                {archivosExistentes.length > 0 && (
                  <div className="mb-3">
                    <small className="text-muted extra-small d-block mb-1 fw-bold">
                      Archivos actuales guardados:
                    </small>
                    <div className="d-flex flex-wrap gap-2">
                      {archivosExistentes.map((url, idx) => (
                        <div
                          key={idx}
                          className="position-relative border rounded p-1 bg-light d-flex align-items-center gap-2"
                          style={{ maxWidth: "200px" }}
                        >
                          <i className="bi bi-file-earmark-text text-secondary fs-5"></i>
                          <span
                            className="extra-small text-truncate"
                            style={{ maxWidth: "130px" }}
                          >
                            {url.split("/").pop()}
                          </span>
                          <button
                            type="button"
                            className="btn btn-xs btn-danger p-0 rounded-circle d-flex align-items-center justify-content-center"
                            style={{
                              width: "18px",
                              height: "18px",
                              fontSize: "10px",
                            }}
                            onClick={() =>
                              setArchivosExistentes((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            title="Eliminar archivo"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  className="form-control form-control-sm border-secondary-subtle"
                  multiple
                  onChange={(e) =>
                    setArchivosNuevos(Array.from(e.target.files))
                  }
                  accept="image/*,.pdf,.doc,.docx"
                />
                <div className="form-text extra-small text-muted mt-1">
                  Puedes seleccionar varias imágenes o documentos PDF al mismo
                  tiempo manteniendo presionada la tecla Ctrl o Shift.
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label extra-small fw-bold text-secondary">
                  Descripción del Beneficio{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="bg-white rounded-3 overflow-hidden border">
                  <ReactQuill
                    theme="snow"
                    value={descripcion}
                    onChange={setDescripcion}
                    modules={QUILL_MODULES}
                    placeholder="Escribe aquí los detalles del beneficio con formato (negritas, listas, etc.)..."
                    style={{ height: "160px", marginBottom: "45px" }}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label extra-small fw-bold text-secondary">
                  Condiciones y Términos
                </label>
                <textarea
                  className="form-control form-control-sm border-secondary-subtle"
                  rows="2"
                  value={condiciones}
                  onChange={(e) => setCondiciones(e.target.value)}
                  placeholder="Condiciones de aplicación..."
                ></textarea>
              </div>

              <div className="d-flex justify-content-end pt-3 border-top gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4 btn-sm fw-semibold"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-danger rounded-pill px-4 btn-sm fw-bold shadow-sm"
                  style={{ backgroundColor: "#CC0000", borderColor: "#CC0000" }}
                  disabled={loading}
                >
                  {loading
                    ? "Guardando..."
                    : convenio?.id
                      ? "Actualizar Convenio"
                      : "Registrar Convenio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
