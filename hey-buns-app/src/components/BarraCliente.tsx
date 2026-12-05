import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCarrito } from "../context/CarritoContext";
import { colores } from "../theme/tema";
import Texto from "./Texto";

type Pestana = "menu" | "carrito";

// Barra de abajo del cliente: Inicio, Menú y Carrito
export default function BarraCliente({ activa }: { activa: Pestana }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cantidadTotal } = useCarrito();

  const Boton = ({ clave, icono, etiqueta, ir }: { clave: string; icono: any; etiqueta: string; ir: () => void }) => {
    const activo = clave === activa;
    return (
      <Pressable
        onPress={ir}
        style={{
          flex: 1,
          alignItems: "center",
          paddingVertical: 4,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: colores.marino,
          backgroundColor: activo ? colores.cielo : colores.crema,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <MaterialCommunityIcons name={icono} size={20} color={colores.marino} />
          {clave === "carrito" ? (
            <View style={{ backgroundColor: colores.cereza, borderRadius: 10, borderWidth: 1, borderColor: colores.marino, paddingHorizontal: 6 }}>
              <Texto v="etiqueta" style={{ color: "#fff", fontSize: 10 }}>{cantidadTotal}</Texto>
            </View>
          ) : null}
        </View>
        <Texto v="etiqueta" style={{ fontSize: 11 }}>{etiqueta}</Texto>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        flexDirection: "row",
        gap: 8,
        backgroundColor: colores.papel,
        borderTopWidth: 3,
        borderTopColor: colores.marino,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: insets.bottom + 8,
      }}
    >
      <Boton clave="inicio" icono="home-outline" etiqueta="Inicio" ir={() => router.replace("/")} />
      <Boton clave="menu" icono="hamburger" etiqueta="Menú" ir={() => activa !== "menu" && router.replace("/menu")} />
      <Boton clave="carrito" icono="cart-outline" etiqueta="Carrito" ir={() => activa !== "carrito" && router.replace("/carrito")} />
    </View>
  );
}
