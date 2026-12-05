import { StyleSheet, View } from "react-native";
import { colores, fuentes } from "../theme/tema";
import { Pedido } from "../types";
import RetroBoton from "./RetroBoton";
import RetroTarjeta from "./RetroTarjeta";
import Texto from "./Texto";

interface Props {
  pedido: Pedido;
  modo: "cocina" | "mesero" | "admin";
  procesando?: boolean;
  onAccion?: () => void;
}

const COLOR_ESTADO: Record<string, string> = {
  Pendiente: colores.ambar,
  Listo: colores.cielo,
  Entregado: colores.hielo,
  Enviado: colores.hielo,
  Cancelado: "#FFD9DC",
};

// Tarjeta de un pedido: el cocinero ve la comanda, el mesero el pedido listo y el admin lo ve completo (sin botón)
export default function PedidoCard({ pedido, modo, procesando, onAccion }: Props) {
  const esLocal = pedido.tipo === "Local";
  const hora = pedido.fechaCreacion.substring(11, 16);
  const destino = esLocal ? `Mesa ${pedido.mesaNumero}` : "A domicilio";
  const textoBoton = modo === "cocina" ? "Terminado" : esLocal ? "Pedido entregado" : "Pedido enviado";

  return (
    <RetroTarjeta interior={{ padding: 16 }}>
      <View style={estilos.fila}>
        <Texto v="retro">#{pedido.id} · {destino}</Texto>
        <Texto v="etiqueta" style={{ opacity: 0.8 }}>{hora}</Texto>
      </View>

      <Texto v="suave" style={{ marginTop: 2, marginBottom: 10 }}>Cliente: {pedido.nombreCliente}</Texto>

      {pedido.detalles.map((d, i) => (
        <Texto key={i} style={estilos.producto}>{d.cantidad} x {d.producto}</Texto>
      ))}

      {pedido.notas ? <Texto v="etiqueta" style={estilos.notas}>Notas: {pedido.notas}</Texto> : null}

      {modo === "mesero" ? (
        <View style={estilos.caja}>
          {esLocal ? (
            <Texto v="etiqueta">Llevar a la mesa {pedido.mesaNumero}</Texto>
          ) : (
            <>
              <Texto v="etiqueta">Entregar al repartidor</Texto>
              <Texto v="suave" style={{ marginTop: 2 }}>{pedido.direccion}</Texto>
              <Texto v="suave">Tel: {pedido.telefono}</Texto>
            </>
          )}
        </View>
      ) : null}

      {modo === "admin" ? (
        <View style={estilos.caja}>
          <View style={[estilos.estado, { backgroundColor: COLOR_ESTADO[pedido.estado] ?? colores.hielo }]}>
            <Texto v="etiqueta">{pedido.estado}</Texto>
          </View>
          {!esLocal ? (
            <>
              <Texto v="suave" style={{ marginTop: 6 }}>{pedido.direccion}</Texto>
              <Texto v="suave">Tel: {pedido.telefono}</Texto>
            </>
          ) : null}
          <Texto v="retro" style={{ marginTop: 6 }}>Total: ${Number(pedido.total).toFixed(2)}</Texto>
        </View>
      ) : null}

      {modo !== "admin" ? (
        <RetroBoton titulo={textoBoton} onPress={onAccion} cargando={procesando} style={{ marginTop: 14 }} />
      ) : null}
    </RetroTarjeta>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  producto: { fontFamily: fuentes.extra, fontSize: 15, marginBottom: 2 },
  notas: { fontStyle: "italic", marginTop: 8 },
  caja: { marginTop: 12, padding: 10, backgroundColor: colores.crema, borderWidth: 2, borderColor: colores.marino, borderRadius: 12 },
  estado: { alignSelf: "flex-start", borderWidth: 2, borderColor: colores.marino, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 },
});
