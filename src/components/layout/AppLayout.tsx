import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1280px] px-[16px] pt-[24px] pb-[64px] sm:px-[24px] lg:px-[32px] lg:pt-[32px]">
        <Outlet />
      </main>
    </div>
  )
}
