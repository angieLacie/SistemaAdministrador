# Permisos por acción en las pantallas

Fecha: 2026-12-30

## Qué cambia
Las pantallas del Administrador respetan las acciones configuradas en Accesos → Configurar por perfil. Antes solo se respetaba el acceso a la pantalla.

## Regla
Una acción **solo se restringe si está definida** en una función activa de la opción (Accesos → Mantenimiento). Si no está definida, queda permitida para todo perfil que entre a la pantalla.
Motivo: `/usuarios` y `/migracion/guias-pendientes` no tienen acciones definidas y a `/notificaciones` le falta Eliminar; un filtro estricto dejaría sin botones incluso al Administrador.

Si no se pueden leer las definiciones (`GET /api/Funciones`), se controlan todas las acciones según lo asignado al perfil.

| Permiso del hook | Acciones requeridas | Controla |
|---|---|---|
| `puedeCrear` | Insertar + Grabar | Nuevo, agregar, asignar, copiar |
| `puedeEditar` | Modificar + Grabar | Editar, cambiar estado/clave/perfil, edición en línea |
| `puedeEliminar` | Eliminar | Eliminar, desasignar |
| `puedeReporte` | Reportes | Exportar Excel/CSV |

Consultar, Buscar, Imprimir y las acciones propias OP1–OP10 no se aplican todavía.
Las rutas de detalle (`/licencias/:id`, etc.) usan los permisos de su propia opción.
Los cambios de permisos se ven al volver a iniciar sesión o recargar la página.

## Archivos base
- `src/helpers/permisos.js`: une definiciones y accesos, resuelve por ruta.
- `src/context/AccesosContext.jsx`: carga accesos (solo de ADM000) y definiciones.
- `src/hooks/usePermisos.js`: hook para las pantallas.

## Fallas corregidas
- **Configurar por perfil:** cambiar una acción justo después de activar la función borraba las demás. Ahora se releen los accesos antes de permitirlo, sin cerrar los módulos desplegados.
- **Mantenimiento:** al editar una función, sus acciones salían en blanco (`iO` en vez de `io`). Los números vacíos se envían como `null`.

## Límite
Es un control de interfaz: oculta botones. Las API no validan el permiso, así que no impide la acción a quien las llame directamente.

## Pantallas cubiertas
Licencias, Licencias Tiendas, Membresías (con detalles y reportes), C4 Sales, Jobs, Usuarios, Reporte de Usuarios, Perfiles, Perfil Tiendas, Empleados, Perfil Vistas, Proyectos (con detalle), Infraestructura, Parámetros, Notificaciones, Indicadores, Guías pendientes, Accesos y la exportación de Precio/Costo Cero, Interfaces, Facturación y Tamaño BD.

Criterios: Anular licencia de tienda y Desactivar proceso de notificación usan Eliminar; Activar/Anular empleado, perfil o usuario usa Modificar; "Actualizar desde SAP" usa Modificar. Copiar y Excel de las tablas dependen de Reportes.

## Verificación
- Reglas de `permisos.js` probadas con casos aislados.
- Simulación con los 79 perfiles activos (solo lectura): ninguno pierde una acción existente. Solo `/sistemas-tienda` queda con acciones apagadas (perfiles 1 y 2) y esa pantalla no tiene acciones.
- Render inicial de las 29 vistas con y sin permisos, sin red: sin errores.
- `vite build`: sin errores.
- Pendiente: prueba en navegador con datos y un perfil restringido.
