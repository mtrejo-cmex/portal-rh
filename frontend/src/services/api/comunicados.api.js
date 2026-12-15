import { http } from "../httpClient";

export const comunicadosApi = {
  async getComunicadosPublicos() {
    const res = await http.get("/comunicados");
    return res.ok ? res.data : [];
  },

  async darLike(id, usuario) {
    const res = await http.post(`/comunicados/${id}/like`, {
      usuario_email: usuario?.email || usuario?.usuario_email || "",
      usuario_nombre: usuario?.nombre || usuario?.usuario_nombre || "",
      tipo_reaccion: "like",
    });
    return res.ok ? res.data : null;
  },

  async confirmarLectura(id, usuario) {
    const res = await http.post(`/comunicados/${id}/confirmar`, {
      usuario_email: usuario?.email || usuario?.usuario_email || "",
      usuario_nombre: usuario?.nombre || usuario?.usuario_nombre || "",
      tipo_reaccion: "enterado",
    });
    return res.ok ? res.data : null;
  },

  async getComunicadosAdmin() {
    const res = await http.get("/admin/comunicados/todos");
    return res.ok ? res.data : [];
  },

  async guardarComunicado(payload, id = null) {
    let fechaLimpia = null;
    if (payload.fecha_publicacion) {
      if (
        typeof payload.fecha_publicacion === "string" &&
        payload.fecha_publicacion.trim() !== ""
      ) {
        fechaLimpia = payload.fecha_publicacion.trim();
      } else if (payload.fecha_publicacion instanceof Date) {
        fechaLimpia = payload.fecha_publicacion.toISOString();
      }
    }

    const bodyFinal = {
      titulo: payload.titulo,
      categoria: payload.categoria,
      resumen: payload.resumen || "",
      contenido: payload.contenido,
      autor: payload.autor || "Recursos Humanos",
      imagen_url: payload.imagen_url || null,
      documento_url: payload.documento_url || null,
      enlace_url: payload.enlace_url || null,
      fecha_publicacion: fechaLimpia,
    };

    const res = id
      ? await http.put(`/admin/comunicados/${id}`, bodyFinal)
      : await http.post("/admin/comunicados", bodyFinal);

    return res.ok;
  },

  async cambiarEstadoComunicado(id, estado) {
    const res = await http.put(`/admin/comunicados/${id}/estado`, { estado });
    return res.ok;
  },

  async eliminarComunicado(id) {
    const res = await http.delete(`/admin/comunicados/${id}`);
    return res.ok;
  },

  async getReaccionesAdmin() {
    const res = await http.get("/admin/comunicados/reacciones");
    return res.ok ? res.data : [];
  },
};
