// Revisa que el catálogo esté bien antes de publicar: JSON válido, campos completos,
// códigos sin repetir, categorías existentes y fotos presentes.
import { readFileSync, existsSync } from 'node:fs';

const productos = JSON.parse(readFileSync('data/productos.json', 'utf8'));
const categorias = JSON.parse(readFileSync('data/categorias.json', 'utf8'));
const keys = new Set(categorias.map((c) => c.k));
const errores = [];
const vistos = new Set();

for (const [i, p] of productos.entries()) {
  const id = p.c || `fila ${i + 1}`;
  for (const campo of ['c', 'cod', 'cat', 'n', 'img']) if (!p[campo]) errores.push(`${id}: falta "${campo}"`);
  if (vistos.has(p.c)) errores.push(`${id}: código repetido`);
  vistos.add(p.c);
  if (p.cat && !keys.has(p.cat)) errores.push(`${id}: categoría "${p.cat}" no existe en categorias.json`);
  if (p.p != null && (typeof p.p !== 'number' || p.p < 0)) errores.push(`${id}: precio "${p.p}" debe ser un número (ej. 8.95) o null`);
  if (p.a != null && !['fria', 'fc'].includes(p.a)) errores.push(`${id}: "a" debe ser "fria", "fc" o null`);
  if (p.img && !existsSync(p.img)) errores.push(`${id}: no existe la foto ${p.img}`);
}
for (const c of categorias) if (c.ic && !vistos.has(c.ic)) errores.push(`categoría ${c.k}: el ícono ${c.ic} no es un código de productos.json`);

if (errores.length) {
  console.error(`Se encontraron ${errores.length} problemas:\n- ` + errores.join('\n- '));
  process.exit(1);
}
console.log(`Catálogo OK: ${productos.length} productos en ${categorias.length} categorías.`);
