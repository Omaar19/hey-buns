import { ReactNode } from "react";
import { Pressable } from "react-native";
import { colores } from "../theme/tema";
import Sombra from "./Sombra";

// Botón cuadrado con un ícono (por ejemplo la flecha de regresar)
export default function BotonIcono({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return (
    <Sombra d={2} radio={12} style={{ marginRight: 10 }}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          { width: 38, height: 38, backgroundColor: colores.papel, borderWidth: 2, borderColor: colores.marino, borderRadius: 12, alignItems: "center", justifyContent: "center" },
          pressed ? { transform: [{ translateX: 1 }, { translateY: 1 }] } : null,
        ]}
      >
        {children}
      </Pressable>
    </Sombra>
  );
}
