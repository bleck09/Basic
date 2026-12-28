// PANTALLAS DE EJEMPLO para mostrar cómo crecería un sistema.
// Se ocultan todas con appConfig.showExamples = false, o se borra esta carpeta.
import type { MenuItem } from '@/config/menu'

const permission = 'examples.view' as const

export const examples = {
  projects: { section: 'Principal', label: 'Proyectos', to: '/app/proyectos', icon: 'folder', permission },
  alerts: { section: 'Principal', label: 'Notificaciones', short: 'Alertas', to: '/app/notificaciones', icon: 'bell', permission, badge: 12 },
  sales: {
    section: 'Gestión',
    label: 'Ventas',
    to: '/app/ventas',
    icon: 'cart',
    permission,
    children: [
      { label: 'Nueva venta', to: '/app/ventas/nueva' },
      { label: 'Historial', to: '/app/ventas/historial' },
      { label: 'Clientes', to: '/app/ventas/clientes' },
    ],
  },
  inventory: {
    section: 'Gestión',
    label: 'Inventario',
    to: '/app/inventario',
    icon: 'box',
    permission,
    children: [
      { label: 'Productos', to: '/app/inventario/productos' },
      { label: 'Categorías', to: '/app/inventario/categorias' },
    ],
  },
  reports: {
    section: 'Gestión',
    label: 'Reportes',
    to: '/app/reportes',
    icon: 'file',
    permission,
    children: [
      { label: 'De ventas', to: '/app/reportes/ventas' },
      { label: 'De inventario', to: '/app/reportes/inventario' },
    ],
  },
  branches: { section: 'Administración', label: 'Sedes', to: '/app/sedes', icon: 'building', permission },
} satisfies Record<string, MenuItem>
