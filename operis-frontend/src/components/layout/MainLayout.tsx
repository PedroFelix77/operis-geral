import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function MainLayout() {
    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <div className="ml-[260px] flex flex-col min-h-screen">
                <Topbar />
                <main className="flex-1 mt-16 p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
