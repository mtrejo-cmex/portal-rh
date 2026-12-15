import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authApi } from "../services/api/auth.api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const verificarSesion = useCallback(async () => {
    setCargandoSesion(true);
    try {
      // 1. Verificar sesión de administrador (cookie HttpOnly)
      const adminRes = await authApi.verificarSesionAdmin();
      if (adminRes?.autenticado || adminRes?.usuario) {
        const userAdmin = adminRes.usuario || {
          nombre: adminRes.nombre || "Administrador RH",
          email: adminRes.email || "",
          rol: "admin",
        };
        setUsuario(userAdmin);
        setIsAdmin(true);
        setCargandoSesion(false);
        return;
      }

      // 2. Verificar sesión de colaborador (localStorage / sesión activa)
      const colabGuardado = localStorage.getItem("portal_rh_colaborador");
      if (colabGuardado) {
        try {
          const parsed = JSON.parse(colabGuardado);
          if (parsed && (parsed.email || parsed.nombre)) {
            setUsuario(parsed);
            setIsAdmin(false);
            setCargandoSesion(false);
            return;
          }
        } catch {
          localStorage.removeItem("portal_rh_colaborador");
        }
      }

      setUsuario(null);
      setIsAdmin(false);
    } catch {
      setUsuario(null);
      setIsAdmin(false);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  useEffect(() => {
    verificarSesion();
  }, [verificarSesion]);

  const loginColaborador = (datosColaborador) => {
    setUsuario(datosColaborador);
    setIsAdmin(false);
    localStorage.setItem(
      "portal_rh_colaborador",
      JSON.stringify(datosColaborador),
    );
  };

  const loginAdmin = (datosAdmin) => {
    setUsuario(datosAdmin);
    setIsAdmin(true);
    localStorage.removeItem("portal_rh_colaborador");
  };

  const logout = async () => {
    try {
      if (isAdmin) {
        await authApi.logoutAdmin();
      }
    } catch {
      // Ignorar errores de red al cerrar sesión
    } finally {
      localStorage.removeItem("portal_rh_colaborador");
      setUsuario(null);
      setIsAdmin(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        isAdmin,
        cargandoSesion,
        loginColaborador,
        loginAdmin,
        logout,
        verificarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }
  return context;
}

export default AuthContext;
