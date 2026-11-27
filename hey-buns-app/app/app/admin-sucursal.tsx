import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { obtenerMensajeError } from "../src/utils/errores";
import { Sucursal } from "../src/types";

// El admin elige con qué sucursal quiere trabajar antes de ver todo lo demás
export default function AdminSucursal() {
  const { usuario, elegirSucursal, logout } = useAuth();
  const router = useRouter();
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
    router.replace("/admin-inicio");
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Hola, {usuario?.nombre}</Text>
      <Text style={estilos.subtitulo}>¿A qué sucursal quieres entrar?</Text>

      {cargando ? <ActivityIndicator size="large" /> : null}
      {error ? <Text style={estilos.error}>{error}</Text> : null}

      {sucursales.map((s) => (
        <TouchableOpacity key={s.id} style={estilos.boton} onPress={() => elegir(s)}>
          <Text style={estilos.textoBoton}>{s.nombre}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity onPress={logout}>
        <Text style={estilos.salir}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  subtitulo: { fontSize: 18, textAlign: "center", marginBottom: 32 },
  boton: { backgroundColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center", marginBottom: 16 },
  textoBoton: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  error: { textAlign: "center", marginBottom: 16 },
  salir: { textAlign: "center", marginTop: 16, color: "#d35400", fontSize: 16 },
});
