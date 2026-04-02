# AI Customer Support Agent — Frontend

> A modern React 18 chat interface for the AI Customer Support Agent backend, built with **Vite**, **Tailwind CSS**, and **Axios** — featuring real-time streaming, suggested questions, session memory, and a clean chat UI.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18.x | UI component framework |
| Vite | 5.x | Build tool + dev server |
| Tailwind CSS | 3.x | Utility-first styling |
| Axios | 1.x | HTTP client for REST API |
| uuid | 9.x | Session ID generation |
| Fetch API | Native | SSE streaming responses |

---

## Features

- **Chat interface** — Clean message bubbles with timestamps, user/assistant differentiation
- **SSE Streaming** — Token-by-token streaming responses via `EventSource` / `fetch`
- **Suggested questions** — 6 clickable chips on empty state for quick testing
- **Typing indicator** — Animated bouncing dots while waiting for response
- **Session memory** — UUID session ID persisted per browser session
- **Stream toggle** — Switch between full JSON response and streaming mode
- **Multi-turn context** — Conversation history maintained via Redis on the backend
- **Error handling** — Network errors shown inline with retry messaging
- **Auto-scroll** — Chat area auto-scrolls to latest message
- **Keyboard shortcut** — Enter to send, Shift+Enter for new line

---

## Project Structure

```
src/
├── services/
│   └── api.js                   # Axios instance + sendMessage + streamMessage
├── hooks/
│   └── useChat.js               # All chat state, session management, streaming logic
├── components/
│   ├── Header.jsx               # App title, online status, session ID, controls
│   ├── MessageBubble.jsx        # Individual message with role, timestamp, error state
│   ├── TypingIndicator.jsx      # Animated three-dot loading indicator
│   └── SuggestedQuestions.jsx  # Clickable chips shown on empty chat
├── pages/
│   └── ChatPage.jsx             # Main layout — header, messages, input bar
├── App.jsx                      # Root component
├── main.jsx                     # Vite entry point
└── index.css                    # Tailwind directives + Inter font import

vite.config.js                   # Proxy /api → http://localhost:8080
tailwind.config.js               # Content paths
package.json                     # Dependencies
```

---

## Prerequisites

- Node.js 18 or higher
- npm 9+
- Backend running on `http://localhost:8080`

---

## Getting Started

### 1. Navigate to the frontend folder

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

> The Vite proxy forwards all `/api` requests to `http://localhost:8080` — no CORS configuration needed in development.

---

## Environment

No `.env` file is needed for development. The Vite proxy handles the backend URL.

For production builds, set the backend URL in `vite.config.js`:

```js
server: {
  proxy: {
    '/api': {
      target: 'http://your-backend-url.com',
      changeOrigin: true,
    }
  }
}
```

---

## Component Reference

### `useChat.js` — Custom Hook

All chat logic lives here. Returns:

| Property | Type | Description |
|---|---|---|
| `messages` | `Message[]` | Array of chat messages |
| `isLoading` | `boolean` | True while waiting for response |
| `isStreaming` | `boolean` | Streaming mode toggle state |
| `sessionId` | `string` | UUID for current session |
| `sendUserMessage(text)` | `function` | Send a message (handles stream/sync) |
| `toggleStreaming()` | `function` | Toggle between stream and sync mode |
| `clearChat()` | `function` | Reset messages and generate new session |

**Message object shape:**

```js
{
  id: "uuid",
  role: "user" | "assistant",
  content: "Message text here",
  timestamp: Date,
  error: false
}
```

---

### `api.js` — API Service

```js
// Standard JSON response
sendMessage(sessionId, message)
// → POST /api/chat
// → Returns { message, sessionId }

// Streaming via fetch ReadableStream
streamMessage(sessionId, message, onChunk, onDone, onError)
// → GET /api/chat/stream?message=...
// → Calls onChunk(token) for each token
// → Calls onDone() when [DONE] received
// → Calls onError(err) on failure
```

---

### `Header.jsx`

| Prop | Type | Description |
|---|---|---|
| `sessionId` | `string` | Displayed as first 8 characters |
| `isStreaming` | `boolean` | Controls Stream ON/OFF button color |
| `onToggleStreaming` | `function` | Called when stream toggle is clicked |
| `onClearChat` | `function` | Called when clear button is clicked |

---

### `MessageBubble.jsx`

| Prop | Type | Description |
|---|---|---|
| `message` | `Message` | The message object to render |

- User messages: right-aligned, blue background
- Assistant messages: left-aligned, white background with border
- Error state: red border with failure message
- Timestamps shown in `HH:mm` format below each bubble

---

### `SuggestedQuestions.jsx`

Renders 6 suggestion chips when `messages` array is empty. Hidden once the conversation starts.

| Prop | Type | Description |
|---|---|---|
| `onSelect` | `function` | Called with the question string when a chip is clicked |

**Default suggestions:**
- What is the status of my order ORD-001?
- What is your return policy?
- I want to cancel order ORD-002
- What payment methods do you accept?
- I received a damaged product in order ORD-003
- I want to speak to a human agent

---

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint with ESLint
npm run lint
```

---

## Vite Proxy Configuration

The proxy in `vite.config.js` avoids CORS issues during development:

```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

All requests to `/api/*` from the frontend are forwarded to the Spring Boot backend transparently.

---

## Streaming vs Standard Mode

The header contains a toggle button to switch between two response modes:

| Mode | Endpoint | Behaviour |
|---|---|---|
| **Standard** | `POST /api/chat` | Waits for full response, renders at once |
| **Streaming** | `GET /api/chat/stream` | Renders tokens as they arrive (like ChatGPT) |

Streaming uses the browser's native `fetch` API with `ReadableStream` to read SSE chunks:

```js
const response = await fetch(`/api/chat/stream?message=${encoded}`, {
  headers: { 'X-Session-Id': sessionId, 'Accept': 'text/event-stream' }
});
const reader = response.body.getReader();
// reads chunks and calls onChunk() for each token
```

---

## Testing the UI

Make sure the backend is running on port 8080, then:

1. Open http://localhost:5173
2. You should see 6 suggestion chips
3. Click **"What is the status of my order ORD-001?"**
4. The agent should respond with the SHIPPED status
5. Click **"What is your return policy?"**
6. The agent should search PgVector and return the FAQ answer
7. Toggle **Stream** in the header and send another message
8. Tokens should appear one by one

---

## Common Issues

| Issue | Cause | Fix |
|---|---|---|
| Blank page on load | Vite build error | Run `npm install` then `npm run dev` again |
| `Network Error` in chat | Backend not running | Start Spring Boot app on port 8080 |
| CORS error in console | Proxy not working | Check `vite.config.js` proxy config matches backend port |
| Suggestions not showing | Messages state not empty | Click the clear button in the header to reset |
| Stream toggle does nothing | SSE endpoint error | Check backend logs for `/api/chat/stream` errors |
| Session not persisting | New tab opened | Each tab gets its own UUID session — by design |

---

## Production Build

```bash
npm run build
```

Output goes to `dist/`. Serve it with any static file server:

```bash
# Using serve
npx serve dist

# Using nginx (example config)
location / {
  root /var/www/frontend/dist;
  try_files $uri $uri/ /index.html;
}

location /api {
  proxy_pass http://localhost:8080;
}
```

---

## Future Improvements

- [ ] Persist chat history in `localStorage` across page refreshes
- [ ] Dark mode toggle
- [ ] Message copy button
- [ ] Markdown rendering for assistant responses
- [ ] File upload support for document Q&A
- [ ] Mobile PWA support with offline indicator
- [ ] Typing animation on streaming messages
- [ ] Sound notification on new message

---

## Related

- [Backend README](../README.md) — Spring Boot setup, API docs, Docker
- [Full Documentation](../docs/AI-Support-Agent-Documentation.docx) — Complete technical docs

---

## License

MIT License — free to use for portfolio and learning purposes.