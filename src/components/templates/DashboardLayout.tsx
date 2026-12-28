import { Outlet } from 'react-router'
import { Navbar } from '@/components/organisms/Navbar'
import { Sidebar } from '@/components/organisms/Sidebar'

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-3">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
