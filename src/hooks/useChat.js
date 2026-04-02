import { useState, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { sendMessage, streamMessage } from '../services/api'

export default function useChat() {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const sessionIdRef = useRef(uuidv4())

  const sessionId = sessionIdRef.current

  function toggleStreaming() {
    setIsStreaming(prev => !prev)
  }

  function clearChat() {
    setMessages([])
    sessionIdRef.current = uuidv4()
  }

  async function sendUserMessage(text) {
    const trimmed = text.trim()
    if (!trimmed) return

    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
      error: false,
    }

    const assistantMsgId = uuidv4()
    const assistantMsg = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      error: false,
    }

    setMessages(prev => [...prev, userMsg, assistantMsg])
    setIsLoading(true)

    try {
      if (isStreaming) {
        await streamMessage(
          sessionIdRef.current,
          trimmed,
          (chunk) => {
            setMessages(prev =>
              prev.map(msg =>
                msg.id === assistantMsgId
                  ? { ...msg, content: msg.content + chunk }
                  : msg
              )
            )
          },
          () => {
            setIsLoading(false)
          },
          (err) => {
            setMessages(prev =>
              prev.map(msg =>
                msg.id === assistantMsgId
                  ? { ...msg, content: err.message || 'Failed to get response', error: true }
                  : msg
              )
            )
            setIsLoading(false)
          }
        )
      } else {
        const data = await sendMessage(sessionIdRef.current, trimmed)
        const content = typeof data === 'string' ? data : data.message || data.content || JSON.stringify(data)
        setMessages(prev =>
          prev.map(msg =>
            msg.id === assistantMsgId
              ? { ...msg, content }
              : msg
          )
        )
        setIsLoading(false)
      }
    } catch (err) {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantMsgId
            ? { ...msg, content: err.message || 'Failed to get response', error: true }
            : msg
        )
      )
      setIsLoading(false)
    }
  }

  return {
    messages,
    isLoading,
    isStreaming,
    sessionId,
    toggleStreaming,
    clearChat,
    sendUserMessage,
  }
}
