import React from "react";

export default function MetricCards({ metricas = {} }) {
  const tarjetas = [
    {
      label: "Total Avisos",
      valor: metricas?.total_comunicados ?? 0,
      colorClase: "text-dark",
      icono: "bi-megaphone",
      subtitulo: "En base de datos",
    },
    {
      label: "Lecturas Confirmadas",
      valor: metricas?.total_confirmaciones ?? 0,
      colorClase: "text-success",
      icono: "bi-check2-all text-success",
      subtitulo: '"Enterado" acumulados',
    },
    {
      label: "Reacciones Totales",
      valor: metricas?.total_likes ?? 0,
      colorClase: "text-danger",
      icono: "bi-heart-fill text-danger",
      subtitulo: '"Me gusta" recibidos',
    },
    {
      label: "Convenios Activos",
      valor:
        metricas?.total_convenios_activos ?? metricas?.total_convenios ?? 0,
      colorClase: "text-primary",
      icono: "bi-gift-fill text-primary",
      subtitulo: "Alianzas vigentes",
    },
  ];

  return (
    <div className="row g-3 mb-4">
      {tarjetas.map(({ label, valor, colorClase, icono, subtitulo }) => (
        <div key={label} className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <span className="text-muted extra-small fw-semibold text-uppercase">
              {label}
            </span>
            <h3 className={`fw-bold ${colorClase} my-1`}>
              {Number(valor).toLocaleString("es-MX")}
            </h3>
            <span className="extra-small text-muted">
              <i className={`bi ${icono} me-1`}></i>
              {subtitulo}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
