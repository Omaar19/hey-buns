import { useCallback, useEffect, useRef, useState } from "react";
import { Pedido } from "../types";
import { obtenerMensajeError } from "../utils/errores";

// Carga la lista de pedidos y la vuelve a pedir sola cada pocos segundos
export function usePedidos(cargar: () => Promise<Pedido[]>, intervaloMs = 5000) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Guarda siempre la última función para no reiniciar el temporizador en cada render
  const cargarRef = useRef(cargar);
  cargarRef.current = cargar;

  const recargar = useCallback(async () => {
    try {
      const datos = await cargarRef.current();
      setPedidos(datos);
      setError("");
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
    const temporizador = setInterval(recargar, intervaloMs);
    return () => clearInterval(temporizador);
  }, [recargar, intervaloMs]);

  return { pedidos, cargando, error, recargar };
}
