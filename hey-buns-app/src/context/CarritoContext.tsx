import { createContext, ReactNode, useContext, useState } from "react";
import { Producto } from "../types";

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

interface SucursalElegida {
  id: number;
  nombre: string;
}

interface CarritoContextType {
  sucursal: SucursalElegida | null;
  items: ItemCarrito[];
  total: number;
  cantidadTotal: number;
  elegirSucursal: (sucursal: SucursalElegida) => void;
  agregar: (producto: Producto) => void;
  cambiarCantidad: (productoId: number, cantidad: number) => void;
  vaciar: () => void;
}

const CarritoContext = createContext<CarritoContextType>(null as any);

export const useCarrito = () => useContext(CarritoContext);

// Guarda la sucursal elegida y lo que el cliente va agregando al pedido
export function CarritoProvider({ children }: { children: ReactNode }) {
  const [sucursal, setSucursal] = useState<SucursalElegida | null>(null);
  const [items, setItems] = useState<ItemCarrito[]>([]);

  const agregar = (producto: Producto) => {
    setItems((actual) => {
      const existente = actual.find((i) => i.producto.id === producto.id);
      if (existente) {
        return actual.map((i) =>
          i.producto.id === producto.id ? { ...i, cantidad: Math.min(i.cantidad + 1, 50) } : i
        );
      }
      return [...actual, { producto, cantidad: 1 }];
    });
  };

  // Si la cantidad llega a 0 se quita el producto
  const cambiarCantidad = (productoId: number, cantidad: number) => {
    setItems((actual) =>
      cantidad <= 0
        ? actual.filter((i) => i.producto.id !== productoId)
        : actual.map((i) => (i.producto.id === productoId ? { ...i, cantidad: Math.min(cantidad, 50) } : i))
    );
  };

  const vaciar = () => setItems([]);

  const total = items.reduce((suma, i) => suma + i.producto.precio * i.cantidad, 0);
  const cantidadTotal = items.reduce((suma, i) => suma + i.cantidad, 0);

  return (
    <CarritoContext.Provider
      value={{ sucursal, items, total, cantidadTotal, elegirSucursal: setSucursal, agregar, cambiarCantidad, vaciar }}
    >
      {children}
    </CarritoContext.Provider>
  );
}
