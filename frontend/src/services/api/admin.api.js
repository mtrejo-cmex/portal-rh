// frontend/src/services/api/admin.api.js
import { http } from "../httpClient";

export const adminApi = {
  async getMetricas() {
    const res = await http.get("/admin/metricas");
    return res.ok ? res.data : {};
  },

  async uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await http.post("/admin/upload", formData, {
      throwOnError: true,
    });
    return res.data;
  },
};
