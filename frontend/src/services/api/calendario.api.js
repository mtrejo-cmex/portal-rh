import { http } from "../httpClient";

export const calendarioApi = {
  async getCalendario() {
    const res = await http.get("/calendario");
    return res.ok ? res.data : [];
  },

  async guardarEventoCalendario(payload, id = null) {
    const res = id
      ? await http.put(`/admin/calendario/${id}`, payload)
      : await http.post("/admin/calendario", payload);
    return res.ok ? res.data : null;
  },

  async eliminarEventoCalendario(id) {
    const res = await http.delete(`/admin/calendario/${id}`);
    return res.ok;
  },

  async getPaeConfig() {
    const res = await http.get("/orienta-pae/config");
    return res.ok ? res.data : null;
  },

  async subirCalendarioPae(file) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await http.post("/admin/orienta-pae/upload", formData, {
      throwOnError: true,
    });
    return res.data;
  },

  async subirImagenCalendarioPae(file) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await http.post("/admin/orienta-pae/upload-image", formData, {
      throwOnError: true,
    });
    return res.data;
  },
};
