import React, { useState } from "react";
import PortalOrientaPAE from "../../features/bienestar/PortalOrientaPAE.jsx";
import PortalNosotros from "../../features/bienestar/PortalNosotros.jsx";
import OrientaPaeWidget from "../../features/bienestar/OrientaPaeWidget.jsx";
import ComunicadosCarousel from "../../features/comunicados/ComunicadosCarousel.jsx";
import ToastNotification from "../ui/ToastNotification.jsx";

export default function PortalPublic({
  comunicados = [],
  usuario,
  onReload,
  onOpenConvenios,
  onOpenCalendario,
  onOpenGaleria,
  onOpenOrienta,
  onOpenFormatos,
  onOpenCajaAhorro,
  onOpenGastosMedicos,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [vistaActual, setVistaActual] = useState("inicio");
  const [toastInfo, setToastInfo] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const mostrarNotificacion = (message, type = "success") => {
    setToastInfo({ show: true, message, type });
  };

  const bentoItems = [
    {
      id: "convenios",
      title: "Convenios Corporativos",
      desc: "Descuentos institucionales, servicios médicos y beneficios exclusivos.",
      icon: "bi-gift-fill",
      type: "card-large",
      badge: "EXCLUSIVO RH",
      accent: true,
      onClick: onOpenConvenios,
    },
    {
      id: "vacaciones",
      title: "Vacaciones & Permisos",
      icon: "bi-umbrella-fill",
      type: "card-wide",
      badge: "MÁS USADO",
      href: "http://192.168.3.18/websiap/inicio.htm",
      target: "_blank",
    },
    {
      id: "calendario",
      title: "Calendario Laboral",
      desc: "Días festivos, eventos y fechas importantes.",
      icon: "bi-calendar3",
      type: "card-wide",
      badge: "EVENTOS RH",
      accent: true,
      onClick: onOpenCalendario,
    },
    {
      id: "learning",
      title: "Learning Zone",
      subtitle: "Capacitación y Cursos",
      icon: "bi-mortarboard-fill",
      type: "card-tall",
      accent: true,
      href: "https://lz.usa.canon.com/",
      target: "_blank",
    },
    {
      id: "orienta",
      title: "Orienta PAE",
      desc: "Apoyo emocional, médico y legal.",
      icon: "bi-person-heart",
      type: "card-tall",
      badge: "BIENESTAR",
      accent: true,
      onClick: () =>
        onOpenOrienta ? onOpenOrienta() : setVistaActual("orienta"),
    },
    {
      id: "gastos-medicos",
      title: "Gastos Médicos Mayores",
      desc: "Pólizas MetLife, trámites y reembolsos.",
      icon: "bi-heart-pulse-fill",
      type: "card-large",
      badge: "SALUD & SEGUROS",
      accent: true,
      onClick: onOpenGastosMedicos,
    },
    {
      id: "desempeno",
      title: "Evaluación Desempeño",
      icon: "bi-diagram-3",
      type: "standard",
      href: "http://192.168.3.30/performanceappraisal/general_strategy/index",
      target: "_blank",
    },
    {
      id: "formatos",
      title: "Formatos",
      icon: "bi-file-earmark-check",
      type: "standard",
      onClick: onOpenFormatos,
    },
    {
      id: "nosotros",
      title: "Nosotros",
      icon: "bi-node-plus-fill",
      type: "standard",
      onClick: () => setVistaActual("nosotros"),
    },
    {
      id: "caja",
      title: "Caja de Ahorro",
      icon: "bi-piggy-bank-fill",
      type: "standard",
      onClick: onOpenCajaAhorro,
    },
    {
      id: "conducta",
      title: "Código Conducta",
      icon: "bi-shield-check",
      type: "standard",
      onClick: () =>
        window.open(
          "https://drive.google.com/file/d/1x6Hct2DcaHkuQ5n7p2FjL_ythYpDZAz2/view?usp=sharing",
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      id: "employee",
      title: "Employee",
      icon: "bi-people-fill",
      type: "standard",
      href: "http://192.168.3.30/employee/empleado/index",
      target: "_blank",
    },
    {
      id: "enlaces",
      title: "Enlaces",
      icon: "bi-link-45deg",
      type: "standard",
      href: "http://192.168.3.58:8003/portal-canon/",
      target: "_blank",
    },
    {
      id: "galeria",
      title: "Galería",
      icon: "bi-cake2",
      type: "standard",
      onClick: onOpenGaleria,
    },
  ];

  const bentoFiltrados = bentoItems.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(term) ||
      (item.desc && item.desc.toLowerCase().includes(term)) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(term))
    );
  });

  if (vistaActual === "orienta") {
    return <PortalOrientaPAE onVolver={() => setVistaActual("inicio")} />;
  }

  if (vistaActual === "nosotros") {
    return <PortalNosotros onVolver={() => setVistaActual("inicio")} />;
  }

  return (
    <main className="container mb-4 pt-3">
      <style>{`
        .comunicado-contenido-body img {
          max-width: 100% !important;
          height: auto !important;
          display: block;
          margin: 10px auto;
          border-radius: 8px;
          object-fit: contain;
        }
        .comunicado-contenido-body a {
          color: #CC0000 !important;
          text-decoration: underline !important;
          font-weight: 600;
        }
      `}</style>

      {/* HERO BANNER */}
      <section
        className="p-3 p-md-4 mb-4 rounded-4 shadow-sm position-relative overflow-hidden text-start"
        style={{
          background: "linear-gradient(135deg, #CC0000 0%, #660000 100%)",
          color: "#ffffff",
        }}
      >
        <div
          className="row align-items-center position-relative"
          style={{ zIndex: 1 }}
        >
          <div className="col-lg-8 text-start">
            <span
              className="px-3 py-1 rounded-pill mb-3 shadow-sm d-inline-flex align-items-center"
              style={{
                backgroundColor: "#ffffff",
                color: "#cc0000",
                fontSize: "0.68rem",
                fontWeight: 700,
              }}
            >
              PORTAL OFICIAL RH
            </span>
            <h1 className="fs-3 mb-2 text-start fw-black">
              Bienvenido a Mi Portal RH
            </h1>
            <p className="mb-0 text-start opacity-90 lh-base fs-6">
              El lugar donde encontrarás todo en un solo sitio. Mantente al día
              con los últimos eventos, comunicados y actualizaciones importantes
              de la empresa.
            </p>
          </div>
        </div>
      </section>

      {/* BUSCADOR FLOTANTE */}
      <section className="row mb-4">
        <div className="col-md-8 mx-auto">
          <div className="input-group search-container">
            <span className="input-group-text bg-transparent border-0 text-muted ps-3">
              <i className="bi bi-search fs-6"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 ps-2 py-2 small"
              placeholder="Buscar plataforma, servicio o comunicado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>
      </section>

      {/* LAYOUT DE 2 COLUMNAS */}
      <div className="row g-4">
        {/* COLUMNA IZQUIERDA: BENTO GRID + ORIENTA PAE */}
        <div className="col-lg-7">
          <h2 className="section-title mt-0 mb-3 fs-5">
            Recursos Humanos y Desarrollo
          </h2>

          <div className="bento-grid" id="cards-grid">
            {bentoFiltrados.map((item) => {
              const handleClick = (e) => {
                if (item.onClick) {
                  e.preventDefault();
                  item.onClick();
                }
              };

              if (item.id === "convenios") {
                return (
                  <a
                    href="#"
                    key={item.id}
                    className={`bento-item ${item.type} p-3 d-flex flex-column justify-content-between`}
                    onClick={handleClick}
                    style={{ textDecoration: "none" }}
                  >
                    <div className="d-flex justify-content-between align-items-start w-100">
                      <div className="icon-container accent-icon fs-4">
                        <i className={`bi ${item.icon}`}></i>
                      </div>
                      <span className="badge bg-danger-subtle text-danger extra-small fw-bold px-2 py-1">
                        {item.badge}
                      </span>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-1 text-dark fs-5">
                        {item.title}
                      </h5>
                      <p className="text-muted extra-small mb-0 lh-sm">
                        {item.desc}
                      </p>
                    </div>
                  </a>
                );
              }

              if (item.id === "vacaciones") {
                return (
                  <a
                    href={item.href}
                    target={item.target}
                    rel="noreferrer"
                    key={item.id}
                    className={`bento-item ${item.type} p-3 d-flex align-items-center`}
                    style={{ textDecoration: "none" }}
                  >
                    <div className="d-flex align-items-center gap-3 w-100">
                      <div className="icon-container flex-shrink-0">
                        <i className={`bi ${item.icon}`}></i>
                      </div>
                      <div className="overflow-hidden">
                        <span className="badge bg-danger extra-small py-1 px-2 mb-1 d-inline-block">
                          {item.badge}
                        </span>
                        <p className="link-title fw-bold mb-0 text-dark text-truncate">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </a>
                );
              }

              if (item.id === "learning") {
                return (
                  <a
                    href={item.href}
                    target={item.target}
                    rel="noreferrer"
                    key={item.id}
                    className={`bento-item ${item.type} p-3 d-flex flex-column justify-content-between`}
                    style={{ textDecoration: "none" }}
                  >
                    <div className="icon-container accent-icon">
                      <i className={`bi ${item.icon}`}></i>
                    </div>
                    <div>
                      <p className="link-title fw-bold mb-1 text-dark">
                        {item.title}
                      </p>
                      <span className="text-muted extra-small d-block">
                        {item.subtitle}
                      </span>
                    </div>
                  </a>
                );
              }

              if (
                item.type === "card-wide" ||
                item.type === "card-tall" ||
                item.type === "card-large"
              ) {
                const isVertical =
                  item.type === "card-large" || item.type === "card-tall";
                return (
                  <a
                    href={item.href || "#"}
                    target={item.target}
                    rel="noreferrer"
                    key={item.id}
                    className={`bento-item ${item.type} p-3`}
                    onClick={handleClick}
                    style={{ textDecoration: "none" }}
                  >
                    {isVertical ? (
                      <div className="d-flex flex-column justify-content-between h-100 w-100">
                        <div className="d-flex justify-content-between align-items-start w-100 mb-2">
                          <div
                            className={`icon-container ${item.accent ? "accent-icon" : ""}`}
                          >
                            <i className={`bi ${item.icon}`}></i>
                          </div>
                          {item.badge && (
                            <span className="badge bg-danger-subtle text-danger extra-small fw-bold px-2 py-1">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="link-title fw-bold mb-1 text-dark fs-6">
                            {item.title}
                          </p>
                          {item.desc && (
                            <p className="text-muted extra-small mb-0 lh-sm">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="d-flex align-items-center gap-2 w-100 h-100 overflow-hidden">
                        <div
                          className={`icon-container ${item.accent ? "accent-icon" : ""} my-0 flex-shrink-0`}
                        >
                          <i className={`bi ${item.icon}`}></i>
                        </div>
                        <div className="flex-grow-1 min-w-0 d-flex flex-column justify-content-center">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            {item.badge && (
                              <span
                                className="badge bg-danger-subtle text-danger extra-small fw-bold px-1.5 py-0.5 flex-shrink-0"
                                style={{ fontSize: "0.6rem" }}
                              >
                                {item.badge}
                              </span>
                            )}
                            <p
                              className="link-title fw-bold text-dark text-truncate mb-0"
                              style={{ fontSize: "0.85rem" }}
                            >
                              {item.title}
                            </p>
                          </div>
                          {item.desc && (
                            <p
                              className="text-muted extra-small mb-0 text-truncate"
                              style={{ fontSize: "0.68rem" }}
                            >
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </a>
                );
              }

              return (
                <a
                  href={item.href || "#"}
                  target={item.target}
                  rel="noreferrer"
                  key={item.id}
                  className="bento-item"
                  onClick={handleClick}
                  style={{ textDecoration: "none" }}
                >
                  <div className="icon-container">
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <p className="link-title">{item.title}</p>
                </a>
              );
            })}
          </div>

          <OrientaPaeWidget />
        </div>

        {/* COLUMNA DERECHA: COMUNICADOS + ATENCIÓN RH & FILOSOFÍA */}
        <div className="col-lg-5">
          <ComunicadosCarousel
            comunicados={comunicados}
            searchTerm={searchTerm}
            usuario={usuario}
            onReload={onReload}
            onNotify={mostrarNotificacion}
          />

          <div className="d-flex flex-column gap-3">
            <div className="card border-0 shadow-sm rounded-4 bg-white p-3">
              <h6 className="fw-bold text-dark mb-2.5 d-flex align-items-center gap-2 extra-small text-uppercase tracking-wider">
                <i className="bi bi-headset text-danger fs-5"></i>
                Atención a Colaboradores
              </h6>
              <a
                href="mailto:recursoshumanosmx@cusa.canon.com"
                className="text-decoration-none p-2 rounded-3 bg-light text-center d-block hover-elevate transition-all border border-light"
              >
                <i className="bi bi-envelope-at-fill text-danger fs-4 d-block mb-1"></i>
                <small className="fw-bold d-block text-dark extra-small">
                  Buzón RH
                </small>
                <span
                  className="text-muted extra-small"
                  style={{ fontSize: "0.75rem" }}
                >
                  recursoshumanosmx@cusa.canon.com
                </span>
              </a>
            </div>

            <div
              className="card border-0 shadow-sm rounded-4 p-3 text-white position-relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #1e1e1e 0%, #3a3a3a 100%)",
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="badge bg-danger text-white extra-small fw-bold px-2 py-0.5">
                  FILOSOFÍA CANON
                </span>
                <i className="bi bi-globe2 text-white-50 fs-5"></i>
              </div>
              <h6
                className="fw-bold mb-1 text-white"
                style={{ fontSize: "0.95rem" }}
              >
                Kyosei (共生)
              </h6>
              <p
                className="extra-small mb-0 text-white-50 lh-sm"
                style={{ fontSize: "0.73rem" }}
              >
                "Todas las personas, sin importar su origen o cultura, viviendo
                y trabajando juntas armónicamente por el bien común."
              </p>
            </div>
          </div>
        </div>
      </div>

      <ToastNotification
        show={toastInfo.show}
        message={toastInfo.message}
        type={toastInfo.type}
        onClose={() => setToastInfo((prev) => ({ ...prev, show: false }))}
      />
    </main>
  );
}
