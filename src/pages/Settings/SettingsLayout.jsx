import { Link, Outlet, useLocation } from 'react-router-dom'
import { FiUser, FiShield, FiMessageSquare, FiVideo, FiBell, FiPenTool, FiBox, FiCommand, FiHelpCircle } from 'react-icons/fi'

const navItems = [
  { to: '/settings/profile', label: 'General', icon: FiUser },
  { to: '/settings/account', label: 'Account', icon: FiShield },
  { to: '/settings/chats', label: 'Chats', icon: FiMessageSquare },
  { to: '/settings/voice', label: 'Video & voice', icon: FiVideo },
  { to: '/settings/notifications', label: 'Notifications', icon: FiBell },
  { to: '/settings/personalization', label: 'Personalization', icon: FiPenTool },
  { to: '/settings/storage', label: 'Storage', icon: FiBox },
  { to: '/settings/shortcuts', label: 'Shortcuts', icon: FiCommand },
  { to: '/settings/help', label: 'Help', icon: FiHelpCircle },
]

export default function SettingsLayout() {
  const { pathname } = useLocation()
  return (
    <div className="h-full w-full flex bg-gray-100 dark:bg-[#0b141a]">
      <aside className="w-64 border-r border-gray-200 dark:border-[#222e35] bg-white dark:bg-[#111b21] py-3">
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={`flex items-center gap-3 px-3 py-2 rounded-md mx-2 ${pathname===to? 'bg-gray-100 dark:bg-[#2a3942] text-gray-900 dark:text-gray-100':'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a3942]'}`}>
              <Icon />
              <span className="text-sm">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto"></div>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
