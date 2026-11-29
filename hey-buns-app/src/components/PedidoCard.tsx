import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Pedido } from "../types";

interface Props {
  pedido: Pedido;
  modo: "cocina" | "mesero";
  procesando: boolean;
  onAccion: () => void;
}

// Tarjeta de un pedido, la usan el cocinero (comanda) y el mesero (pedido listo)
export default function PedidoCard({ pedido, modo, procesando, onAccion }: Props) {
  const esLocal = pedido.tipo === "Local";
  const hora = pedido.fechaCreacion.substring(11, 16);
  const destino = esLocal ? `Mesa ${pedido.mesaNumero}` : "A domicilio";
  const textoBoton = modo === "cocina" ? "Terminado" : esLocal ? "Pedido entregado" : "Pedido enviado";

  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.fila}>
        <Text style={estilos.titulo}>
          #{pedido.id} · {destino}
        </Text>
        <Text style={estilos.hora}>{hora}</Text>
      </View>

      <Text style={estilos.cliente}>Cliente: {pedido.nombreCliente}</Text>

      {pedido.detalles.map((d, i) => (
        <Text key={i} style={estilos.producto}>
          {d.cantidad} x {d.producto}
        </Text>
      ))}

      {pedido.notas ? <Text style={estilos.notas}>Notas: {pedido.notas}</Text> : null}

      {modo === "mesero" ? (
        <View style={estilos.entrega}>
          {esLocal ? (
            <Text style={estilos.entregaTexto}>Llevar a la mesa {pedido.mesaNumero}</Text>
          ) : (
            <>
              <Text style={estilos.entregaTexto}>Entregar al repartidor</Text>
              <Text>{pedido.direccion}</Text>
              <Text>Tel: {pedido.telefono}</Text>
            </>
          )}
        </View>
      ) : null}

      <TouchableOpacity style={estilos.boton} onPress={onAccion} disabled={procesando}>
        {procesando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>{textoBoton}</Text>}
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { borderWidth: 1, borderColor: "#999", borderRadius: 6, padding: 12, marginHorizontal: 16, marginBottom: 12, backgroundColor: "#fff" },
  fila: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  titulo: { fontSize: 20, fontWeight: "bold" },
  hora: { fontSize: 16, color: "#666" },
  cliente: { fontSize: 15, marginBottom: 8 },
  producto: { fontSize: 17, marginBottom: 2 },
  notas: { fontStyle: "italic", marginTop: 6 },
  entrega: { marginTop: 10, padding: 8, backgroundColor: "#f3f3f3", borderRadius: 4 },
  entregaTexto: { fontWeight: "bold", marginBottom: 2 },
  boton: { backgroundColor: "#d35400", padding: 12, borderRadius: 6, alignItems: "center", marginTop: 12 },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
