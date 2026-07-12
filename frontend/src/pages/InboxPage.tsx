import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import Spinner from '../components/common/Spinner'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function InboxPage() {
  const user = useAuthStore(s => s.user)
  const qc = useQueryClient()
  const [reply, setReply] = useState<Record<string, string>>({})

  const { data: messages, isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages').then(r => r.data),
    refetchInterval: 10000,
  })

  const sendReply = useMutation({
    mutationFn: (data: { receiver_id: string; content: string; listing_id?: string }) =>
      api.post('/messages', data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] })
      toast.success('Reply sent')
    },
  })

  // Group messages by conversation partner
  const conversations = messages?.reduce((acc: any, msg: any) => {
    const partner = msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id
    if (!acc[partner]) acc[partner] = []
    acc[partner].push(msg)
    return acc
  }, {})

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Inbox</h1>

      {!conversations || Object.keys(conversations).length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">💬</p>
          <p>No messages yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(conversations).map(([partnerId, msgs]: any) => (
            <div key={partnerId} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Conversation</p>
              </div>
              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {msgs.map((msg: any) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs px-3 py-2 rounded-xl text-sm ${
                      msg.sender_id === user?.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
                <input
                  value={reply[partnerId] ?? ''}
                  onChange={e => setReply(r => ({ ...r, [partnerId]: e.target.value }))}
                  placeholder="Write a reply..."
                  className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={e => {
                    if (e.key === 'Enter' && reply[partnerId]?.trim()) {
                      sendReply.mutate({
                        receiver_id: partnerId,
                        content: reply[partnerId],
                        listing_id: msgs[0]?.listing_id,
                      })
                      setReply(r => ({ ...r, [partnerId]: '' }))
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (!reply[partnerId]?.trim()) return
                    sendReply.mutate({
                      receiver_id: partnerId,
                      content: reply[partnerId],
                      listing_id: msgs[0]?.listing_id,
                    })
                    setReply(r => ({ ...r, [partnerId]: '' }))
                  }}
                  className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  Send
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}