import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { colores } from "../theme/tema";
import Texto from "./Texto";

interface Opcion<T> {
  valor: T;
  etiqueta: string;
}

interface Props<T> {
  opciones: Opcion<T>[];
  seleccionado: T;
  onChange: (valor: T) => void;
  // Si es true las opciones se acomodan en varias filas en lugar de deslizarse hacia un lado
  envolver?: boolean;
}

// Botones de opción para filtros y formularios
export default function Chips<T extends string | number | null>({ opciones, seleccionado, onChange, envolver }: Props<T>) {
  const botones = opciones.map((o) => {
    const activo = o.valor === seleccionado;
    return (
      <TouchableOpacity key={String(o.valor)} style={[estilos.chip, activo && estilos.chipActivo]} onPress={() => onChange(o.valor)} activeOpacity={0.8}>
        <Texto v="etiqueta">{o.etiqueta}</Texto>
      </TouchableOpacity>
    );
  });

  if (envolver) return <View style={estilos.envuelto}>{botones}</View>;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila}>
      {botones}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { paddingHorizontal: 16, paddingVertical: 10 },
  envuelto: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  chip: { borderWidth: 2, borderColor: colores.marino, borderRadius: 20, paddingVertical: 5, paddingHorizontal: 14, marginRight: 8, marginBottom: 6, backgroundColor: colores.crema },
  chipActivo: { backgroundColor: colores.cielo },
});
