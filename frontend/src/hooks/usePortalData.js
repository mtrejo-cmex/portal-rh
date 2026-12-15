import { useState, useEffect, useCallback } from "react";
import { comunicadosApi } from "../services/api/comunicados.api";
import { conveniosApi } from "../services/api/convenios.api";
import { galeriaApi } from "../services/api/galeria.api";
import { calendarioApi } from "../services/api/calendario.api";
import { documentosApi } from "../services/api/documentos.api";
import { adminApi } from "../services/api/admin.api";

export function usePortalData(isAdmin = false) {
  const [comunicados, setComunicados] = useState([]);
  const [convenios, setConvenios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [galeria, setGaleria] = useState([]);
  const [eventosCalendario, setEventosCalendario] = useState([]);
  const [formatos, setFormatos] = useState([]);
  const [cajaAhorro, setCajaAhorro] = useState([]);
  const [metricas, setMetricas] = useState({});
  const [cargando, setCargando] = useState(true);

  const cargarDatosPublicos = useCallback(async () => {
    setCargando(true);
    try {
      const [
        resComunicados,
        resConvenios,
        resCategorias,
        resGaleria,
        resCalendario,
        resFormatos,
        resCajaAhorro,
      ] = await Promise.all([
        comunicadosApi.getComunicadosPublicos(),
        conveniosApi.getConveniosPublicos(),
        conveniosApi.getCategoriasConvenios(),
        galeriaApi.getGaleriaPublica(),
        calendarioApi.getCalendario(),
        documentosApi.getFormatos(),
        documentosApi.getCajaAhorro(),
      ]);

      setComunicados(Array.isArray(resComunicados) ? resComunicados : []);
      setConvenios(Array.isArray(resConvenios) ? resConvenios : []);
      setCategorias(Array.isArray(resCategorias) ? resCategorias : []);
      setGaleria(Array.isArray(resGaleria) ? resGaleria : []);
      setEventosCalendario(Array.isArray(resCalendario) ? resCalendario : []);
      setFormatos(Array.isArray(resFormatos) ? resFormatos : []);
      setCajaAhorro(Array.isArray(resCajaAhorro) ? resCajaAhorro : []);
    } catch (error) {
      console.error("Error cargando datos del portal:", error);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarDatosAdmin = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [resComunicadosAdmin, resConveniosAdmin, resMetricas] =
        await Promise.all([
          comunicadosApi.getComunicadosAdmin(),
          conveniosApi.getConveniosAdmin(),
          adminApi.getMetricas(),
        ]);

      if (Array.isArray(resComunicadosAdmin)) {
        setComunicados(resComunicadosAdmin);
      }
      if (Array.isArray(resConveniosAdmin)) {
        setConvenios(resConveniosAdmin);
      }
      if (resMetricas) {
        setMetricas(resMetricas);
      }
    } catch (error) {
      console.error("Error cargando datos administrativos:", error);
    }
  }, [isAdmin]);

  const recargarTodo = useCallback(async () => {
    await cargarDatosPublicos();
    if (isAdmin) {
      await cargarDatosAdmin();
    }
  }, [cargarDatosPublicos, cargarDatosAdmin, isAdmin]);

  useEffect(() => {
    cargarDatosPublicos();
  }, [cargarDatosPublicos]);

  useEffect(() => {
    if (isAdmin) {
      cargarDatosAdmin();
    }
  }, [isAdmin, cargarDatosAdmin]);

  return {
    comunicados,
    convenios,
    categorias,
    galeria,
    eventosCalendario,
    formatos,
    cajaAhorro,
    metricas,
    cargando,
    recargarTodo,
  };
}
