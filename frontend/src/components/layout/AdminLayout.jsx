import React, { useState } from "react";
import PortalHeader from "./PortalHeader.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function AccordionSection({ titulo, icono, abierto, onToggle, children }) {
  if (!children) return null;

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={abierto}
        className="card-header bg-white p-3 d-flex justify-content-between align-items-center user-select-none"
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        style={{ cursor: "pointer" }}
      >
        <h6 className="fw-bold text-dark mb-0">
          <i className={`bi ${icono} text-danger me-2`}></i>
          {titulo}
        </h6>
        <i
          className={`bi bi-chevron-${abierto ? "up" : "down"} text-muted`}
        ></i>
      </div>

      {abierto && (
        <div className="card-body bg-light border-top p-4">{children}</div>
      )}
    </div>
  );
}

export default function AdminLayout({
  onLogout,
  onVolverPortal,
  metricas,
  comunicados,
  convenios,
  galeria,
  calendario,
  formatos,
  cajaAhorro,
  reacciones,
}) {
  const { usuario } = useAuth();

  const [seccionesAbiertas, setSeccionesAbiertas] = useState({
    comunicados: false,
    convenios: false,
    galeria: false,
    calendario: false,
    formatos: false,
    cajaAhorro: false,
    reacciones: false,
  });

  const toggleSeccion = (key) => {
    setSeccionesAbiertas((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const secciones = [
    {
      key: "comunicados",
      titulo: "Gestión de Comunicados",
      icono: "bi-megaphone-fill",
      contenido: comunicados,
    },
    {
      key: "convenios",
      titulo: "Gestión de Convenios",
      icono: "bi-shop",
      contenido: convenios,
    },
    {
      key: "galeria",
      titulo: "Gestión de Galería",
      icono: "bi-images",
      contenido: galeria,
    },
    {
      key: "calendario",
      titulo: "Gestión de Calendario",
      icono: "bi-calendar-event",
      contenido: calendario,
    },
    {
      key: "formatos",
      titulo: "Gestión de Formatos Corporativos",
      icono: "bi-file-earmark-text-fill",
      contenido: formatos,
    },
    {
      key: "cajaAhorro",
      titulo: "Gestión de Caja de Ahorro",
      icono: "bi-piggy-bank-fill",
      contenido: cajaAhorro,
    },
    {
      key: "reacciones",
      titulo: "Reporte de Interacciones (Likes y Enterados)",
      icono: "bi-heart-pulse-fill",
      contenido: reacciones,
    },
  ];

  return (
    <div className="bg-light min-vh-100 pb-5">
      <PortalHeader
        usuario={usuario}
        onLogout={onLogout}
        onSwitchView={onVolverPortal}
        esAdminView={true}
      />

      <main className="container mt-4">
        {metricas && <div className="mb-4">{metricas}</div>}

        <div className="d-flex flex-column gap-3">
          {secciones.map(({ key, titulo, icono, contenido }) => (
            <AccordionSection
              key={key}
              titulo={titulo}
              icono={icono}
              abierto={seccionesAbiertas[key]}
              onToggle={() => toggleSeccion(key)}
            >
              {contenido}
            </AccordionSection>
          ))}
        </div>
      </main>
    </div>
  );
}
