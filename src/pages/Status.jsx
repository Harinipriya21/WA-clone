import { SiWhatsapp } from 'react-icons/si'

export default function Status() {
  return (
    <div className="h-screen grid grid-cols-[3.5rem_20rem_1fr] bg-white dark:bg-[#0b141a]">
      {/* left and middle columns are provided by Chat route normally; this page is just right panel placeholder if used standalone */}
      <div className="col-span-3 grid place-items-center">
        <div className="text-center text-gray-600 dark:text-gray-300">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full grid place-items-center bg-emerald-600/10 text-emerald-500">
            <SiWhatsapp className="text-3xl" />
          </div>
          <div>Click on a contact to view their status updates</div>
          <div className="mt-8 text-xs flex items-center justify-center gap-2 opacity-75">
            <span className="inline-block w-1 h-1 rounded-full bg-gray-400" /> Status updates are end-to-end encrypted
          </div>
        </div>
      </div>
    </div>
  )
}
