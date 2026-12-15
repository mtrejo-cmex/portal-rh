import { http } from "../httpClient";

export const authApi = {
  async checkSession() {
    const res = await http.get("/auth/me");
    return res.ok ? res.data : null;
  },

  async loginColaborador(userId) {
    const cleanId = userId ? userId.trim() : "";
    const res = await http.post(
      "/auth/colaborador",
      { user_id: cleanId },
      { throwOnError: true },
    );
    return res.data?.user || res.data;
  },

  async loginAdmin(userId, password) {
    const res = await http.post(
      "/auth/admin",
      { user_id: userId, password },
      { throwOnError: true },
    );
    return res.data?.user || res.data;
  },

  async logout() {
    await http.post("/auth/logout");
  },
};
