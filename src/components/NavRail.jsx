import { useNavigate, useLocation } from 'react-router-dom'
import { FiMessageSquare, FiPhone, FiStar, FiArchive, FiSettings, FiUser, FiMenu } from 'react-icons/fi'
import { SiWhatsapp } from 'react-icons/si'

const Item = ({ active, onClick, children, title }) => (
  <button
    title={title}
    onClick={onClick}
    className={`w-10 h-10 mx-auto my-1 rounded-md grid place-items-center text-[18px] transition-colors ${active ? 'bg-gray-100 dark:bg-[#2a3942] text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a3942]'}`}
  >
    {children}
  </button>
)

export default function NavRail() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const atChats = pathname === '/' || pathname.startsWith('/chat')
  const atStatus = pathname.startsWith('/status')
  const atSettings = pathname.startsWith('/settings')

  return (
    <aside className="w-14 shrink-0 h-screen border-r border-gray-200 dark:border-[#222e35] bg-white dark:bg-[#111b21] flex flex-col">
      <div className="py-2 grid place-items-center">
        <div className="w-10 h-10 rounded-md grid place-items-center text-emerald-500">
          <SiWhatsapp className="text-2xl" />
        </div>
      </div>
      <div className="px-2">
        <Item title="Menu" onClick={()=>{}}><FiMenu /></Item>
      </div>
      <div className="mt-1 flex-1 px-2">
        <Item title="Chats" active={atChats} onClick={()=>navigate('/')}> <FiMessageSquare /> </Item>
        <Item title="Calls" onClick={()=>{ /* TODO: route later */ }}> <FiPhone /> </Item>
        <Item title="Status" active={atStatus} onClick={()=>navigate('/status')}> <div className="relative"><span className="absolute inset-0 rounded-full ring-2 ring-emerald-500/60" /><span className="w-2 h-2 block rounded-full bg-emerald-500" /></div> </Item>
        <div className="mt-4">
          <Item title="Meta AI" onClick={()=>{}}>
            <div className="w-4 h-4 rounded-full bg-blue-500" />
          </Item>
        </div>
      </div>
      <div className="px-2 pb-2">
        <Item title="Starred" onClick={()=>{}}> <FiStar /> </Item>
        <Item title="Archived" onClick={()=>{}}> <FiArchive /> </Item>
        <Item title="Settings" active={atSettings} onClick={()=>navigate('/settings/profile')}> <FiSettings /> </Item>
        <Item title="Profile" onClick={()=>navigate('/settings/profile')}> <FiUser /> </Item>
      </div>
    </aside>
  )
}
