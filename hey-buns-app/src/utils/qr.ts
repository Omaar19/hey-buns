// El QR de cada mesa trae este texto: heybuns://mesa?sucursal=1&mesa=3
export function leerQrMesa(texto: string): { sucursalId: number; mesa: number } | null {
  const partes = /^heybuns:\/\/mesa\?sucursal=(\d+)&mesa=(\d+)$/.exec(texto.trim());
  if (!partes) return null;

  const sucursalId = parseInt(partes[1], 10);
  const mesa = parseInt(partes[2], 10);
  if (sucursalId < 1 || mesa < 1) return null;

  return { sucursalId, mesa };
}
