import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useCarrito } from "../src/context/CarritoContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { obtenerMensajeError } from "../src/utils/errores";
import { Sucursal } from "../src/types";

// Paso 1 del pedido a domicilio: elegir la sucursal
export default function Domicilio() {
  const router = useRouter();
  const { elegirSucursal } = useCarrito();
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setSucursales(await sucursalesService.listar());
      } catch (e) {
        setError(obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  const elegir = (s: Sucursal) => {
    elegirSucursal({ id: s.id, nombre: s.nombre });
    router.push("/menu");
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>¿Desde qué sucursal quieres pedir?</Text>

      {cargando ? <ActivityIndicator size="large" /> : null}
      {error ? <Text style={estilos.error}>{error}</Text> : null}

      {sucursales.map((s) => (
        <TouchableOpacity key={s.id} style={estilos.tarjeta} onPress={() => elegir(s)}>
          <Text style={estilos.nombre}>{s.nombre}</Text>
          <Text style={estilos.detalle}>Horario: {s.horario}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={estilos.volver}>Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 32 },
  tarjeta: { borderWidth: 1, borderColor: "#d35400", borderRadius: 6, padding: 16, marginBottom: 16 },
  nombre: { fontSize: 20, fontWeight: "bold" },
  detalle: { fontSize: 15, color: "#666", marginTop: 4 },
  error: { textAlign: "center", marginBottom: 16 },
  volver: { textAlign: "center", marginTop: 16, color: "#d35400", fontSize: 16 },
});
