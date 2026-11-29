import * as SecureStore from "expo-secure-store";

const CLAVE = "codigoPedido";

// Guarda en el celular el código del pedido del cliente para que pueda volver a verlo
export const codigoPedido = {
  guardar: (codigo: string) => SecureStore.setItemAsync(CLAVE, codigo),
  obtener: () => SecureStore.getItemAsync(CLAVE),
  borrar: () => SecureStore.deleteItemAsync(CLAVE),
};
