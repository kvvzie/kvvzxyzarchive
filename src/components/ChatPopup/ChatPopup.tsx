import { useEffect, useRef, useState, memo } from 'react'
import Popup from '../Popup/Popup'
import renameIcon from '../../assets/images/icons/Rename/Rename_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import { playSound } from '../../lib/sounds'
import { emitSiteAnnouncement } from '../../lib/announcement'

import './chatPopup.css'

type Props = {
  variant: PageVariant
}

interface ChatMessage {
  timestamp: number
  nick: string
  message: string
}

function formatTimeAgo(timestamp: number, nowSec: number): string {
  const diff = Math.max(0, nowSec - timestamp)
  if (diff < 60) return `${diff} sec. ago`
  if (diff < 3600) return `${Math.floor(diff / 60)} min. ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
  return `${Math.floor(diff / 86400)} days ago`
}

const ChatPopup = memo(function ChatPopup({ variant }: Props) {
  const messagesRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000))

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const nickFromURL = params.get('nick')
    if (nickFromURL) {
      const cleanNick = nickFromURL
        .replace(/<[^>]*>/g, '')
        .replace(/[\r\n<>]+/g, ' ')
        .trim()
        .slice(0, 40)
      if (cleanNick) {
        localStorage.setItem('chatNick', cleanNick)
      }
      window.history.replaceState({}, document.title, window.location.pathname)
    }
    const chatNickEl = document.getElementById('chatNick') as HTMLInputElement | null
    const stored = localStorage.getItem('chatNick')
    if (chatNickEl && stored) chatNickEl.value = stored
  }, [])

  // Refresh relative "X min. ago" labels locally (zero network requests)
  useEffect(() => {
    const ticker = setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000))
    }, 30000)
    return () => clearInterval(ticker)
  }, [])

  // WebSocket connection with automatic reconnect
  useEffect(() => {
    let closed = false
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let reconnectDelay = 1500

    function connect() {
      if (closed) return
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/chat`)
      wsRef.current = ws

      ws.onopen = () => {
        reconnectDelay = 1500
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'history' && Array.isArray(data.messages)) {
            setMessages(data.messages)
            setNowSec(Math.floor(Date.now() / 1000))
          } else if (data.type === 'message') {
            playSound('chatMsg')
            setMessages((prev) => [
              ...prev,
              {
                timestamp: data.timestamp,
                nick: data.nick,
                message: data.message,
              },
            ])
            setNowSec(Math.floor(Date.now() / 1000))
          } else if (data.type === 'announcement') {
            emitSiteAnnouncement({
              enabled: Boolean(data.enabled),
              revision: typeof data.revision === 'number' ? data.revision : 0,
              code: typeof data.code === 'string' ? data.code : undefined,
            })
          } else if (data.type === 'error' && data.message) {
            alert('error: ' + data.message)
          }
        } catch {
          // ignore malformed messages
        }
      }

      ws.onclose = () => {
        if (closed) return
        reconnectTimer = setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 15000)
          connect()
        }, reconnectDelay)
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    return () => {
      closed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [])

  // Scroll to bottom when messages arrive
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [messages])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nickEl = document.getElementById('chatNick') as HTMLInputElement | null
    const inputEl = document.getElementById('chatInput') as HTMLInputElement | null
    if (!nickEl || !inputEl) return

    const nick = nickEl.value.trim()
    const msg = inputEl.value.trim()
    if (!nick || !msg) return

    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      alert('error: chat reconnecting, try again in a second')
      return
    }

    ws.send(JSON.stringify({ type: 'send', nick, message: msg }))
    inputEl.value = ''
    nickEl.value = ''
  }

  return (
    <Popup
      id="chat"
      title="chat"
      iconSrc={renameIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      nonScalable
      defaultPos={{ bottom: '10%', left: '86.5%', width: '200px', height: '330px' }}
    >
      <div className="chat-body">
        <div
          ref={messagesRef}
          className="chat-messages"
        >
          {messages.map((m, idx) => (
            <div key={`${m.timestamp}-${idx}`}>
              [{formatTimeAgo(m.timestamp, nowSec)}] &lt;{m.nick}&gt;: {m.message}
            </div>
          ))}
        </div>
        <form
          className="chat-form"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            id="chatNick"
            placeholder="your name"
            autoComplete="off"
          />
          <input
            type="text"
            id="chatInput"
            placeholder="your message"
            autoComplete="off"
          />
          <button
            type="submit"
            className="chat-send-btn"
          >
            send
          </button>
        </form>
      </div>
    </Popup>
  )
})

export default ChatPopup
