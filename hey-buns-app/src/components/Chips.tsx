import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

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
  const botones = opciones.map((o) => (
    <TouchableOpacity
      key={String(o.valor)}
      style={[estilos.chip, o.valor === seleccionado && estilos.chipActivo]}
      onPress={() => onChange(o.valor)}
    >
      <Text style={[estilos.texto, o.valor === seleccionado && estilos.textoActivo]}>{o.etiqueta}</Text>
    </TouchableOpacity>
  ));

  if (envolver) return <View style={estilos.envuelto}>{botones}</View>;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila}>
      {botones}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { paddingHorizontal: 16, paddingVertical: 8 },
  envuelto: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  chip: { borderWidth: 1, borderColor: "#d35400", borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14, marginRight: 8, marginBottom: 8 },
  chipActivo: { backgroundColor: "#d35400" },
  texto: { color: "#d35400", fontSize: 14, fontWeight: "bold" },
  textoActivo: { color: "#fff" },
});
