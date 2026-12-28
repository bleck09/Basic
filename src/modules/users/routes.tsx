import type { RouteObject } from 'react-router'
import { RequirePermission } from '@/app/router/guards'
import { UsersNotFound } from './pages/UsersNotFound'
import { UsersPage } from './pages/UsersPage'

export const usersRoutes: RouteObject = {
  path: 'users',
  element: <RequirePermission permission="users.view" />,
  children: [
    { index: true, element: <UsersPage /> },
    { path: '*', element: <UsersNotFound /> },
  ],
}
