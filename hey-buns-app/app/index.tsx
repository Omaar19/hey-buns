import { Image, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Checkerboard from "../src/components/Checkerboard";
import Mascota from "../src/components/Mascota";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Sombra from "../src/components/Sombra";
import Texto from "../src/components/Texto";
import { colores } from "../src/theme/tema";
import { FOTO_PORTADA } from "../src/utils/imagenes";

export default function Bienvenida() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[estilos.pantalla, { paddingTop: insets.top }]}>
      <View style={estilos.franjaArriba}>
        <Checkerboard />
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} showsVerticalScrollIndicator={false}>
        <Sombra d={2} radio={20} style={{ marginBottom: 10 }}>
          <View style={estilos.insignia}>
            <View style={estilos.punto} />
            <Texto v="etiqueta" style={{ fontSize: 11, letterSpacing: 1 }}>RETRO DINER · BURGERS & MILKSHAKES</Texto>
          </View>
        </Sombra>

        <Mascota tam={130} />

        <Texto v="grande" style={estilos.titulo}>HEY BUNS</Texto>
        <Texto v="suave" style={estilos.frase}>
          ¡Recién salidas de la plancha! Hamburguesas jugosas, papas doradas y sabor de diner clásico.
        </Texto>

        <RetroTarjeta style={{ alignSelf: "stretch", marginTop: 16 }} interior={{ padding: 8 }}>
          <View style={estilos.foto}>
            <Image source={{ uri: FOTO_PORTADA }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            <View style={estilos.fotoPie}>
              <Texto v="retro" style={{ color: colores.papel, fontSize: 14 }}>Servicio diario</Texto>
              <View style={estilos.pildora}>
                <Texto v="etiqueta" style={{ fontSize: 10 }}>★ RECIÉN HECHO</Texto>
              </View>
            </View>
          </View>
        </RetroTarjeta>

        <View style={{ alignSelf: "stretch", marginTop: 20, gap: 12 }}>
          <RetroBoton variante="cielo" tam="grande" onPress={() => router.push("/pedir")}>
            <View style={estilos.botonFila}>
              <View style={estilos.botonIcono}>
                <MaterialCommunityIcons name="hamburger" size={24} color={colores.marino} />
              </View>
              <Texto v="boton" style={{ fontSize: 22, flex: 1 }}>Pedir</Texto>
              <MaterialCommunityIcons name="arrow-right" size={22} color={colores.marino} />
            </View>
          </RetroBoton>

          <RetroBoton variante="papel" tam="grande" onPress={() => router.push("/login")}>
            <View style={estilos.botonFila}>
              <View style={[estilos.botonIcono, { backgroundColor: colores.hielo }]}>
                <MaterialCommunityIcons name="chef-hat" size={22} color={colores.marino} />
              </View>
              <Texto v="boton" style={{ fontSize: 19, flex: 1 }}>Iniciar sesión</Texto>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colores.marino} />
            </View>
          </RetroBoton>
        </View>
      </ScrollView>

      <View style={estilos.franjaAbajo}>
        <Checkerboard />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  franjaArriba: { borderBottomWidth: 3, borderBottomColor: colores.marino },
  franjaAbajo: { borderTopWidth: 3, borderTopColor: colores.marino },
  contenido: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24, paddingVertical: 20 },
  insignia: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colores.papel, borderWidth: 2, borderColor: colores.marino, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colores.cereza, borderWidth: 1, borderColor: colores.marino },
  titulo: { fontSize: 48, marginTop: 4, textShadowColor: colores.cielo, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  frase: { textAlign: "center", marginTop: 8, maxWidth: 290 },
  foto: { height: 112, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: colores.marino, backgroundColor: colores.hielo },
  fotoPie: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, backgroundColor: "rgba(22,50,79,0.78)" },
  pildora: { backgroundColor: colores.ambar, borderWidth: 1, borderColor: colores.marino, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 1 },
  botonFila: { flexDirection: "row", alignItems: "center", gap: 12 },
  botonIcono: { width: 40, height: 40, borderRadius: 12, backgroundColor: colores.papel, borderWidth: 2, borderColor: colores.marino, alignItems: "center", justifyContent: "center" },
});
