import { http } from "../httpClient";

export const documentosApi = {
  async getFormatos() {
    const res = await http.get("/formatos");
    return res.ok ? res.data : [];
  },

  async getFormatosAdmin() {
    const res = await http.get("/admin/formatos");
    return res.ok ? res.data : [];
  },

  async guardarFormato(payload, id = null) {
    const res = id
      ? await http.put(`/admin/formatos/${id}`, payload, { throwOnError: true })
      : await http.post("/admin/formatos", payload, { throwOnError: true });
    return res.data;
  },

  async crearFormato(payload) {
    return this.guardarFormato(payload, null);
  },

  async actualizarFormato(id, payload) {
    return this.guardarFormato(payload, id);
  },

  async eliminarFormato(id) {
    const res = await http.delete(`/admin/formatos/${id}`, {
      throwOnError: true,
    });
    return res.data;
  },

  async getCajaAhorro() {
    const res = await http.get("/caja-ahorro");
    return res.ok ? res.data : [];
  },

  async getCajaAhorroAdmin() {
    const res = await http.get("/admin/caja-ahorro/todos");
    return res.ok ? res.data : [];
  },

  async guardarCajaAhorro(payload, id) {
    const res = await http.put(`/admin/caja-ahorro/${id}`, payload);
    return res.ok;
  },
};
