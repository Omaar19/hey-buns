import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps } from "react";

type NombreIcono = ComponentProps<typeof MaterialCommunityIcons>["name"];

const base = "https://images.unsplash.com/";
const FOTOS = {
  clasica: `${base}photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80`,
  bacon: `${base}photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80`,
  doble: `${base}photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80`,
  papas: `${base}photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80`,
  refresco: `${base}photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80`,
};

export const FOTO_PORTADA = FOTOS.clasica;
export const FOTO_ESPECIAL = FOTOS.bacon;

const quitarAcentos = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Si el producto trae su imagen se usa esa, si no se busca una foto por nombre o por categoría
export function urlImagenProducto(nombre: string, categoria: string, imagenUrl?: string | null): string | null {
  if (imagenUrl && imagenUrl.trim().length > 0) return imagenUrl.trim();

  const n = quitarAcentos(nombre);
  if (n.includes("bacon")) return FOTOS.bacon;
  if (n.includes("doble")) return FOTOS.doble;
  if (n.includes("clasica")) return FOTOS.clasica;
  if (n.includes("papas")) return FOTOS.papas;
  if (n.includes("refresco")) return FOTOS.refresco;

  const c = quitarAcentos(categoria);
  if (c.includes("hamburguesa")) return FOTOS.clasica;
  if (c.includes("complemento")) return FOTOS.papas;
  if (c.includes("bebida")) return FOTOS.refresco;
  return null;
}

export function iconoCategoria(categoria: string): NombreIcono {
  const c = quitarAcentos(categoria);
  if (c.includes("complemento")) return "french-fries";
  if (c.includes("bebida")) return "cup";
  return "hamburger";
}
