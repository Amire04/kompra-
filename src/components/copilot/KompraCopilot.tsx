import { useState, useRef, useEffect } from 'react'
import { Bot, Send, Loader2, ChevronDown } from 'lucide-react'
import { askCopilot } from '../../lib/anthropic'
import type { Counterparty } from '../../lib/types'

interface Message {
  role: 'user' | 'assistant'
  text: string
}

const QUICK_QUESTIONS = [
  'Почему такой уровень риска?',
  'Стоит ли заключать договор?',
  'Что запросить у контрагента?',
]

interface Props {
  counterparty: Counterparty
}

export default function KompraCopilot({ counterparty }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text: string) {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const reply = await askCopilot(counterparty, text)
      setMessages(prev => [...prev, { role: 'assistant', text: reply }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-red-700 to-red-800 text-white w-full"
      >
        <div className="flex items-center gap-2">
          <Bot size={18} />
          <span className="font-semibold text-sm">Kompra Copilot</span>
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">AI</span>
        </div>
        <ChevronDown size={16} className={`transition-transform ${collapsed ? '-rotate-90' : ''}`} />
      </button>

      {!collapsed && (
        <>
          {/* Quick questions */}
          {messages.length === 0 && (
            <div className="px-4 pt-3 pb-2">
              <p className="text-xs text-gray-500 mb-2 font-medium">Быстрые вопросы:</p>
              <div className="flex flex-col gap-1.5">
                {QUICK_QUESTIONS.map(q => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="text-left text-xs px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[120px] max-h-80">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={13} className="text-red-700" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] text-sm rounded-xl px-3 py-2 whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gray-900 text-white rounded-tr-none'
                      : 'bg-gray-100 text-gray-800 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <Bot size={13} className="text-red-700" />
                </div>
                <div className="bg-gray-100 rounded-xl px-3 py-2">
                  <Loader2 size={14} className="animate-spin text-gray-400" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100">
            {messages.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {QUICK_QUESTIONS.map(q => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send(input)}
                placeholder="Задайте вопрос…"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
              />
              <button
                onClick={() => send(input)}
                disabled={loading || !input.trim()}
                className="px-3 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 disabled:opacity-40 transition-colors"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
