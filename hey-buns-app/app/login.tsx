import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CampoTexto from "../src/components/CampoTexto";
import Checkerboard from "../src/components/Checkerboard";
import RetroBoton from "../src/components/RetroBoton";
import Sombra from "../src/components/Sombra";
import Texto from "../src/components/Texto";
import { useAuth } from "../src/context/AuthContext";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";

export default function Login() {
  const { login } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);

  const iniciarSesion = async () => {
    if (!correo.includes("@") || password.length === 0) {
      Alert.alert("Datos incompletos", "Escribe tu correo y tu contraseña");
      return;
    }
    try {
      setEnviando(true);
      await login(correo.trim(), password);
      // La guardia de navegación manda a cada rol a su pantalla
    } catch (e) {
      Alert.alert("No se pudo iniciar sesión", obtenerMensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={[estilos.pantalla, { paddingTop: insets.top }]}>
      <View style={estilos.franjaArriba}>
        <Checkerboard alto={14} />
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <View style={estilos.barra}>
          <RetroBoton tam="chico" variante="papel" onPress={() => router.back()}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <MaterialCommunityIcons name="arrow-left" size={14} color={colores.marino} />
              <Texto v="etiqueta">Volver</Texto>
            </View>
          </RetroBoton>
          <View style={estilos.insignia}>
            <Texto v="etiqueta" style={{ fontSize: 11 }}>HEY BUNS STAFF</Texto>
          </View>
        </View>

        <View style={{ alignItems: "center", marginTop: 28 }}>
          <Sombra d={4} radio={16}>
            <View style={estilos.icono}>
              <MaterialCommunityIcons name="chef-hat" size={34} color={colores.marino} />
            </View>
          </Sombra>
          <Texto v="titulo" style={{ fontSize: 26, marginTop: 14 }}>Acceso del personal</Texto>
          <Texto v="suave" style={{ marginTop: 4, marginBottom: 24 }}>Cocina, salón y administración</Texto>
        </View>

        <CampoTexto etiqueta="Correo" value={correo} onChangeText={setCorreo} placeholder="correo@heybuns.com" autoCapitalize="none" keyboardType="email-address" />
        <CampoTexto etiqueta="Contraseña" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry autoCapitalize="none" />

        <RetroBoton titulo="Iniciar sesión" tam="grande" cargando={enviando} onPress={iniciarSesion} style={{ marginTop: 6 }} />
      </ScrollView>

      <View style={estilos.franjaAbajo}>
        <Checkerboard alto={14} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  franjaArriba: { borderBottomWidth: 3, borderBottomColor: colores.marino },
  franjaAbajo: { borderTopWidth: 3, borderTopColor: colores.marino },
  contenido: { padding: 24, flexGrow: 1 },
  barra: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  insignia: { backgroundColor: colores.cielo, borderWidth: 2, borderColor: colores.marino, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 3 },
  icono: { width: 66, height: 66, borderRadius: 16, backgroundColor: colores.cielo, borderWidth: 3, borderColor: colores.marino, alignItems: "center", justifyContent: "center" },
});
