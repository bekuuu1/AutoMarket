import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import Spinner from '../components/common/Spinner'
import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  listing_id?: string
  content: string
  is_read: boolean
  created_at: string
}

interface Conversation {
  partnerId: string
  partnerName: string
  messages: Message[]
  listingId?: string
  lastMessage: Message
  unreadCount: number
}

export default function InboxPage() {
  const user = useAuthStore(s => s.user)
  const qc = useQueryClient()
  const [activeConv, setActiveConv] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: messages, isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages').then(r => r.data),
    refetchInterval: 5000,
  })

  const { data: usersCache } = useQuery({
    queryKey: ['users-cache', messages],
    queryFn: async () => {
      if (!messages) return {}
      const ids = new Set<string>()
      messages.forEach((m: Message) => {
        if (m.sender_id !== user?.id) ids.add(m.sender_id)
        if (m.receiver_id !== user?.id) ids.add(m.receiver_id)
      })
      const users: Record<string, any> = {}
      await Promise.all([...ids].map(async id => {
        try {
          const res = await api.get(`/users/${id}`)
          users[id] = res.data
        } catch {}
      }))
      return users
    },
    enabled: !!messages,
  })

  const sendMutation = useMutation({
    mutationFn: (data: { receiver_id: string; content: string; listing_id?: string }) =>
      api.post('/messages', data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] })
      setReply('')
    },
    onError: () => toast.error('Failed to send'),
  })

  // Mark messages as read when opening conversation
  async function markAsRead(msgs: Message[]) {
    const unread = msgs.filter(m => !m.is_read && m.receiver_id === user?.id)
    for (const msg of unread) {
      try {
        await api.patch(`/messages/${msg.id}/read`)
      } catch {}
    }
    if (unread.length > 0) {
      qc.invalidateQueries({ queryKey: ['messages'] })
    }
  }

  // Group into conversations
  const conversations: Record<string, Conversation> = {}
  messages?.forEach((msg: Message) => {
    const partnerId = msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id
    if (!conversations[partnerId]) {
      conversations[partnerId] = {
        partnerId,
        partnerName: usersCache?.[partnerId]?.full_name ?? 'User',
        messages: [],
        listingId: msg.listing_id,
        lastMessage: msg,
        unreadCount: 0,
      }
    }
    conversations[partnerId].messages.push(msg)
    if (!msg.is_read && msg.receiver_id === user?.id) {
      conversations[partnerId].unreadCount++
    }
    if (new Date(msg.created_at) > new Date(conversations[partnerId].lastMessage.created_at)) {
      conversations[partnerId].lastMessage = msg
    }
  })

  const convList = Object.values(conversations).sort(
    (a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
  )

  const activeConversation = activeConv ? conversations[activeConv] : null

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages.length])

  // Auto select first on desktop
  useEffect(() => {
    if (convList.length > 0 && !activeConv && window.innerWidth >= 768) {
      setActiveConv(convList[0].partnerId)
    }
  }, [convList.length])

  // Mark as read when opening
  useEffect(() => {
    if (activeConv && conversations[activeConv]) {
      markAsRead(conversations[activeConv].messages)
    }
  }, [activeConv])

  function sendReply() {
    if (!reply.trim() || !activeConv) return
    sendMutation.mutate({
      receiver_id: activeConv,
      content: reply,
      listing_id: activeConversation?.listingId,
    })
  }

  function formatTime(dateStr: string) {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return date.toLocaleDateString()
  }

  function getInitials(name: string) {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? '?'
  }

  if (isLoading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )

  // Mobile: show chat if conversation selected, else show list
  const showChat = !!activeConv
  const showList = !activeConv || window.innerWidth >= 768

  return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          {activeConv && (
            <button
              onClick={() => setActiveConv(null)}
              className="md:hidden text-gray-400 hover:text-white p-1"
            >
              ←
            </button>
          )}
          <h1 className="text-2xl font-bold text-white">
            {activeConv && activeConversation
              ? activeConversation.partnerName
              : 'Messages'
            }
          </h1>
        </div>

        {convList.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-white font-medium text-lg">No messages yet</p>
            <p className="text-gray-500 text-sm mt-2">
              Contact a seller from any listing to start a conversation
            </p>
          </div>
        ) : (
          <div className="flex gap-4 h-[calc(100vh-200px)] min-h-[500px]">

            {/* Conversation list — hidden on mobile when chat open */}
            <div className={`${activeConv ? 'hidden md:flex' : 'flex'} w-full md:w-72 flex-shrink-0 bg-white/5 border border-white/10 rounded-2xl overflow-hidden flex-col`}>
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Conversations ({convList.length})
                </p>
              </div>
              <div className="overflow-y-auto flex-1">
                {convList.map(conv => (
                  <button
                    key={conv.partnerId}
                    onClick={() => setActiveConv(conv.partnerId)}
                    className={`w-full px-4 py-4 flex items-start gap-3 text-left border-b border-white/5 transition-all hover:bg-white/5 ${
                      activeConv === conv.partnerId ? 'bg-blue-600/20 border-l-2 border-l-blue-500' : ''
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {getInitials(conv.partnerName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-white truncate">{conv.partnerName}</p>
                        <p className="text-xs text-gray-600 flex-shrink-0 ml-2">
                          {formatTime(conv.lastMessage.created_at)}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage.content}</p>
                      {conv.unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center bg-blue-600 text-white text-xs w-5 h-5 rounded-full mt-1">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat window — hidden on mobile when no conv selected */}
            <div className={`${!activeConv ? 'hidden md:flex' : 'flex'} flex-1 bg-white/5 border border-white/10 rounded-2xl flex-col overflow-hidden`}>
              {activeConversation ? (
                <>
                  {/* Chat header */}
                  <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {getInitials(activeConversation.partnerName)}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{activeConversation.partnerName}</p>
                      <p className="text-xs text-gray-500">{activeConversation.messages.length} messages</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                    {activeConversation.messages
                      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
                      .map(msg => {
                        const isMe = msg.sender_id === user?.id
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex flex-col gap-1 max-w-[75%] ${isMe ? 'items-end' : 'items-start'}`}>
                              <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                                isMe
                                  ? 'bg-blue-600 text-white rounded-br-sm'
                                  : 'bg-white/10 text-gray-200 rounded-bl-sm'
                              }`}>
                                {msg.content}
                              </div>
                              <p className="text-xs text-gray-600 px-1">{formatTime(msg.created_at)}</p>
                            </div>
                          </div>
                        )
                      })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Reply box */}
                  <div className="px-4 py-3 border-t border-white/10 flex gap-2">
                    <input
                      value={reply}
                      onChange={e => setReply(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendReply()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                    <button
                      onClick={sendReply}
                      disabled={!reply.trim() || sendMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex-shrink-0"
                    >
                      {sendMutation.isPending ? '...' : '↑'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl mb-3">💬</p>
                    <p className="text-sm text-gray-600">Select a conversation</p>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  )
}