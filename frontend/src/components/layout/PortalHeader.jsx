import React from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import logoCanon from "../../assets/logo_01.png";

const ADMIN_USERS_LIST = ["J02025", "J01052", "J01825"];

export default function PortalHeader({
  usuario: usuarioProp,
  onSwitchView,
  onLogout,
  esAdminView = false,
}) {
  const { usuario: usuarioCtx, esAdmin: esAdminCtx } = useAuth();
  const usuario = usuarioProp || usuarioCtx;

  const esAdmin = Boolean(
    esAdminCtx ||
    (usuario &&
      (usuario.user_id?.toLowerCase() === "admin_rh" ||
        ADMIN_USERS_LIST.includes(usuario.user_id?.toUpperCase()) ||
        usuario.es_admin === true ||
        usuario.rol === "super_admin" ||
        usuario.rol === "admin")),
  );

  return (
    <nav className="navbar navbar-custom py-2 mb-3 shadow-sm bg-white border-bottom">
      <div className="container d-flex align-items-center justify-content-between">
        <a
          className="navbar-brand d-flex align-items-center m-0 text-decoration-none"
          href={import.meta.env.BASE_URL}
        >
          <img
            src={logoCanon}
            alt="Canon Logo"
            height="42"
            className="d-inline-block align-text-top"
          />
          <span className="brand-text ms-2 fw-bold text-dark">
            CMEX mi portal RH
          </span>
        </a>

        <div className="d-flex align-items-center gap-3">
          {usuario?.nombre && (
            <span className="text-secondary extra-small">
              Hola, <strong className="text-dark">{usuario.nombre}</strong>
            </span>
          )}

          {esAdminView ? (
            <button
              onClick={onSwitchView}
              className="btn btn-outline-secondary btn-sm rounded-pill px-3 extra-small fw-semibold d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-arrow-left me-1"></i> VOLVER AL PORTAL
            </button>
          ) : (
            esAdmin && (
              <button
                onClick={onSwitchView}
                className="btn btn-outline-danger btn-sm rounded-pill px-3 extra-small fw-semibold d-inline-flex align-items-center gap-1"
              >
                <i className="bi bi-shield-lock me-1"></i> PANEL ADMIN
              </button>
            )
          )}

          {onLogout && (
            <button
              onClick={onLogout}
              className="btn btn-link text-muted btn-sm extra-small text-decoration-none"
              title="Cerrar sesión"
            >
              <i className="bi bi-box-arrow-right me-1"></i> Salir
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
