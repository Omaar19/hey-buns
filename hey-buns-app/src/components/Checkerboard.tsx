import { View } from "react-native";
import { colores } from "../theme/tema";

// Franja de cuadritos (ajedrez) en azul cielo y crema
export default function Checkerboard({ alto = 16, claro = colores.crema, oscuro = colores.cielo }: { alto?: number; claro?: string; oscuro?: string }) {
  const lado = alto / 2;
  const columnas = 80;
  return (
    <View style={{ height: alto, overflow: "hidden", backgroundColor: claro }}>
      {[0, 1].map((fila) => (
        <View key={fila} style={{ flexDirection: "row", height: lado, width: lado * columnas }}>
          {Array.from({ length: columnas }).map((_, col) => (
            <View key={col} style={{ width: lado, height: lado, backgroundColor: (col + fila) % 2 === 0 ? oscuro : claro }} />
          ))}
        </View>
      ))}
    </View>
  );
}
