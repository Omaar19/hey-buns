import { createContext, ReactNode, useContext, useRef, useState } from "react";
import { Producto } from "../types";

export interface ItemCarrito {
  uid: number;
  producto: Producto;
  cantidad: number;
  nota: string;
}

interface SucursalElegida {
  id: number;
  nombre: string;
}

interface CarritoContextType {
  sucursal: SucursalElegida | null;
  // Si hay mesa, el pedido es en el local, si es null es a domicilio
  mesaNumero: number | null;
  items: ItemCarrito[];
  total: number;
  cantidadTotal: number;
  elegirSucursal: (sucursal: SucursalElegida) => void;
  elegirMesa: (sucursal: SucursalElegida, mesa: number) => void;
  agregar: (producto: Producto, nota?: string) => void;
  cambiarCantidad: (uid: number, cantidad: number) => void;
  cambiarNota: (uid: number, nota: string) => void;
  vaciar: () => void;
}

const CarritoContext = createContext<CarritoContextType>(null as any);

export const useCarrito = () => useContext(CarritoContext);

// Guarda la sucursal (y la mesa si escaneó el QR) y lo que el cliente va agregando al pedido
export function CarritoProvider({ children }: { children: ReactNode }) {
  const [sucursal, setSucursal] = useState<SucursalElegida | null>(null);
  const [mesaNumero, setMesaNumero] = useState<number | null>(null);
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const siguienteUid = useRef(1);

  // Pedido a domicilio: se elige la sucursal y no hay mesa
  const elegirSucursal = (s: SucursalElegida) => {
    setSucursal(s);
    setMesaNumero(null);
  };

  // Pedido en el local: la sucursal y la mesa vienen del QR
  const elegirMesa = (s: SucursalElegida, mesa: number) => {
    setSucursal(s);
    setMesaNumero(mesa);
  };

  // El mismo producto con la misma nota se suma, con otra nota queda en otra línea
  const agregar = (producto: Producto, nota: string = "") => {
    setItems((actual) => {
      const existente = actual.find((i) => i.producto.id === producto.id && i.nota === nota);
      if (existente) {
        return actual.map((i) => (i.uid === existente.uid ? { ...i, cantidad: Math.min(i.cantidad + 1, 50) } : i));
      }
      return [...actual, { uid: siguienteUid.current++, producto, cantidad: 1, nota }];
    });
  };

  // Si la cantidad llega a 0 se quita el producto
  const cambiarCantidad = (uid: number, cantidad: number) => {
    setItems((actual) =>
      cantidad <= 0
        ? actual.filter((i) => i.uid !== uid)
        : actual.map((i) => (i.uid === uid ? { ...i, cantidad: Math.min(cantidad, 50) } : i))
    );
  };

  const cambiarNota = (uid: number, nota: string) => {
    setItems((actual) => actual.map((i) => (i.uid === uid ? { ...i, nota } : i)));
  };

  const vaciar = () => setItems([]);

  const total = items.reduce((suma, i) => suma + i.producto.precio * i.cantidad, 0);
  const cantidadTotal = items.reduce((suma, i) => suma + i.cantidad, 0);

  return (
    <CarritoContext.Provider
      value={{ sucursal, mesaNumero, items, total, cantidadTotal, elegirSucursal, elegirMesa, agregar, cambiarCantidad, cambiarNota, vaciar }}
    >
      {children}
    </CarritoContext.Provider>
  );
}
