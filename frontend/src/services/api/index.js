// frontend/src/services/api/index.js
import { authApi } from "./auth.api";
import { comunicadosApi } from "./comunicados.api";
import { conveniosApi } from "./convenios.api";
import { galeriaApi } from "./galeria.api";
import { calendarioApi } from "./calendario.api";
import { documentosApi } from "./documentos.api";
import { adminApi } from "./admin.api";

export const api = {
  ...authApi,
  ...comunicadosApi,
  ...conveniosApi,
  ...galeriaApi,
  ...calendarioApi,
  ...documentosApi,
  ...adminApi,
};

export {
  authApi,
  comunicadosApi,
  conveniosApi,
  galeriaApi,
  calendarioApi,
  documentosApi,
  adminApi,
};
