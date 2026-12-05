import { useState } from "react";
import { Image, StyleProp, View, ViewStyle } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colores } from "../theme/tema";
import { iconoCategoria, urlImagenProducto } from "../utils/imagenes";

interface Props {
  nombre: string;
  categoria: string;
  imagenUrl?: string | null;
  tam: number;
  style?: StyleProp<ViewStyle>;
}

// Foto del producto, si no hay internet o no hay foto se muestra un ícono
export default function ProductoImagen({ nombre, categoria, imagenUrl, tam, style }: Props) {
  const [fallo, setFallo] = useState(false);
  const uri = urlImagenProducto(nombre, categoria, imagenUrl);
  const caja: ViewStyle = {
    width: tam,
    height: tam,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colores.marino,
    backgroundColor: colores.hielo,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  };

  if (!uri || fallo) {
    return (
      <View style={[caja, style]}>
        <MaterialCommunityIcons name={iconoCategoria(categoria)} size={tam * 0.5} color={colores.marino} />
      </View>
    );
  }

  return (
    <View style={[caja, style]}>
      <Image source={{ uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" onError={() => setFallo(true)} />
    </View>
  );
}
