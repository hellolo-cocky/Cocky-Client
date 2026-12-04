import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1440px] px-[60px] pt-[36px] pb-[60px]">
        <Outlet />
      </main>
    </div>
  )
}
