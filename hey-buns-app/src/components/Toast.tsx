import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colores } from "../theme/tema";
import PopIn from "./PopIn";
import Sombra from "./Sombra";
import Texto from "./Texto";

const ToastContext = createContext<{ mostrar: (texto: string) => void }>({ mostrar: () => {} });

export const useToast = () => useContext(ToastContext);

// Aviso flotante retro que se quita solo
export function ToastProvider({ children }: { children: ReactNode }) {
  const [texto, setTexto] = useState<string | null>(null);
  const [contador, setContador] = useState(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const mostrar = useCallback((t: string) => {
    setTexto(t);
    setContador((c) => c + 1);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setTexto(null), 2400);
  }, []);

  return (
    <ToastContext.Provider value={{ mostrar }}>
      {children}
      {texto ? (
        <View pointerEvents="none" style={{ position: "absolute", top: insets.top + 12, left: 16, right: 16, alignItems: "center" }}>
          <PopIn key={contador}>
            <Sombra d={4} radio={16}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: colores.papel,
                  borderWidth: 3,
                  borderColor: colores.marino,
                  borderRadius: 16,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                }}
              >
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colores.cielo, borderWidth: 2, borderColor: colores.marino, alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name="check" size={14} color={colores.marino} />
                </View>
                <Texto v="etiqueta" style={{ flexShrink: 1 }}>{texto}</Texto>
              </View>
            </Sombra>
          </PopIn>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}
