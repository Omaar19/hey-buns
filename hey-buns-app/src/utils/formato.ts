// Muestra un número como dinero, por ejemplo 79 -> $79.00
export const dinero = (n: number) => `$${Number(n).toFixed(2)}`;
