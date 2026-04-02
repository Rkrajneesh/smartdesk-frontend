import { useRef, useEffect, useState } from 'react'
import useChat from '../hooks/useChat'
import Header from '../components/Header'
import MessageBubble from '../components/MessageBubble'
import TypingIndicator from '../components/TypingIndicator'
import SuggestedQuestions from '../components/SuggestedQuestions'

export default function ChatPage() {
  const { messages, isLoading, isStreaming, sessionId, toggleStreaming, clearChat, sendUserMessage } = useChat()
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading])

  function handleSend() {
    const text = inputText.trim()
    if (!text || isLoading) return
    sendUserMessage(text)
    setInputText('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleInput(e) {
    setInputText(e.target.value)
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
  }

  function handleSuggestionSelect(question) {
    sendUserMessage(question)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        sessionId={sessionId}
        isStreaming={isStreaming}
        onToggleStreaming={toggleStreaming}
        onClearChat={clearChat}
      />

      <div className="flex-1 overflow-y-auto flex flex-col">
        {messages.length === 0 && !isLoading ? (
          <SuggestedQuestions onSelect={handleSuggestionSelect} />
        ) : (
          <div className="flex flex-col py-4 gap-1">
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && messages[messages.length - 1]?.role === 'user' && (
              <TypingIndicator />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
            rows={1}
            disabled={isLoading}
            className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !inputText.trim()}
            className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm text-lg"
            title="Send message"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  )
}
