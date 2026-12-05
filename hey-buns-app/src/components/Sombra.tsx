import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { colores } from "../theme/tema";

interface Props {
  d?: number;
  radio?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

// Sombra dura desplazada (estilo impresión vintage): una caja azul marino detrás del contenido
export default function Sombra({ d = 4, radio = 16, color = colores.marino, style, children }: Props) {
  return (
    <View style={[{ paddingRight: d, paddingBottom: d }, style]}>
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: d, left: d, right: 0, bottom: 0, backgroundColor: color, borderRadius: radio }}
      />
      {children}
    </View>
  );
}
