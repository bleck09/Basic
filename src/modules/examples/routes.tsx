import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import { RequirePermission } from '@/app/router/guards'
import { appConfig } from '@/config/app'
import type { MenuItem } from '@/config/menu'
import { ExamplePage } from './ExamplePage'
import { examples } from './menu'
import { ProjectDetailPage } from './projects/ProjectDetailPage'
import { ProjectsPage } from './projects/ProjectsPage'
import { NewSalePage } from './sales/NewSalePage'
import { SalesHistoryPage } from './sales/SalesHistoryPage'

// Ejemplos que ya tienen pantalla; el resto muestra "En construcción".
const built: Record<string, ReactNode> = {
  '/app/proyectos': <ProjectsPage />,
  '/app/ventas/nueva': <NewSalePage />,
  '/app/ventas/historial': <SalesHistoryPage />,
}

const pages = (Object.values(examples) as MenuItem[]).flatMap((item) =>
  (item.children ?? [item]).map((page) => ({
    path: page.to.replace('/app/', ''),
    element: built[page.to] ?? <ExamplePage key={page.to} title={page.label} icon={item.icon} />,
  })),
)

export const exampleRoutes: RouteObject = {
  element: <RequirePermission permission="examples.view" />,
  children: appConfig.showExamples ? [...pages, { path: 'proyectos/:id', element: <ProjectDetailPage /> }] : [],
}
