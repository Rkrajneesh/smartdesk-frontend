import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export async function sendMessage(sessionId, message) {
  const response = await api.post('/chat', { message }, {
    headers: {
      'Content-Type': 'application/json',
      'X-Session-Id': sessionId,
    },
  })
  return response.data
}

export async function streamMessage(sessionId, message, onChunk, onDone, onError) {
  try {
    const response = await fetch('/api/chat/stream?message=' + encodeURIComponent(message), {
      headers: {
        'X-Session-Id': sessionId,
        'Accept': 'text/event-stream',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        onDone()
        break
      }

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const data = line.slice(5).trim()
          if (data === '[DONE]') {
            onDone()
            return
          }
          if (data) {
            onChunk(data)
          }
        }
      }
    }
  } catch (err) {
    onError(err)
  }
}
