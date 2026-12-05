import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { colores, fuentes } from "../theme/tema";
import Texto from "./Texto";

interface Props extends TextInputProps {
  etiqueta?: string;
}

// Cuadro de texto con el estilo del diseño (fondo crema y borde marino)
export default function CampoTexto({ etiqueta, style, ...resto }: Props) {
  return (
    <View style={{ marginBottom: 14 }}>
      {etiqueta ? <Texto v="etiqueta" style={{ marginBottom: 4 }}>{etiqueta}</Texto> : null}
      <TextInput placeholderTextColor="rgba(22,50,79,0.45)" {...resto} style={[estilos.input, style]} />
    </View>
  );
}

const estilos = StyleSheet.create({
  input: {
    backgroundColor: colores.crema,
    borderWidth: 2,
    borderColor: colores.marino,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontFamily: fuentes.negrita,
    fontSize: 14,
    color: colores.marino,
  },
});
