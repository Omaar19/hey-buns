import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { colores } from "../theme/tema";
import Sombra from "./Sombra";

interface Props {
  children: ReactNode;
  d?: number;
  radio?: number;
  fondo?: string;
  style?: StyleProp<ViewStyle>; // estilo de afuera (márgenes)
  interior?: StyleProp<ViewStyle>; // estilo de adentro (relleno)
}

// Tarjeta crema con borde marino y sombra dura
export default function RetroTarjeta({ children, d = 4, radio = 16, fondo = colores.papel, style, interior }: Props) {
  return (
    <Sombra d={d} radio={radio} style={style}>
      <View style={[{ backgroundColor: fondo, borderWidth: 2, borderColor: colores.marino, borderRadius: radio, padding: 14 }, interior]}>
        {children}
      </View>
    </Sombra>
  );
}
