import { http } from "../httpClient";

export const galeriaApi = {
  async getGaleriaPublica() {
    const res = await http.get("/galeria");
    return res.ok ? res.data : [];
  },

  async getGaleriaAdmin() {
    const res = await http.get("/admin/galeria");
    return res.ok ? res.data : [];
  },

  async guardarGaleria(payload, id = null) {
    const res = id
      ? await http.put(`/admin/galeria/${id}`, payload)
      : await http.post("/admin/galeria", payload);
    return res.ok;
  },

  async eliminarGaleria(id) {
    const res = await http.delete(`/admin/galeria/${id}`);
    return res.ok;
  },
};
