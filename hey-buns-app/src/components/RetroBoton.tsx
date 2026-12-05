import { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleProp, View, ViewStyle } from "react-native";
import { colores } from "../theme/tema";
import Texto from "./Texto";
import Sombra from "./Sombra";

type Variante = "cielo" | "papel" | "ambar" | "crema" | "peligro" | "hielo";

const FONDOS: Record<Variante, string> = {
  cielo: colores.cielo,
  papel: colores.papel,
  ambar: colores.ambar,
  crema: colores.crema,
  peligro: colores.papel,
  hielo: colores.hielo,
};

interface Props {
  titulo?: string;
  onPress?: () => void;
  variante?: Variante;
  tam?: "grande" | "normal" | "chico";
  cargando?: boolean;
  deshabilitado?: boolean;
  icono?: ReactNode;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

// Botón retro: borde marino, sombra dura y se "hunde" al tocarlo
export default function RetroBoton({ titulo, onPress, variante = "cielo", tam = "normal", cargando, deshabilitado, icono, children, style }: Props) {
  const chico = tam === "chico";
  const d = chico ? 2 : 4;
  const radio = chico ? 12 : 16;
  const inactivo = deshabilitado || cargando;

  return (
    <Sombra d={d} radio={radio} style={[style, inactivo ? { opacity: 0.5 } : null]}>
      <Pressable
        onPress={onPress}
        disabled={inactivo}
        style={({ pressed }) => [
          {
            backgroundColor: FONDOS[variante],
            borderWidth: chico ? 2 : 3,
            borderColor: colores.marino,
            borderRadius: radio,
            paddingVertical: chico ? 6 : tam === "grande" ? 14 : 11,
            paddingHorizontal: chico ? 10 : 16,
            justifyContent: "center",
          },
          pressed ? { transform: [{ translateX: d / 2 }, { translateY: d / 2 }] } : null,
        ]}
      >
        {cargando ? (
          <ActivityIndicator color={colores.marino} />
        ) : children ? (
          children
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
            {icono}
            <Texto v="boton" style={{ fontSize: chico ? 12 : tam === "grande" ? 19 : 16, color: variante === "peligro" ? colores.cereza : colores.marino }}>
              {titulo}
            </Texto>
          </View>
        )}
      </Pressable>
    </Sombra>
  );
}
