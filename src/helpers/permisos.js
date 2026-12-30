// Acciones que maneja Accesos.Funciones / Accesos.FuncionesPerfil
export const ACCIONES = ['i', 'm', 'g', 'c', 'e', 'r', 'b', 'p'];

const claveOpcion = (modulo, opcion) => `${modulo}|${opcion}`;

// Agrega a cada acceso `controla`: las acciones definidas en las funciones activas de su opción.
// Si no se pudieron leer las definiciones (null), se controlan todas las acciones.
export const agregarDefiniciones = (accesos, funciones) => {
  if (!Array.isArray(funciones)) {
    return accesos.map(a => ({ ...a, controla: [...ACCIONES] }));
  }
  const definidas = new Map();
  funciones.filter(f => f.estadoOpcion === 'A').forEach(f => {
    const clave = claveOpcion(f.moduloId, f.opcionId);
    const set = definidas.get(clave) ?? new Set();
    ACCIONES.forEach(k => { if (f[`${k}o`]) set.add(k); });
    definidas.set(clave, set);
  });
  return accesos.map(a => ({ ...a, controla: [...(definidas.get(claveOpcion(a.modulo, a.opcion)) ?? [])] }));
};

const coincideRuta = (patron, ruta) => {
  const p = patron.split('/');
  const r = ruta.split('/');
  return p.length === r.length && p.every((x, i) => x.startsWith(':') || x === r[i]);
};

// Une los accesos de la ruta (exacta primero, luego con parámetros /:id).
// Una acción solo se restringe si está definida en la función; si no, queda permitida.
export const resolverPermisos = (accesos, ruta) => {
  const exactos = accesos.filter(a => a.ruta === ruta);
  const filas = exactos.length ? exactos : accesos.filter(a => a.ruta && coincideRuta(a.ruta, ruta));
  if (!filas.length) return null;
  return Object.fromEntries(ACCIONES.map(k => {
    const controlada = filas.some(a => (a.controla ?? ACCIONES).includes(k));
    return [k, !controlada || filas.some(a => !!a[k]) ? 1 : 0];
  }));
};
