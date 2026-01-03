'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { MessageCircle, X, Send, ChevronDown, Minimize2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const AGENT_ID = '695905c2457887dd859f9d36'

// Types
interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  suggestedNextSteps?: string[]
}

interface AgentResponse {
  status: 'success' | 'error'
  result?: {
    response: string
    sources?: string[]
    confidence?: number
    suggested_next_steps?: string[]
  }
  metadata?: {
    agent_name: string
    timestamp: string
  }
}

// Typing Indicator Component
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1">
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

// Chat Bubble Component
function ChatBubble({
  message,
  isUser,
  onSuggestedClick,
}: {
  message: ChatMessage
  isUser: boolean
  onSuggestedClick: (text: string) => void
}) {
  const [showTimestamp, setShowTimestamp] = useState(false)

  const formatTime = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div
      className={cn('flex gap-2 mb-3', isUser ? 'flex-row-reverse' : 'flex-row')}
      onMouseEnter={() => setShowTimestamp(true)}
      onMouseLeave={() => setShowTimestamp(false)}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
          <AvatarFallback className="bg-blue-100 text-blue-600 text-xs font-semibold">CS</AvatarFallback>
        </Avatar>
      )}
      <div className={cn('flex-1 flex flex-col', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'px-4 py-2 rounded-2xl max-w-xs break-words',
            isUser
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-gray-100 text-gray-900 rounded-bl-none'
          )}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        {showTimestamp && (
          <span className="text-xs text-gray-500 mt-1 px-2">
            {formatTime(message.timestamp)}
          </span>
        )}
        {!isUser && message.suggestedNextSteps && message.suggestedNextSteps.length > 0 && (
          <div className="flex flex-col gap-2 mt-2 w-full">
            {message.suggestedNextSteps.map((step, idx) => (
              <button
                key={idx}
                onClick={() => onSuggestedClick(step)}
                className="text-left px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs rounded-lg transition-colors border border-blue-200"
              >
                {step}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Chat Panel Component
function ChatPanel({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  isLoading,
}: {
  isOpen: boolean
  onClose: () => void
  messages: ChatMessage[]
  onSendMessage: (message: string) => void
  isLoading: boolean
}) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input)
      setInput('')
    }
  }

  const handleSuggestedClick = (text: string) => {
    setInput(text)
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-24 right-6 w-96 h-96 bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-200 z-40">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">Support</h2>
            <p className="text-xs text-blue-100">We're here to help</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-sm text-gray-600 font-medium">Hi there!</p>
              <p className="text-xs text-gray-500 mt-1">How can we help you today?</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatBubble
                key={msg.id}
                message={msg}
                isUser={msg.role === 'user'}
                onSuggestedClick={handleSuggestedClick}
              />
            ))}
            {isLoading && (
              <div className="flex gap-2 items-center">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xs font-semibold">CS</AvatarFallback>
                </Avatar>
                <div className="bg-gray-100 px-4 py-2 rounded-2xl rounded-bl-none">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white rounded-b-2xl">
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            disabled={isLoading}
            className="flex-1 border-gray-300 focus:border-blue-500"
          />
          <Button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// Main Chat Widget Component
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)

  useEffect(() => {
    // Add welcome message on first load
    if (messages.length === 0 && !isOpen) {
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        role: 'agent',
        content: "Hi! How can I help you today?",
        timestamp: new Date(),
      }
      setMessages([welcomeMsg])
    }
  }, [])

  const handleOpenChat = () => {
    setIsOpen(true)
    setHasUnread(false)
  }

  const handleSendMessage = async (userMessage: string) => {
    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          agent_id: AGENT_ID,
        }),
      })

      const data = await response.json()

      if (data.success && data.response?.result?.response) {
        const agentMsg: ChatMessage = {
          id: `agent-${Date.now()}`,
          role: 'agent',
          content: data.response.result.response,
          timestamp: new Date(),
          suggestedNextSteps: data.response.result.suggested_next_steps,
        }
        setMessages((prev) => [...prev, agentMsg])

        // If chat is not open, show unread indicator
        if (!isOpen) {
          setHasUnread(true)
        }
      } else {
        // Error handling
        const errorMsg: ChatMessage = {
          id: `error-${Date.now()}`,
          role: 'agent',
          content: "Sorry, I couldn't process that. Please try again.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMsg])
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'agent',
        content: "An error occurred. Please try again later.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {/* Chat Panel */}
      <ChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />

      {/* Floating Button */}
      <button
        onClick={handleOpenChat}
        className={cn(
          'fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-50',
          'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800',
          'text-white cursor-pointer group',
          isOpen && 'opacity-0 pointer-events-none'
        )}
        title="Chat with us"
      >
        <MessageCircle className="h-6 w-6" />
        {hasUnread && (
          <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>

      {/* Tooltip */}
      {!isOpen && (
        <div className="fixed bottom-24 right-6 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="bg-gray-900 text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap">
            Chat with us
          </div>
        </div>
      )}
    </>
  )
}

// Main Page
export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Demo Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Customer Support Chat
          </h1>
          <p className="text-xl text-gray-600">
            Intercom-style support interface with AI-powered responses
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 text-3xl mb-3">💬</div>
            <h3 className="font-semibold text-gray-900 mb-2">Real-time Chat</h3>
            <p className="text-sm text-gray-600">
              Instant messaging with AI-powered customer support agent
            </p>
          </Card>
          <Card className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 text-3xl mb-3">⚡</div>
            <h3 className="font-semibold text-gray-900 mb-2">Smart Responses</h3>
            <p className="text-sm text-gray-600">
              Contextual suggestions and next steps for guided support
            </p>
          </Card>
          <Card className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 text-3xl mb-3">🎯</div>
            <h3 className="font-semibold text-gray-900 mb-2">Persistent History</h3>
            <p className="text-sm text-gray-600">
              Conversation context maintained throughout your session
            </p>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="p-8 border-0 shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How to Use</h2>
          <ol className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">1.</span>
              <span>Click the floating chat button in the bottom-right corner</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">2.</span>
              <span>Type your question or message in the input field</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">3.</span>
              <span>Press Enter or click the Send button</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">4.</span>
              <span>Wait for the AI agent response with suggested next steps</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">5.</span>
              <span>Click suggested steps or continue typing your own questions</span>
            </li>
          </ol>
        </Card>

        {/* Sample Conversations */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Example Conversations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 border-0 shadow-md">
              <p className="text-sm font-semibold text-gray-900 mb-3">Pricing Question</p>
              <div className="space-y-2 text-sm">
                <div className="text-blue-600">You: What are your pricing plans?</div>
                <div className="text-gray-700">
                  Agent: We offer flexible pricing plans designed to fit different business needs...
                </div>
              </div>
            </Card>
            <Card className="p-6 border-0 shadow-md">
              <p className="text-sm font-semibold text-gray-900 mb-3">Billing Question</p>
              <div className="space-y-2 text-sm">
                <div className="text-blue-600">You: Do you offer monthly billing?</div>
                <div className="text-gray-700">
                  Agent: Yes! We support both monthly and annual billing options...
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  )
}
