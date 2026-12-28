import type { RouteObject } from 'react-router'
import { RequirePermission } from '@/app/router/guards'
import { UserFormPage } from './pages/UserFormPage'
import { UsersNotFound } from './pages/UsersNotFound'
import { UsersPage } from './pages/UsersPage'

export const usersRoutes: RouteObject = {
  path: 'users',
  element: <RequirePermission permission="users.view" />,
  children: [
    { index: true, element: <UsersPage /> },
    { path: 'nuevo', element: <UserFormPage /> },
    { path: ':id/editar', element: <UserFormPage /> },
    { path: '*', element: <UsersNotFound /> },
  ],
}
