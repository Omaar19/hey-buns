import { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colores } from "../theme/tema";
import Texto from "./Texto";

interface Props {
  titulo: string;
  subtitulo?: string;
  izquierda?: ReactNode;
  derecha?: ReactNode;
}

// Encabezado azul cielo con borde marino abajo
export default function Encabezado({ titulo, subtitulo, izquierda, derecha }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: colores.cielo,
        borderBottomWidth: 3,
        borderBottomColor: colores.marino,
        paddingTop: insets.top + 10,
        paddingBottom: 12,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        {izquierda}
        <View style={{ flex: 1 }}>
          <Texto v="titulo">{titulo}</Texto>
          {subtitulo ? <Texto v="etiqueta" style={{ opacity: 0.85 }}>{subtitulo}</Texto> : null}
        </View>
      </View>
      {derecha ? <View style={{ flexDirection: "row", gap: 8, alignItems: "center", marginLeft: 8 }}>{derecha}</View> : null}
    </View>
  );
}
