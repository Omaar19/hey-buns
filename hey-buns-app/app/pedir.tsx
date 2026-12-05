import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { colores } from "../src/theme/tema";
import { codigoPedido } from "../src/utils/codigoPedido";
import { FOTO_ESPECIAL } from "../src/utils/imagenes";

export default function Pedir() {
  const router = useRouter();
  const [hayPedido, setHayPedido] = useState(false);

  // Si el cliente ya hizo un pedido, puede volver a verlo
  useEffect(() => {
    codigoPedido.obtener().then((codigo) => setHayPedido(!!codigo));
  }, []);

  return (
    <View style={estilos.pantalla}>
      <Encabezado
        titulo="HEY BUNS"
        subtitulo="¿Cómo quieres disfrutar tu orden?"
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <ScrollView contentContainerStyle={estilos.contenido}>
        <RetroTarjeta interior={{ padding: 0, overflow: "hidden" }} style={{ marginBottom: 20 }}>
          <View style={estilos.banner}>
            <Image source={{ uri: FOTO_ESPECIAL }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            <View style={estilos.bannerPie}>
              <Texto v="etiqueta" style={{ color: colores.cielo, fontSize: 10, letterSpacing: 1 }}>ESPECIAL DE LA PLANCHA</Texto>
              <Texto v="retro" style={{ color: colores.papel, fontSize: 18 }}>HAMBURGUESAS RECIÉN HECHAS</Texto>
            </View>
          </View>
        </RetroTarjeta>

        <RetroBoton variante="cielo" tam="grande" onPress={() => router.push("/domicilio")} style={{ marginBottom: 14 }}>
          <View style={estilos.opcion}>
            <MaterialCommunityIcons name="moped" size={34} color={colores.marino} />
            <View style={{ flex: 1 }}>
              <Texto v="boton" style={{ fontSize: 19 }}>Pedir a domicilio</Texto>
              <Texto v="suave">Te lo llevamos a tu casa</Texto>
            </View>
            <MaterialCommunityIcons name="arrow-right" size={22} color={colores.marino} />
          </View>
        </RetroBoton>

        <RetroBoton variante="hielo" tam="grande" onPress={() => router.push("/escanear")} style={{ marginBottom: 14 }}>
          <View style={estilos.opcion}>
            <MaterialCommunityIcons name="qrcode-scan" size={32} color={colores.marino} />
            <View style={{ flex: 1 }}>
              <Texto v="boton" style={{ fontSize: 19 }}>Comer aquí (escanear QR)</Texto>
              <Texto v="suave">Escanea el QR de tu mesa</Texto>
            </View>
            <MaterialCommunityIcons name="arrow-right" size={22} color={colores.marino} />
          </View>
        </RetroBoton>

        {hayPedido ? (
          <RetroBoton variante="ambar" tam="grande" titulo="Ver mi pedido" onPress={() => router.push("/seguimiento")} icono={<MaterialCommunityIcons name="receipt-text-outline" size={22} color={colores.marino} />} />
        ) : null}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  contenido: { padding: 20 },
  banner: { height: 150 },
  bannerPie: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: "rgba(22,50,79,0.78)" },
  opcion: { flexDirection: "row", alignItems: "center", gap: 14 },
});
