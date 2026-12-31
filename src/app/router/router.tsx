import { createBrowserRouter } from 'react-router'
import { StatusPage } from '@/components/organisms/StatusPage'
import { AuthLayout } from '@/components/templates/AuthLayout'
import { DashboardLayout } from '@/components/templates/DashboardLayout'
import { PublicLayout } from '@/components/templates/PublicLayout'
import { appConfig } from '@/config/app'
import { LoginPage } from '@/modules/auth/pages/LoginPage'
import { RecoverPage } from '@/modules/auth/pages/RecoverPage'
import { RegisterPage } from '@/modules/auth/pages/RegisterPage'
import { BookingsPage } from '@/modules/bookings/pages/BookingsPage'
import { AdvancedPage } from '@/modules/business/pages/AdvancedPage'
import { BusinessPage } from '@/modules/business/pages/BusinessPage'
import { CreditsPage } from '@/modules/credits/pages/CreditsPage'
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage'
import { InventoryPage } from '@/modules/inventory/pages/InventoryPage'
import { PurchaseFormPage } from '@/modules/inventory/pages/PurchaseFormPage'
import { PurchasesPage } from '@/modules/inventory/pages/PurchasesPage'
import { SuppliersPage } from '@/modules/inventory/pages/SuppliersPage'
import { LandingPage } from '@/modules/landing/pages/LandingPage'
import { CategoriesPage } from '@/modules/products/pages/CategoriesPage'
import { ProductsPage } from '@/modules/products/pages/ProductsPage'
import { ProfilePage } from '@/modules/profile/pages/ProfilePage'
import { CashPage } from '@/modules/reports/pages/CashPage'
import { ClosingPage } from '@/modules/reports/pages/ClosingPage'
import { ReportsPage } from '@/modules/reports/pages/ReportsPage'
import { RolesPage } from '@/modules/roles/pages/RolesPage'
import { ResetsPage } from '@/modules/recovery/ResetsPage'
import { SalesPage } from '@/modules/sales/pages/SalesPage'
import { SellPage } from '@/modules/sales/pages/SellPage'
import { usersRoutes } from '@/modules/users/routes'
import { RequireAuth, RequirePermission, Start } from './guards'

const notFound = <StatusPage code="404" title="Página no encontrada" message="La dirección que buscas no existe." />

export const router = createBrowserRouter([
  {
    errorElement: <StatusPage code="Error" title="Algo salió mal" message="Recarga la página o vuelve al inicio." />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', element: <Start><LandingPage /></Start> },
          { path: '*', element: notFound },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          ...(appConfig.publicRegistration ? [{ path: '/registro', element: <RegisterPage /> }] : []),
          // Se activa con appConfig.passwordRecovery
          ...(appConfig.passwordRecovery ? [{ path: '/recuperar', element: <RecoverPage /> }] : []),
        ],
      },
      {
        path: '/app',
        element: <RequireAuth />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: 'perfil', element: <ProfilePage /> },
              {
                element: <RequirePermission permission="sales.manage" />,
                children: [
                  { path: 'vender', element: <SellPage /> },
                  { path: 'ventas', element: <SalesPage /> },
                  { path: 'reservas', element: <BookingsPage /> },
                  { path: 'fiados', element: <CreditsPage /> },
                  { path: 'caja', element: <CashPage /> },
                  { path: 'caja/:date', element: <ClosingPage /> },
                  { path: 'reportes', element: <ReportsPage /> },
                ],
              },
              {
                element: <RequirePermission permission="inventory.manage" />,
                children: [
                  { path: 'inventario', element: <InventoryPage /> },
                  { path: 'compras', element: <PurchasesPage /> },
                  { path: 'compras/nueva', element: <PurchaseFormPage /> },
                  { path: 'compras/:id/editar', element: <PurchaseFormPage /> },
                  { path: 'proveedores', element: <SuppliersPage /> },
                ],
              },
              { element: <RequirePermission permission="products.view" />, children: [{ path: 'productos', element: <ProductsPage /> }] },
              { element: <RequirePermission permission="products.manage" />, children: [{ path: 'categorias', element: <CategoriesPage /> }] },
              { element: <RequirePermission permission="business.manage" />, children: [{ path: 'negocio', element: <BusinessPage /> }] },
              { element: <RequirePermission permission="backup.manage" />, children: [{ path: 'avanzado', element: <AdvancedPage /> }] },
              { element: <RequirePermission permission="roles.view" />, children: [{ path: 'roles', element: <RolesPage /> }] },
              { element: <RequirePermission permission="resets.manage" />, children: [{ path: 'solicitudes', element: <ResetsPage /> }] },
              usersRoutes,
              {
                path: '*',
                element: <StatusPage code="404" title="Página no encontrada" message="Esa sección del panel no existe." backTo="/app" backLabel="Volver al panel" />,
              },
            ],
          },
        ],
      },
    ],
  },
], {
  // Subcarpeta del sitio publicado (en desarrollo es "/").
  basename: import.meta.env.BASE_URL.replace(/(.)\/$/, '$1'),
})
