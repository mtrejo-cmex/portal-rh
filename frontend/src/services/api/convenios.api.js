import { http } from "../httpClient";

export const conveniosApi = {
  async getConvenios(categoria = "") {
    const query = categoria
      ? `?categoria=${encodeURIComponent(categoria)}`
      : "";
    const res = await http.get(`/convenios${query}`);
    return res.ok ? res.data : [];
  },

  async getCategoriasConvenios() {
    const res = await http.get("/convenios/categorias");
    return res.ok ? res.data : [];
  },

  async getConveniosAdmin() {
    const res = await http.get("/admin/convenios/todos");
    return res.ok ? res.data : [];
  },

  async guardarConvenio(payload, id = null) {
    const res = id
      ? await http.put(`/admin/convenios/${id}`, payload)
      : await http.post("/admin/convenios", payload);
    return res.ok;
  },

  async eliminarConvenio(id) {
    const res = await http.delete(`/admin/convenios/${id}`);
    return res.ok;
  },

  async reactivarConvenio(id) {
    const res = await http.patch(`/admin/convenios/${id}/reactivar`);
    return res.ok;
  },

  async guardarCategoriaConvenio(payload, id = null) {
    const res = id
      ? await http.put(`/admin/convenios/categorias/${id}`, payload)
      : await http.post("/admin/convenios/categorias", payload);
    return res.ok;
  },

  async eliminarCategoriaConvenio(id) {
    const res = await http.delete(`/admin/convenios/categorias/${id}`);
    return res.ok;
  },
};
