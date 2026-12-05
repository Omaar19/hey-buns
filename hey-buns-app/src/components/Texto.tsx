import { StyleSheet, Text, TextProps } from "react-native";
import { colores, fuentes } from "../theme/tema";

type Variante = "grande" | "titulo" | "retro" | "cuerpo" | "suave" | "etiqueta" | "boton";

interface Props extends TextProps {
  v?: Variante;
}

// Texto con las fuentes y colores del diseño
export default function Texto({ v = "cuerpo", style, ...resto }: Props) {
  return <Text {...resto} style={[estilos[v], style]} />;
}

const estilos = StyleSheet.create({
  grande: { fontFamily: fuentes.retro, fontSize: 40, color: colores.marino, letterSpacing: -0.5 },
  titulo: { fontFamily: fuentes.retro, fontSize: 22, color: colores.marino },
  retro: { fontFamily: fuentes.retro, fontSize: 18, color: colores.marino },
  cuerpo: { fontFamily: fuentes.semi, fontSize: 14, color: colores.marino },
  suave: { fontFamily: fuentes.semi, fontSize: 13, color: colores.marino, opacity: 0.75 },
  etiqueta: { fontFamily: fuentes.extra, fontSize: 12, color: colores.marino },
  boton: { fontFamily: fuentes.retro, fontSize: 17, color: colores.marino },
});
