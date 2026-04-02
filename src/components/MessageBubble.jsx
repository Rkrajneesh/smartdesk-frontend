import { useEffect, useRef } from 'react'

function formatTime(date) {
  const d = date instanceof Date ? date : new Date(date)
  const h = d.getHours().toString().padStart(2, '0')
  const m = d.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

export default function MessageBubble({ message }) {
  const { role, content, timestamp, error } = message
  const isUser = role === 'user'
  const bubbleRef = useRef(null)

  useEffect(() => {
    if (bubbleRef.current) {
      bubbleRef.current.style.opacity = '0'
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (bubbleRef.current) {
            bubbleRef.current.style.transition = 'opacity 0.3s ease'
            bubbleRef.current.style.opacity = '1'
          }
        })
      })
    }
  }, [])

  if (isUser) {
    return (
      <div ref={bubbleRef} className="flex flex-col items-end px-4 py-1">
        <div
          className={`max-w-xs md:max-w-md bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm ${
            error ? 'bg-red-500' : 'bg-blue-600'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{content}</p>
        </div>
        <span className="text-xs text-gray-400 mt-1 mr-1">{formatTime(timestamp)}</span>
      </div>
    )
  }

  return (
    <div ref={bubbleRef} className="flex items-start gap-3 px-4 py-1">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm">
        🤖
      </div>
      <div className="flex flex-col items-start">
        <div
          className={`max-w-xs md:max-w-md rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm ${
            error
              ? 'bg-white border border-red-300 text-red-600'
              : 'bg-white border border-gray-200 text-gray-800'
          }`}
        >
          {error ? (
            <p className="text-sm text-red-500">Failed to get response</p>
          ) : (
            <p className="text-sm whitespace-pre-wrap break-words">
              {content || <span className="text-gray-400 italic">Thinking...</span>}
            </p>
          )}
        </div>
        <span className="text-xs text-gray-400 mt-1 ml-1">{formatTime(timestamp)}</span>
      </div>
    </div>
  )
}
