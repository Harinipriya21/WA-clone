import { useEffect, useRef } from 'react'

export default function CallModal({ open, kind = 'audio', localStream, remoteStream, onClose, incoming }) {
  const localRef = useRef(null)
  const remoteRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const lv = localRef.current
    const rv = remoteRef.current
    if (lv && localStream) {
      lv.srcObject = localStream
    }
    if (rv && remoteStream) {
      rv.srcObject = remoteStream
    }
  }, [open, localStream, remoteStream])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-gray-900 text-white rounded-lg overflow-hidden shadow-xl">
        <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
          <div className="font-semibold text-sm">{kind === 'video' ? 'Video Call' : 'Voice Call'} {incoming ? '(Incoming...)' : ''}</div>
          <button onClick={onClose} className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-sm">End</button>
        </div>
        <div className={`p-4 grid ${kind === 'video' ? 'grid-cols-2 gap-3' : ''}`}>
          {kind === 'video' ? (
            <>
              <video ref={remoteRef} autoPlay playsInline className="w-full h-64 bg-black rounded" />
              <video ref={localRef} autoPlay playsInline muted className="w-full h-64 bg-black rounded" />
            </>
          ) : (
            <div className="h-48 grid place-items-center text-center text-white/80">
              <div>Connected. Speaking...</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
