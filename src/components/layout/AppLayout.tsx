import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1440px] px-[16px] pt-[20px] pb-[56px] sm:px-[24px] lg:px-[40px] lg:pt-[28px] lg:pb-[80px] xl:px-[60px]">
        <Outlet />
      </main>
    </div>
  )
}
