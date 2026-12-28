import { useState, useEffect, useRef, Fragment } from 'react'
import {
  Send,
  User,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Check,
  CheckCheck,
  Clock,
  Paperclip,
  Image as ImageIcon,
  FileText,
  X,
  Download,
  Trash2,
  CheckSquare,
  Square,
  ArrowLeft,
  Pencil,
  UserPlus,
  Search,
  LayoutTemplate,
  Zap,
  Plus,
  StickyNote,
  UserCheck,
  ShoppingBag
} from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'

// WhatsApp-style status ticks component
function StatusTick({ status }) {
  const s = (status || '').toLowerCase()
  if (s === 'read') {
    return <CheckCheck className="w-4 h-4 text-sky-500 inline shrink-0" title="Read" />
  }
  if (s === 'delivered') {
    return <CheckCheck className="w-4 h-4 text-gray-400 inline shrink-0" title="Delivered" />
  }
  if (s === 'sent') {
    return <Check className="w-4 h-4 text-gray-400 inline shrink-0" title="Sent" />
  }
  if (s === 'failed') {
    return <AlertCircle className="w-3.5 h-3.5 text-red-500 inline shrink-0" title="Failed to deliver" />
  }
  return <Clock className="w-3.5 h-3.5 text-gray-400 inline shrink-0 animate-pulse" title="Sending..." />
}

// Helper to format conversation time in sidebar list
function formatConversationTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((today - msgDay) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  if (diffDays === 1) {
    return 'Yesterday'
  }
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' })
  }
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' })
  }
  return date.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' })
}

// Helper to format center date divider pill in chat thread (e.g. Today, Yesterday, 18 Nov)
function formatDateDivider(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((today - msgDay) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Helper to format time inside individual message bubbles (e.g. 10:30 AM or 18 Nov, 10:30 AM)
function formatBubbleTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((today - msgDay) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return timeStr
  }
  if (diffDays === 1) {
    return `Yesterday, ${timeStr}`
  }
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${timeStr}`
  }
  return `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}, ${timeStr}`
}

// Normalize phone to digits-only for reliable contact matching across +91 / 91 / 10-digit formats
function normalizePhoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '')
}

function buildContactLookup(contactsList) {
  const exactMap = {}
  const last10Map = {}
  ;(contactsList || []).forEach((c) => {
    const digits = normalizePhoneDigits(c.phone)
    if (!digits) return
    exactMap[digits] = c
    if (digits.length >= 10) {
      last10Map[digits.slice(-10)] = c
    }
  })
  return { exactMap, last10Map }
}

function findContactForPhone(phone, lookup) {
  const digits = normalizePhoneDigits(phone)
  if (!digits || !lookup) return null
  if (lookup.exactMap[digits]) return lookup.exactMap[digits]
  if (digits.length >= 10 && lookup.last10Map[digits.slice(-10)]) {
    return lookup.last10Map[digits.slice(-10)]
  }
  return null
}

function groupMessagesToConversations(msgList, contactsList = []) {
  const grouped = {}
  const lookup = buildContactLookup(contactsList)
  msgList.forEach((m) => {
    const phone = m.direction === 'outbound' ? m.to_number : m.from_number
    if (!phone) return
    const matchedContact = findContactForPhone(phone, lookup)
    const getSnippet = () => {
      let c = m.content
      if (typeof c === 'string') {
        try { c = JSON.parse(c) } catch {}
      }
      if (c?.image || m.message_type === 'image') return '📷 Photo'
      if (c?.document || m.message_type === 'document') return '📄 Document'
      if (c?.audio || m.message_type === 'audio' || m.message_type === 'voice') return '🎵 Voice / Audio'
      if (c?.video || m.message_type === 'video') return '🎥 Video'
      if (c?.text?.body) return c.text.body
      if (c?.body) return c.body
      if (c?.template?.name) return `📋 ${c.template.name}`
      if (typeof c === 'string') return c
      return 'Message'
    }

    if (!grouped[phone]) {
      grouped[phone] = {
        id: phone,
        name: matchedContact?.name || phone,
        hasSavedName: Boolean(matchedContact?.name),
        contactId: matchedContact?.id || null,
        phone,
        lastMessage: getSnippet(),
        time: formatConversationTime(m.sent_at),
        sent_at: m.sent_at,
        needsHuman: false,
        messages: [],
      }
    }
    if (m.needs_human) {
      grouped[phone].needsHuman = true
    }
    grouped[phone].messages.push(m)
  })
  return Object.values(grouped).sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at))
}

export default function Inbox() {
  const cachedMsgs = (() => {
    try { return JSON.parse(localStorage.getItem('gw_cached_messages') || '[]') } catch { return [] }
  })()
  const cachedContacts = (() => {
    try { return JSON.parse(localStorage.getItem('gw_cached_contacts') || '[]') } catch { return [] }
  })()
  const initialConvs = groupMessagesToConversations(cachedMsgs, cachedContacts)

  const [messages, setMessages] = useState(cachedMsgs)
  const [contacts, setContacts] = useState(cachedContacts)
  const [conversations, setConversations] = useState(initialConvs)
  const [activeConv, setActiveConv] = useState(initialConvs.length > 0 && typeof window !== 'undefined' && window.innerWidth >= 768 ? initialConvs[0] : null)
  const [newMessage, setNewMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState(null) // { file, base64, previewUrl, name, type }
  const [loading, setLoading] = useState(initialConvs.length === 0)
  const [sending, setSending] = useState(false)
  const [resolving, setResolving] = useState(false)

  // Inline Save / Rename Contact Name state
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [savingName, setSavingName] = useState(false)

  // Inbox Search, Filters & Send Template Modal state
  const [chatSearch, setChatSearch] = useState('')
  const [chatFilter, setChatFilter] = useState('ALL') // 'ALL' | 'NEEDS_HUMAN' | 'ASSIGNED'
  const [templateModalOpen, setTemplateModalOpen] = useState(false)
  const [approvedTemplates, setApprovedTemplates] = useState([])
  const [selectedTpl, setSelectedTpl] = useState(null)
  const [tplVars, setTplVars] = useState({})
  const [sendingTpl, setSendingTpl] = useState(false)

  // CRM: Agent Assignment, Internal Notes & Custom Fields
  const [teamAgents, setTeamAgents] = useState([])
  const [assignmentsMap, setAssignmentsMap] = useState({})
  const [notesMap, setNotesMap] = useState({})
  const [crmPanelOpen, setCrmPanelOpen] = useState(false)
  const [newNoteText, setNewNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [customFieldKey, setCustomFieldKey] = useState('')
  const [customFieldVal, setCustomFieldVal] = useState('')
  const [savingField, setSavingField] = useState(false)

  // Interactive Flows / Product Catalog / UPI Payment Modal
  const [interactiveModalOpen, setInteractiveModalOpen] = useState(false)
  const [interactiveType, setInteractiveType] = useState('upi') // 'upi' | 'flow' | 'catalog'
  const [flowId, setFlowId] = useState('')
  const [flowCta, setFlowCta] = useState('Open Form')
  const [flowBody, setFlowBody] = useState('Please fill out this quick form to proceed:')
  const [catalogBody, setCatalogBody] = useState('Browse our latest products directly on WhatsApp:')
  const [upiId, setUpiId] = useState('')
  const [upiAmount, setUpiAmount] = useState('')
  const [upiNote, setUpiNote] = useState('Order Payment')
  const [sendingInteractive, setSendingInteractive] = useState(false)

  // Quick Replies / Canned Responses (persisted in localStorage)
  const DEFAULT_QUICK_REPLIES = [
    { id: 'qr_1', shortcut: '/welcome', text: 'Hello! Thank you for contacting us. How can we help you today?' },
    { id: 'qr_2', shortcut: '/pricing', text: 'Our plans start at ₹999/mo with a 7-day free trial. Would you like a quick demo?' },
    { id: 'qr_3', shortcut: '/thanks', text: 'Thank you for your message! Our team will get back to you shortly.' },
    { id: 'qr_4', shortcut: '/support', text: 'Could you please share your registered email or order ID so we can assist you faster?' },
  ]
  const [quickReplies, setQuickReplies] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gw_quick_replies') || 'null')
      return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_QUICK_REPLIES
    } catch {
      return DEFAULT_QUICK_REPLIES
    }
  })
  const [quickReplyOpen, setQuickReplyOpen] = useState(false)
  const [newQrShortcut, setNewQrShortcut] = useState('')
  const [newQrText, setNewQrText] = useState('')

  // Multi-message select mode
  const [isSelectMode, setIsSelectMode] = useState(false)
  const [selectedMsgIds, setSelectedMsgIds] = useState(new Set())
  const [deletingBatch, setDeletingBatch] = useState(false)

  const activeConvIdRef = useRef(null)
  const contactsRef = useRef(cachedContacts)
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    activeConvIdRef.current = activeConv?.id || null
  }, [activeConv])

  useEffect(() => {
    contactsRef.current = contacts
  }, [contacts])

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
    }
  }

  const fetchContacts = async () => {
    try {
      const res = await api.get('/api/contacts')
      const list = res.data || []
      setContacts(list)
      contactsRef.current = list
      try { localStorage.setItem('gw_cached_contacts', JSON.stringify(list)) } catch {}
      return list
    } catch {
      return contactsRef.current
    }
  }

  const fetchCrmMeta = async () => {
    try {
      const [teamRes, metaRes] = await Promise.all([
        api.get('/api/team').catch(() => ({ data: null })),
        api.get('/api/whatsapp/conversation-meta').catch(() => ({ data: { assignments: [], notes: [] } })),
      ])

      if (teamRes?.data) {
        const list = []
        if (teamRes.data.owner) {
          list.push({
            id: teamRes.data.owner.id || teamRes.data.owner.email,
            name: teamRes.data.owner.name || 'Owner',
            email: teamRes.data.owner.email,
            role: 'Owner',
          })
        }
        ;(teamRes.data.members || []).forEach((m) => {
          list.push({
            id: m.id || m.email,
            name: m.name || m.email?.split('@')[0] || 'Agent',
            email: m.email,
            role: m.role || 'Agent',
          })
        })
        setTeamAgents(list)
      }

      const aMap = {}
      ;(metaRes?.data?.assignments || []).forEach((a) => {
        const key = normalizePhoneDigits(a.phone)
        if (key) aMap[key] = a
      })
      setAssignmentsMap(aMap)

      const nMap = {}
      ;(metaRes?.data?.notes || []).forEach((n) => {
        const key = normalizePhoneDigits(n.phone)
        if (!key) return
        if (!nMap[key]) nMap[key] = []
        nMap[key].push(n)
      })
      setNotesMap(nMap)
    } catch {
      // Non-fatal
    }
  }

  useEffect(() => {
    fetchMessages(false)
    fetchCrmMeta()
    const interval = setInterval(() => {
      fetchMessages(true)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeConv) {
      scrollToBottom(false)
      setSelectedMsgIds(new Set())
      setIsSelectMode(false)
      setEditingName(false)
      setNameInput(activeConv.hasSavedName ? activeConv.name : '')
    }
  }, [activeConv?.id])

  const fetchMessages = async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    try {
      const [msgRes, freshContacts] = await Promise.all([
        api.get('/api/whatsapp/messages'),
        isSilent ? Promise.resolve(contactsRef.current) : fetchContacts(),
      ])
      const msgList = msgRes.data || []
      setMessages(msgList)

      const convList = groupMessagesToConversations(msgList, freshContacts)
      setConversations(convList)
      try { localStorage.setItem('gw_cached_messages', JSON.stringify(msgList.slice(0, 100))) } catch {}

      const currentActiveId = activeConvIdRef.current
      if (currentActiveId) {
        const updatedActive = convList.find((c) => c.id === currentActiveId)
        if (updatedActive) {
          setActiveConv(updatedActive)
        }
      } else if (convList.length > 0 && !isSilent) {
        // Auto-select on desktop screens (>= 768px), keep null on mobile so user sees chat list like WhatsApp
        if (typeof window !== 'undefined' && window.innerWidth >= 768) {
          setActiveConv(convList[0])
        }
      }
    } catch (err) {
      console.error('Error fetching messages:', err)
    } finally {
      if (!isSilent) setLoading(false)
    }
  }

  // Handle file selection from local device
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Limit to 15MB
    if (file.size > 15 * 1024 * 1024) {
      toast.error('File size must be under 15MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setSelectedFile({
        file,
        base64: reader.result,
        previewUrl: file.type.startsWith('image/') ? reader.result : null,
        name: file.name,
        type: file.type,
      })
    }
    reader.readAsDataURL(file)
  }

  // Instant smooth send (text and/or media)
  const handleSend = async (e) => {
    e.preventDefault()
    if ((!newMessage.trim() && !selectedFile) || !activeConv || sending) return

    const textToSend = newMessage.trim()
    const fileToSend = selectedFile

    // Clear inputs immediately
    setNewMessage('')
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''

    // 1. Optimistic local message
    const tempId = 'temp_' + Date.now()
    const optimisticMsg = {
      id: tempId,
      user_id: activeConv.messages?.[0]?.user_id,
      from_number: 'me',
      to_number: activeConv.phone,
      message_type: fileToSend ? (fileToSend.type.startsWith('image/') ? 'image' : 'document') : 'text',
      direction: 'outbound',
      content: fileToSend
        ? {
            [fileToSend.type.startsWith('image/') ? 'image' : 'document']: {
              caption: textToSend,
              filename: fileToSend.name,
              previewUrl: fileToSend.previewUrl,
            }
          }
        : { text: { body: textToSend } },
      status: 'pending',
      sent_at: new Date().toISOString()
    }

    setActiveConv((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        lastMessage: fileToSend ? (fileToSend.type.startsWith('image/') ? '📷 Photo' : '📄 File') : textToSend,
        time: formatConversationTime(new Date()),
        messages: [optimisticMsg, ...(prev.messages || [])]
      }
    })

    setTimeout(() => scrollToBottom(true), 50)
    setSending(true)

    try {
      let res
      if (fileToSend) {
        // Send Media via API
        res = await api.post('/api/whatsapp/send-media', {
          to: activeConv.phone,
          base64: fileToSend.base64,
          filename: fileToSend.name,
          mimeType: fileToSend.type,
          caption: textToSend || '',
        })
      } else {
        // Send pure text
        res = await api.post('/api/whatsapp/send', {
          to: activeConv.phone,
          type: 'text',
          text: { body: textToSend },
          messageCategory: 'utility',
        })
      }

      const realMsg = res.data?.message
      setActiveConv((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === tempId ? (realMsg || { ...m, status: 'sent' }) : m
          )
        }
      })
    } catch (err) {
      setActiveConv((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === tempId ? { ...m, status: 'failed' } : m
          )
        }
      })
      toast.error(err.response?.data?.error || 'Failed to send')
    } finally {
      setSending(false)
      fetchMessages(true)
    }
  }

  const handleSaveContactName = async (e) => {
    e?.preventDefault()
    if (!activeConv || savingName) return
    const trimmed = nameInput.trim()
    if (!trimmed) {
      toast.error('Please enter a name.')
      return
    }
    setSavingName(true)
    try {
      let savedContact
      if (activeConv.contactId) {
        const res = await api.patch(`/api/contacts/${activeConv.contactId}`, { name: trimmed })
        savedContact = res.data
      } else {
        const res = await api.post('/api/contacts', { name: trimmed, phone: activeConv.phone })
        savedContact = res.data
      }

      const updatedContacts = activeConv.contactId
        ? contactsRef.current.map((c) => (c.id === savedContact.id ? savedContact : c))
        : [savedContact, ...contactsRef.current.filter((c) => c.id !== savedContact.id)]

      setContacts(updatedContacts)
      contactsRef.current = updatedContacts
      try { localStorage.setItem('gw_cached_contacts', JSON.stringify(updatedContacts)) } catch {}

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConv.id
            ? { ...conv, name: savedContact.name, hasSavedName: true, contactId: savedContact.id }
            : conv
        )
      )
      setActiveConv((prev) =>
        prev && prev.id === activeConv.id
          ? { ...prev, name: savedContact.name, hasSavedName: true, contactId: savedContact.id }
          : prev
      )
      setEditingName(false)
      toast.success(`Saved as "${savedContact.name}"`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save contact name')
    } finally {
      setSavingName(false)
    }
  }

  const handleOpenTemplateModal = async () => {
    setTemplateModalOpen(true)
    try {
      const res = await api.get('/api/whatsapp/templates')
      const approved = (res.data || []).filter((t) => t.status === 'APPROVED')
      setApprovedTemplates(approved)
      if (approved.length > 0 && !selectedTpl) {
        selectInboxTemplate(approved[0])
      }
    } catch {
      toast.error('Failed to load templates')
    }
  }

  const selectInboxTemplate = (tpl) => {
    setSelectedTpl(tpl)
    const matches = tpl?.body_text?.match(/\{\{(\d+)\}\}/g) || []
    const vars = {}
    matches.forEach((m) => {
      const num = m.replace(/[\{\}]/g, '')
      vars[num] = num === '1' && activeConv?.hasSavedName ? activeConv.name : ''
    })
    setTplVars(vars)
  }

  const handleSendTemplateMessage = async (e) => {
    e.preventDefault()
    if (!activeConv || !selectedTpl || sendingTpl) return
    const keys = Object.keys(tplVars).sort((a, b) => Number(a) - Number(b))
    const missing = keys.find((k) => !String(tplVars[k] || '').trim())
    if (missing) {
      return toast.error(`Please enter value for {{${missing}}}`)
    }

    const parameters = keys.map((k) => ({ type: 'text', text: String(tplVars[k]).trim() }))
    const templatePayload = {
      name: selectedTpl.name,
      language: { code: selectedTpl.language || 'en_US' },
      ...(parameters.length > 0 ? { components: [{ type: 'body', parameters }] } : {}),
    }

    setSendingTpl(true)
    try {
      await api.post('/api/whatsapp/send', {
        to: activeConv.phone,
        type: 'template',
        template: templatePayload,
        messageCategory: (selectedTpl.category || 'utility').toLowerCase(),
      })
      toast.success(`Template "${selectedTpl.name}" sent!`)
      setTemplateModalOpen(false)
      fetchMessages(true)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send template')
    } finally {
      setSendingTpl(false)
    }
  }

  const get24hWindowStatus = (conv) => {
    if (!conv?.messages?.length) return { isOpen: false, label: 'No inbound reply yet' }
    const lastInbound = conv.messages.find((m) => m.direction === 'inbound' && m.sent_at)
    if (!lastInbound) return { isOpen: false, label: '24h Expired — Send Template' }
    const elapsedMs = Date.now() - new Date(lastInbound.sent_at).getTime()
    const remainingMs = 24 * 60 * 60 * 1000 - elapsedMs
    if (remainingMs <= 0) return { isOpen: false, label: '24h Expired — Send Template' }
    const hoursLeft = Math.ceil(remainingMs / (60 * 60 * 1000))
    return { isOpen: true, label: `24h Window: ${hoursLeft}h left` }
  }

  const getConvAssignment = (phone) => {
    const digits = normalizePhoneDigits(phone)
    return assignmentsMap[digits] || null
  }

  const getConvNotes = (phone) => {
    const digits = normalizePhoneDigits(phone)
    return notesMap[digits] || []
  }

  const getActiveContactRecord = (phone) => {
    const lookup = buildContactLookup(contacts)
    return findContactForPhone(phone, lookup)
  }

  const handleAssignConversation = async (agentId) => {
    if (!activeConv) return
    const agent = teamAgents.find((a) => String(a.id) === String(agentId))
    try {
      await api.post('/api/whatsapp/conversation-meta/assign', {
        phone: activeConv.phone,
        assigned_to: agent ? String(agent.id) : null,
        assigned_name: agent ? agent.name : null,
      })
      toast.success(agent ? `Assigned to ${agent.name}` : 'Conversation unassigned')
      fetchCrmMeta()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update assignment')
    }
  }

  const handleAddInternalNote = async (e) => {
    e.preventDefault()
    if (!activeConv || !newNoteText.trim()) return
    setSavingNote(true)
    try {
      await api.post('/api/whatsapp/conversation-meta/notes', {
        phone: activeConv.phone,
        note: newNoteText.trim(),
      })
      setNewNoteText('')
      toast.success('Internal note added')
      fetchCrmMeta()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add note')
    } finally {
      setSavingNote(false)
    }
  }

  const handleDeleteInternalNote = async (noteId) => {
    try {
      await api.delete(`/api/whatsapp/conversation-meta/notes/${noteId}`)
      toast.success('Note deleted')
      fetchCrmMeta()
    } catch {
      toast.error('Failed to delete note')
    }
  }

  const handleSendInteractive = async (e) => {
    e.preventDefault()
    if (!activeConv) return
    setSendingInteractive(true)
    try {
      if (interactiveType === 'upi') {
        if (!upiId.trim() || !upiAmount) {
          setSendingInteractive(false)
          return toast.error('UPI ID and Amount are required.')
        }
        const upiLink = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=Growthwapi&am=${encodeURIComponent(upiAmount)}&cu=INR&tn=${encodeURIComponent(upiNote || 'Payment')}`
        const msgBody = `💳 *Payment Request — ₹${upiAmount}*\n${upiNote ? `Note: ${upiNote}\n` : ''}Pay securely via UPI:\n${upiLink}`
        await api.post('/api/whatsapp/send', {
          to: activeConv.phone,
          type: 'text',
          text: { body: msgBody },
          messageCategory: 'utility',
        })
        toast.success('UPI payment request sent!')
      } else if (interactiveType === 'flow') {
        if (!flowId.trim()) {
          setSendingInteractive(false)
          return toast.error('Meta WhatsApp Flow ID is required.')
        }
        await api.post('/api/whatsapp/send', {
          to: activeConv.phone,
          type: 'interactive',
          interactive: {
            type: 'flow',
            body: { text: flowBody.trim() || 'Please complete this quick form:' },
            action: {
              name: 'flow',
              parameters: {
                flow_message_version: '3',
                flow_token: `gw_flow_${Date.now()}`,
                flow_id: flowId.trim(),
                flow_cta: flowCta.trim() || 'Open Form',
                flow_action: 'navigate',
              },
            },
          },
          messageCategory: 'utility',
        })
        toast.success('WhatsApp Flow sent!')
      } else if (interactiveType === 'catalog') {
        await api.post('/api/whatsapp/send', {
          to: activeConv.phone,
          type: 'interactive',
          interactive: {
            type: 'catalog_message',
            body: { text: catalogBody.trim() || 'Browse our product catalog on WhatsApp:' },
            action: { name: 'catalog_message' },
          },
          messageCategory: 'utility',
        })
        toast.success('Product Catalog sent!')
      }
      setInteractiveModalOpen(false)
      fetchMessages(true)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send interactive message')
    } finally {
      setSendingInteractive(false)
    }
  }

  const handleSaveCustomField = async (e) => {
    e.preventDefault()
    if (!activeConv) return
    const k = customFieldKey.trim()
    const v = customFieldVal.trim()
    if (!k || !v) return toast.error('Enter both field name and value')

    setSavingField(true)
    try {
      const existing = getActiveContactRecord(activeConv.phone)
      const nextFields = { ...(existing?.custom_fields || {}), [k]: v }
      if (existing?.id) {
        await api.patch(`/api/contacts/${existing.id}`, {
          name: existing.name || activeConv.name,
          custom_fields: nextFields,
        })
      } else {
        await api.post('/api/contacts', {
          name: activeConv.hasSavedName ? activeConv.name : `Contact ${String(activeConv.phone).slice(-4)}`,
          phone: activeConv.phone,
          custom_fields: nextFields,
        })
      }
      setCustomFieldKey('')
      setCustomFieldVal('')
      toast.success(`Saved field "${k}"`)
      await fetchContacts()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save custom field')
    } finally {
      setSavingField(false)
    }
  }

  const handleDeleteCustomField = async (fieldKey) => {
    if (!activeConv) return
    const existing = getActiveContactRecord(activeConv.phone)
    if (!existing?.id) return
    const nextFields = { ...(existing.custom_fields || {}) }
    delete nextFields[fieldKey]
    try {
      await api.patch(`/api/contacts/${existing.id}`, {
        name: existing.name || activeConv.name,
        custom_fields: nextFields,
      })
      toast.success(`Removed "${fieldKey}"`)
      await fetchContacts()
    } catch {
      toast.error('Failed to remove field')
    }
  }

  const filteredConversations = conversations.filter((conv) => {
    const q = chatSearch.trim().toLowerCase()
    const matchesSearch =
      !q ||
      (conv.name || '').toLowerCase().includes(q) ||
      (conv.phone || '').toLowerCase().includes(q)
    const assignment = getConvAssignment(conv.phone)
    const matchesFilter =
      chatFilter === 'ALL' ||
      (chatFilter === 'NEEDS_HUMAN' && conv.needsHuman) ||
      (chatFilter === 'ASSIGNED' && Boolean(assignment?.assigned_to))
    return matchesSearch && matchesFilter
  })

  const handleAddQuickReply = (e) => {
    e.preventDefault()
    const sc = newQrShortcut.trim()
    const txt = newQrText.trim()
    if (!sc || !txt) return toast.error('Enter both shortcut and reply text.')
    const formattedSc = sc.startsWith('/') ? sc : `/${sc}`
    const updated = [...quickReplies, { id: 'qr_' + Date.now(), shortcut: formattedSc, text: txt }]
    setQuickReplies(updated)
    try { localStorage.setItem('gw_quick_replies', JSON.stringify(updated)) } catch {}
    setNewQrShortcut('')
    setNewQrText('')
    toast.success('Quick reply saved!')
  }

  const handleDeleteQuickReply = (id) => {
    const updated = quickReplies.filter((q) => q.id !== id)
    setQuickReplies(updated)
    try { localStorage.setItem('gw_quick_replies', JSON.stringify(updated)) } catch {}
  }

  const handleResolveHumanHandOff = async () => {
    if (!activeConv) return
    setResolving(true)
    try {
      await api.patch('/api/whatsapp/messages/resolve-number', {
        number: activeConv.phone,
      })
      toast.success('Conversation marked as resolved!')
      fetchMessages(true)
    } catch (err) {
      toast.error('Failed to resolve conversation.')
    } finally {
      setResolving(false)
    }
  }

  // Delete a single message (text, photo, audio, video, document)
  const handleDeleteMessage = async (msgId) => {
    if (!msgId || String(msgId).startsWith('temp_')) return
    if (!window.confirm('Are you sure you want to delete this message?')) return

    setActiveConv((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        messages: prev.messages.filter((m) => m.id !== msgId),
      }
    })

    try {
      await api.delete(`/api/whatsapp/messages/${msgId}`)
      toast.success('Message deleted')
    } catch (err) {
      toast.error('Failed to delete message')
    } finally {
      fetchMessages(true)
    }
  }

  // Delete entire conversation
  const handleDeleteConversation = async (phone) => {
    if (!phone) return
    if (!window.confirm(`Are you sure you want to delete all messages with ${phone}? This cannot be undone.`)) return

    setConversations((prev) => prev.filter((c) => c.phone !== phone))
    setActiveConv(null)

    try {
      await api.delete(`/api/whatsapp/conversations/${phone}`)
      toast.success('Conversation deleted')
    } catch (err) {
      toast.error('Failed to delete conversation')
    } finally {
      fetchMessages(true)
    }
  }

  // Toggle single message selection
  const toggleSelectMessage = (msgId) => {
    if (!msgId) return
    setSelectedMsgIds((prev) => {
      const next = new Set(prev)
      if (next.has(msgId)) {
        next.delete(msgId)
      } else {
        next.add(msgId)
      }
      return next
    })
  }

  // Select/Deselect all messages in active conversation
  const handleSelectAll = () => {
    if (!activeConv?.messages) return
    if (selectedMsgIds.size === activeConv.messages.length) {
      setSelectedMsgIds(new Set())
    } else {
      setSelectedMsgIds(new Set(activeConv.messages.map((m) => m.id)))
    }
  }

  // Batch delete selected messages
  const handleBatchDelete = async () => {
    if (selectedMsgIds.size === 0 || deletingBatch) return
    const count = selectedMsgIds.size
    if (!window.confirm(`Are you sure you want to delete ${count} selected message${count > 1 ? 's' : ''}?`)) return

    const idsToDelete = Array.from(selectedMsgIds)
    setDeletingBatch(true)

    // Optimistic removal from active conversation
    setActiveConv((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        messages: prev.messages.filter((m) => !selectedMsgIds.has(m.id)),
      }
    })
    setIsSelectMode(false)
    setSelectedMsgIds(new Set())

    try {
      await api.post('/api/whatsapp/messages/batch-delete', { messageIds: idsToDelete })
      toast.success(`${count} message${count > 1 ? 's' : ''} deleted successfully!`)
    } catch (err) {
      toast.error('Failed to delete messages')
    } finally {
      setDeletingBatch(false)
      fetchMessages(true)
    }
  }

  // Render message body (handles Image, Document, Audio, Video, Template, Text)
  const renderMessageContent = (m) => {
    let content = m.content || {}
    if (typeof content === 'string') {
      try {
        content = JSON.parse(content)
      } catch (e) {}
    }
    const baseURL = api.defaults.baseURL || ''

    // 1. Image
    const imgObj = content?.image || (m.message_type === 'image' ? content : null)
    if (imgObj && (imgObj.id || imgObj.previewUrl || imgObj.url || imgObj.link)) {
      const mediaId = imgObj.id
      const imgSrc = imgObj.previewUrl || (mediaId ? `${baseURL}/api/whatsapp/media-proxy/${mediaId}` : imgObj.url || imgObj.link)
      const caption = imgObj.caption || (typeof content.caption === 'string' ? content.caption : '')
      return (
        <div className="space-y-1.5">
          {imgSrc && (
            <img
              src={imgSrc}
              alt="WhatsApp Photo"
              className="rounded-xl max-h-72 w-auto object-cover border border-black/5 hover:opacity-95 cursor-pointer shadow-xs"
              onClick={() => window.open(imgSrc, '_blank')}
              loading="lazy"
            />
          )}
          {caption && <p className="text-sm leading-relaxed">{caption}</p>}
        </div>
      )
    }

    // 2. Document / PDF
    const docObj = content?.document || (m.message_type === 'document' ? content : null)
    if (docObj && (docObj.id || docObj.url || docObj.link || docObj.filename)) {
      const docId = docObj.id
      const docSrc = docId ? `${baseURL}/api/whatsapp/media-proxy/${docId}` : docObj.url || docObj.link
      const filename = docObj.filename || 'Document.pdf'
      const caption = docObj.caption || ''
      return (
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 p-2.5 bg-black/5 rounded-xl border border-black/5 max-w-xs">
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex-1 truncate">
              <p className="text-xs font-semibold text-gray-800 truncate">{filename}</p>
              <p className="text-[10px] text-gray-500">Document</p>
            </div>
            {docSrc && (
              <a
                href={docSrc}
                target="_blank"
                rel="noreferrer"
                download={filename}
                className="p-1.5 text-brand-blue hover:bg-brand-blue/10 rounded-lg transition-colors"
                title="Download file"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
          </div>
          {caption && <p className="text-sm leading-relaxed">{caption}</p>}
        </div>
      )
    }

    // 3. Audio / Voice Note
    const audioObj = content?.audio || content?.voice || (m.message_type === 'audio' || m.message_type === 'voice' ? content : null)
    if (audioObj && (audioObj.id || audioObj.url)) {
      const audioId = audioObj.id
      const audioSrc = audioId ? `${baseURL}/api/whatsapp/media-proxy/${audioId}` : audioObj.url
      return (
        <div className="p-1">
          <audio controls src={audioSrc} className="w-64 h-9" />
        </div>
      )
    }

    // 4. Video
    const videoObj = content?.video || (m.message_type === 'video' ? content : null)
    if (videoObj && (videoObj.id || videoObj.url)) {
      const videoId = videoObj.id
      const videoSrc = videoId ? `${baseURL}/api/whatsapp/media-proxy/${videoId}` : videoObj.url
      return (
        <div className="space-y-1.5">
          <video controls src={videoSrc} className="rounded-xl max-h-72 w-auto shadow-xs" />
          {videoObj.caption && <p className="text-sm">{videoObj.caption}</p>}
        </div>
      )
    }

    // 5. Template Message
    if (content?.template?.name) {
      return (
        <div className="p-1 font-mono text-xs text-blue-900 bg-blue-50/60 rounded-lg border border-blue-100">
          📋 <strong>Template Sent:</strong> {content.template.name}
        </div>
      )
    }

    // 6. Interactive Button Reply
    if (content?.type === 'interactive' && content?.interactive?.button_reply?.title) {
      return <p className="font-semibold text-brand-blue">🔘 {content.interactive.button_reply.title}</p>
    }

    // 7. Regular Text or fallback
    let bodyText = ''
    if (typeof content === 'string') {
      bodyText = content
    } else if (content?.text?.body) {
      bodyText = content.text.body
    } else if (content?.body) {
      bodyText = content.body
    } else {
      bodyText = content?.text?.body || ''
    }

    return <p className="whitespace-pre-wrap leading-relaxed break-words [overflow-wrap:anywhere]">{bodyText}</p>
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex w-full max-w-full h-[calc(100vh-7.5rem)] sm:h-[calc(100vh-8rem)]">
      {/* Conversations List (On mobile: full-width when activeConv is null, hidden when chat is open; On desktop: always visible as sidebar) */}
      <div className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex-col bg-gray-50/50 shrink-0 min-w-0 ${
        activeConv ? 'hidden md:flex' : 'flex'
      }`}>
        <div className="p-3.5 sm:p-4 border-b border-gray-200 bg-white space-y-2.5">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-brand-dark text-base sm:text-lg">Inbox</h2>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-semibold">
              {filteredConversations.length} Chats
            </span>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Search name or number..."
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-brand-blue"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'NEEDS_HUMAN', label: 'Needs Human' },
              { id: 'ASSIGNED', label: 'Assigned' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setChatFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chatFilter === f.id
                    ? 'bg-brand-blue text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConv(conv)}
                className={`p-3.5 sm:p-4 cursor-pointer transition-colors relative ${
                  activeConv?.id === conv.id ? 'bg-blue-50/70 border-l-4 border-l-brand-blue' : 'hover:bg-gray-100/70'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="min-w-0 pr-1">
                    <h3 className="font-semibold text-brand-dark truncate flex items-center gap-1.5 text-sm">
                      {conv.name}
                    </h3>
                    {conv.hasSavedName && (
                      <p className="text-[10px] text-gray-400 font-mono truncate">{conv.phone}</p>
                    )}
                  </div>
                  <span className="text-[11px] text-gray-400 whitespace-nowrap ml-2">{conv.time}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">{conv.lastMessage}</p>

                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {conv.needsHuman && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                      <AlertCircle className="w-3 h-3" />
                      Needs Human
                    </span>
                  )}
                  {getConvAssignment(conv.phone)?.assigned_name && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <UserCheck className="w-3 h-3" />
                      {getConvAssignment(conv.phone).assigned_name}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : loading ? (
            <div className="p-3 space-y-2.5 animate-pulse">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="p-3.5 bg-white rounded-xl border border-gray-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded w-32" />
                    <div className="h-3 bg-gray-100 rounded w-10" />
                  </div>
                  <div className="h-3 bg-gray-100 rounded w-48" />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-400 text-sm flex flex-col items-center">
              <MessageSquare size={32} className="text-gray-300 mb-2" />
              No conversations yet
            </div>
          )}
        </div>
      </div>

      {/* Chat Area (On mobile: full-width when activeConv is open, hidden when null; On desktop: always visible) */}
      <div className={`flex-1 flex-col bg-[#efeae2]/40 relative min-w-0 w-full max-w-full overflow-hidden ${
        activeConv ? 'flex' : 'hidden md:flex'
      }`}>
        {activeConv ? (
          <>
            {/* Active Chat Header */}
            {isSelectMode ? (
              <div className="p-2.5 sm:p-3.5 border-b border-blue-200 flex items-center justify-between bg-blue-50/95 shadow-xs z-10 animate-in fade-in duration-150 gap-2 w-full min-w-0">
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <button
                    onClick={() => {
                      setIsSelectMode(false)
                      setSelectedMsgIds(new Set())
                    }}
                    className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                    title="Cancel Selection"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <span className="font-bold text-xs sm:text-sm text-gray-800 whitespace-nowrap">
                    {selectedMsgIds.size} Selected
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    onClick={handleSelectAll}
                    className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-2xs whitespace-nowrap"
                  >
                    {selectedMsgIds.size === activeConv.messages.length ? 'Deselect All' : 'Select All'}
                  </button>
                  <button
                    onClick={handleBatchDelete}
                    disabled={selectedMsgIds.size === 0 || deletingBatch}
                    className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 bg-red-600 text-white font-semibold text-xs rounded-lg hover:bg-red-700 transition-colors shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deletingBatch ? 'Deleting...' : `Delete (${selectedMsgIds.size})`}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-2.5 sm:p-3.5 border-b border-gray-200 flex items-center justify-between bg-white shadow-xs z-10 gap-2 w-full min-w-0">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  {/* WhatsApp-style Back button on mobile */}
                  <button
                    onClick={() => setActiveConv(null)}
                    className="md:hidden p-1.5 -ml-1 text-gray-600 hover:text-brand-dark hover:bg-gray-100 rounded-lg transition-colors shrink-0"
                    title="Back to Chats"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-brand-blue rounded-full flex items-center justify-center text-white font-bold shrink-0">
                    {activeConv.hasSavedName ? (
                      <span className="text-sm uppercase">{activeConv.name.trim().charAt(0)}</span>
                    ) : (
                      <User size={18} />
                    )}
                  </div>
                  <div className="min-w-0">
                    {editingName ? (
                      <form onSubmit={handleSaveContactName} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEditingName(false)
                              setNameInput(activeConv.hasSavedName ? activeConv.name : '')
                            }
                          }}
                          placeholder="Enter contact name..."
                          className="px-2 py-1 text-xs border border-brand-blue rounded-lg outline-none focus:ring-2 focus:ring-brand-blue/30 w-36 sm:w-48"
                          autoFocus
                        />
                        <button
                          type="submit"
                          disabled={savingName}
                          className="p-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                          title="Save Name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingName(false)
                            setNameInput(activeConv.hasSavedName ? activeConv.name : '')
                          }}
                          className="p-1 text-gray-500 hover:bg-gray-100 rounded-lg"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-brand-dark text-sm truncate">{activeConv.name}</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setNameInput(activeConv.hasSavedName ? activeConv.name : '')
                            setEditingName(true)
                          }}
                          className="p-1 text-gray-400 hover:text-brand-blue hover:bg-blue-50 rounded-md transition-colors shrink-0"
                          title={activeConv.hasSavedName ? 'Edit contact name' : 'Save contact name'}
                        >
                          {activeConv.hasSavedName ? <Pencil className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                        </button>
                        {activeConv.needsHuman && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200 shrink-0">
                            <AlertCircle className="w-3 h-3" />
                            <span className="hidden sm:inline">Needs Human</span>
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs text-gray-400 font-mono truncate">{activeConv.phone}</p>
                      {(() => {
                        const win = get24hWindowStatus(activeConv)
                        return (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            win.isOpen
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {win.label}
                          </span>
                        )
                      })()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  {/* Agent Assignment Dropdown */}
                  <select
                    value={getConvAssignment(activeConv.phone)?.assigned_to || ''}
                    onChange={(e) => handleAssignConversation(e.target.value)}
                    className="hidden sm:block px-2 py-1.5 text-[11px] font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blue max-w-[130px]"
                    title="Assign conversation to agent"
                  >
                    <option value="">Unassigned</option>
                    {teamAgents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setCrmPanelOpen(!crmPanelOpen)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      crmPanelOpen
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'text-gray-600 hover:text-amber-800 hover:bg-amber-50 border-gray-200'
                    }`}
                    title="Internal Notes & CRM Fields"
                  >
                    <StickyNote className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden lg:inline">Notes & CRM</span>
                    {getConvNotes(activeConv.phone).length > 0 && (
                      <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded-full text-[10px] font-bold">
                        {getConvNotes(activeConv.phone).length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setIsSelectMode(true)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-brand-blue hover:bg-blue-50 border border-gray-200 rounded-lg transition-colors"
                    title="Select messages to delete"
                  >
                    <CheckSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Select</span>
                  </button>

                  {activeConv.needsHuman && (
                    <button
                      onClick={handleResolveHumanHandOff}
                      disabled={resolving}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 text-white font-semibold text-xs rounded-lg hover:bg-emerald-700 transition-colors shadow-xs disabled:opacity-50"
                      title="Mark as Resolved"
                    >
                      <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Resolve</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteConversation(activeConv.phone)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Chat Thread */}
            <div className="flex-1 p-2 sm:p-6 overflow-y-auto overflow-x-hidden flex flex-col gap-3 w-full min-w-0">
              {(() => {
                const chronological = activeConv.messages.slice().reverse()
                let lastDateKey = null

                return chronological.map((m, idx) => {
                  const isOutbound = m.direction === 'outbound'
                  const isSelected = selectedMsgIds.has(m.id)

                  const msgDate = new Date(m.sent_at)
                  const dateKey = !isNaN(msgDate.getTime()) ? msgDate.toDateString() : null
                  const showDateDivider = dateKey && dateKey !== lastDateKey
                  if (dateKey) lastDateKey = dateKey

                  return (
                    <Fragment key={m.id || idx}>
                      {showDateDivider && (
                        <div className="self-center my-2 select-none">
                          <span className="bg-gray-100 text-gray-600 text-[11px] font-semibold px-3 py-1 rounded-full shadow-2xs border border-gray-200">
                            {formatDateDivider(m.sent_at)}
                          </span>
                        </div>
                      )}

                      <div
                        onClick={() => {
                          if (isSelectMode && m.id && !String(m.id).startsWith('temp_')) {
                            toggleSelectMessage(m.id)
                          }
                        }}
                        className={`group max-w-[85%] sm:max-w-[75%] p-2.5 sm:p-3 rounded-2xl text-sm relative shadow-xs transition-all break-words [overflow-wrap:anywhere] ${
                          isSelectMode ? 'cursor-pointer select-none' : ''
                        } ${
                          isSelected
                            ? 'ring-2 ring-brand-blue ring-offset-2 scale-[1.01]'
                            : ''
                        } ${
                          isOutbound
                            ? 'self-end bg-[#d9fdd3] text-gray-900 rounded-tr-none border border-emerald-100'
                            : 'self-start bg-white text-gray-900 rounded-tl-none border border-gray-200'
                        }`}
                      >
                        {/* Checkbox row in select mode */}
                        {isSelectMode && (
                          <div className="mb-2 flex items-center gap-2 pb-1.5 border-b border-black/5 text-xs">
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-brand-blue shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-gray-400 shrink-0" />
                            )}
                            <span className="text-[11px] font-medium text-gray-600">
                              {isSelected ? 'Selected' : 'Click to select'}
                            </span>
                          </div>
                        )}

                        {/* Rich Content: Image / Document / Text */}
                        {renderMessageContent(m)}

                        <div className="flex items-center justify-end gap-1.5 mt-1.5">
                          {/* Hover Delete Button for this single message (when not in select mode) */}
                          {!isSelectMode && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteMessage(m.id)
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 hover:text-red-600 rounded transition-opacity"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {m.needs_human && (
                            <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 mr-1">
                              Needs Attention
                            </span>
                          )}
                          <span
                            className="text-[11px] text-gray-500 font-mono whitespace-nowrap"
                            title={new Date(m.sent_at).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
                          >
                            {formatBubbleTime(m.sent_at)}
                          </span>
                          {isOutbound && <StatusTick status={m.status} />}
                        </div>
                      </div>
                    </Fragment>
                  )
                })
              })()}
              <div ref={messagesEndRef} />
            </div>

            {/* Selected File Preview Bar (If attached) */}
            {selectedFile && (
              <div className="px-4 py-2 bg-gray-100 border-t border-gray-200 flex items-center justify-between text-xs animate-in fade-in duration-150">
                <div className="flex items-center gap-2 truncate">
                  {selectedFile.previewUrl ? (
                    <img src={selectedFile.previewUrl} alt="preview" className="w-8 h-8 rounded object-cover border" />
                  ) : (
                    <FileText className="w-5 h-5 text-brand-blue shrink-0" />
                  )}
                  <span className="font-semibold text-gray-800 truncate">{selectedFile.name}</span>
                  <span className="text-gray-400">({(selectedFile.file.size / 1024).toFixed(1)} KB)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="p-1 text-gray-500 hover:text-red-500 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Send Reply Form (WhatsApp Web Bar with Attachment) */}
            <div className="p-2 sm:p-3.5 border-t border-gray-200 bg-white w-full min-w-0 relative">
              {/* Quick Replies Popover */}
              {quickReplyOpen && (
                <div className="absolute bottom-full left-2 right-2 sm:left-4 sm:right-auto sm:w-96 mb-2 bg-white border border-gray-200 rounded-2xl shadow-xl p-3 z-30 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="text-xs font-extrabold text-brand-dark flex items-center gap-1.5">
                      <Zap size={14} className="text-amber-500" /> Quick Replies
                    </span>
                    <button type="button" onClick={() => setQuickReplyOpen(false)} className="text-gray-400 hover:text-gray-600">
                      <X size={15} />
                    </button>
                  </div>
                  <div className="max-h-44 overflow-y-auto space-y-1.5">
                    {quickReplies
                      .filter((qr) => !newMessage.startsWith('/') || qr.shortcut.toLowerCase().includes(newMessage.toLowerCase()))
                      .map((qr) => (
                        <div key={qr.id} className="flex items-start justify-between gap-2 p-2 rounded-xl hover:bg-blue-50/70 border border-gray-100 group">
                          <button
                            type="button"
                            onClick={() => {
                              setNewMessage(qr.text)
                              setQuickReplyOpen(false)
                            }}
                            className="text-left flex-1 min-w-0"
                          >
                            <span className="text-[11px] font-mono font-bold text-brand-orange block">{qr.shortcut}</span>
                            <span className="text-xs text-gray-700 line-clamp-2">{qr.text}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuickReply(qr.id)}
                            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                  </div>
                  <form onSubmit={handleAddQuickReply} className="pt-2 border-t border-gray-100 flex gap-1.5">
                    <input
                      type="text"
                      value={newQrShortcut}
                      onChange={(e) => setNewQrShortcut(e.target.value)}
                      placeholder="/tag"
                      className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-[11px] font-mono outline-none"
                    />
                    <input
                      type="text"
                      value={newQrText}
                      onChange={(e) => setNewQrText(e.target.value)}
                      placeholder="Reply text..."
                      className="flex-1 px-2 py-1 border border-gray-200 rounded-lg text-[11px] outline-none"
                    />
                    <button type="submit" className="px-2.5 py-1 bg-brand-blue text-white rounded-lg text-[11px] font-bold flex items-center gap-0.5">
                      <Plus size={12} /> Add
                    </button>
                  </form>
                </div>
              )}
              <form onSubmit={handleSend} className="flex items-center gap-1.5 sm:gap-2 w-full min-w-0">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/csv,text/plain"
                  className="hidden"
                />

                {/* Attachment Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 sm:p-2 text-gray-500 hover:text-brand-blue hover:bg-gray-100 rounded-xl transition-all shrink-0"
                  title="Attach Photo or Document"
                >
                  <Paperclip size={20} />
                </button>

                {/* Send Approved Template Button */}
                <button
                  type="button"
                  onClick={handleOpenTemplateModal}
                  className="p-1.5 sm:p-2 text-gray-500 hover:text-brand-orange hover:bg-orange-50 rounded-xl transition-all shrink-0"
                  title="Send Approved Template"
                >
                  <LayoutTemplate size={20} />
                </button>

                {/* Send Flow / Catalog / UPI Link */}
                <button
                  type="button"
                  onClick={() => setInteractiveModalOpen(true)}
                  className="p-1.5 sm:p-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all shrink-0"
                  title="Send WhatsApp Flow, Product Catalog or UPI Link"
                >
                  <ShoppingBag size={20} />
                </button>

                {/* Quick Replies Button */}
                <button
                  type="button"
                  onClick={() => setQuickReplyOpen((o) => !o)}
                  className={`p-1.5 sm:p-2 rounded-xl transition-all shrink-0 ${
                    quickReplyOpen ? 'bg-amber-100 text-amber-700' : 'text-gray-500 hover:text-amber-600 hover:bg-amber-50'
                  }`}
                  title="Quick Replies (/thanks, /pricing)"
                >
                  <Zap size={20} />
                </button>

                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => {
                    const val = e.target.value
                    setNewMessage(val)
                    if (val.startsWith('/')) setQuickReplyOpen(true)
                  }}
                  placeholder={selectedFile ? 'Add a caption...' : 'Type a message or / for quick replies...'}
                  className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-sm transition-all"
                  autoFocus
                />

                <button
                  type="submit"
                  disabled={!newMessage.trim() && !selectedFile}
                  className="bg-brand-blue hover:bg-blue-900 text-white p-2 sm:p-2.5 rounded-xl transition-all shadow-xs disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                  title="Send"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : loading && conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <div className="w-10 h-10 border-3 border-brand-orange border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-gray-500">Connecting to WhatsApp Inbox...</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <MessageSquare size={48} className="text-gray-300 mb-3" />
            <p className="text-sm">No conversation selected</p>
          </div>
        )}
      </div>

      {/* Send Approved Template Modal */}
      {templateModalOpen && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setTemplateModalOpen(false)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-brand-dark text-base">Send Approved Template</h3>
                <p className="text-xs text-gray-500">To: {activeConv.name} ({activeConv.phone})</p>
              </div>
              <button type="button" onClick={() => setTemplateModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {approvedTemplates.length === 0 ? (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-4">
                No approved templates found. Go to <strong>Templates</strong> to create or submit one from the Ready-to-Use Library.
              </p>
            ) : (
              <form onSubmit={handleSendTemplateMessage} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Select Template</label>
                  <select
                    value={selectedTpl?.name || ''}
                    onChange={(e) => {
                      const found = approvedTemplates.find((t) => t.name === e.target.value)
                      if (found) selectInboxTemplate(found)
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold outline-none"
                  >
                    {approvedTemplates.map((t) => (
                      <option key={t.id || t.name} value={t.name}>
                        {t.name} ({t.category})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedTpl && (
                  <div className="bg-[#ECE5DD] p-3 rounded-xl text-xs text-gray-800">
                    <div className="bg-white p-3 rounded-xl rounded-tl-none shadow-2xs whitespace-pre-wrap">
                      {selectedTpl.body_text}
                    </div>
                  </div>
                )}

                {Object.keys(tplVars).length > 0 && (
                  <div className="space-y-2">
                    {Object.keys(tplVars).sort((a, b) => Number(a) - Number(b)).map((num) => (
                      <div key={num}>
                        <label className="block text-[11px] font-bold text-gray-700 mb-1">
                          Variable &#123;&#123;{num}&#125;&#125;
                        </label>
                        <input
                          type="text"
                          required
                          value={tplVars[num]}
                          onChange={(e) => setTplVars({ ...tplVars, [num]: e.target.value })}
                          placeholder={`Enter value for {{${num}}}`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setTemplateModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendingTpl}
                    className="px-5 py-2 bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl disabled:opacity-50"
                  >
                    {sendingTpl ? 'Sending...' : 'Send Template'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CRM & Internal Team Notes Side Panel */}
      {crmPanelOpen && activeConv && (
        <div className="w-full md:w-80 border-l border-gray-200 bg-white flex flex-col shrink-0 z-20 overflow-y-auto">
          <div className="p-3.5 border-b border-gray-200 flex items-center justify-between bg-amber-50/40">
            <div>
              <h3 className="font-bold text-sm text-brand-dark flex items-center gap-1.5">
                <StickyNote className="w-4 h-4 text-amber-600" />
                CRM & Team Notes
              </h3>
              <p className="text-[11px] text-gray-500">Internal only — never sent to customer</p>
            </div>
            <button
              type="button"
              onClick={() => setCrmPanelOpen(false)}
              className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-5 flex-1 overflow-y-auto">
            {/* Mobile / Quick Agent Assignment */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Assigned Agent
              </label>
              <select
                value={getConvAssignment(activeConv.phone)?.assigned_to || ''}
                onChange={(e) => handleAssignConversation(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue"
              >
                <option value="">Unassigned</option>
                {teamAgents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Contact Custom Fields */}
            <div className="space-y-2.5 pt-3 border-t border-gray-100">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                Contact Custom Fields
              </label>
              {(() => {
                const contactRec = getActiveContactRecord(activeConv.phone)
                const fields = contactRec?.custom_fields && typeof contactRec.custom_fields === 'object'
                  ? Object.entries(contactRec.custom_fields)
                  : []
                return (
                  <>
                    {fields.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No custom fields yet (e.g. City, Order Value).</p>
                    ) : (
                      <div className="space-y-1.5">
                        {fields.map(([k, v]) => (
                          <div key={k} className="flex items-center justify-between bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-lg text-xs">
                            <div className="truncate">
                              <span className="font-bold text-gray-700">{k}:</span>{' '}
                              <span className="text-gray-600">{String(v)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomField(k)}
                              className="text-gray-400 hover:text-red-500 p-0.5 shrink-0"
                              title="Remove field"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <form onSubmit={handleSaveCustomField} className="grid grid-cols-2 gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customFieldKey}
                        onChange={(e) => setCustomFieldKey(e.target.value)}
                        placeholder="Field (e.g. City)"
                        className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                      <input
                        type="text"
                        value={customFieldVal}
                        onChange={(e) => setCustomFieldVal(e.target.value)}
                        placeholder="Value (e.g. Delhi)"
                        className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                      <button
                        type="submit"
                        disabled={savingField}
                        className="col-span-2 py-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-lg disabled:opacity-50"
                      >
                        {savingField ? 'Saving...' : '+ Save Custom Field'}
                      </button>
                    </form>
                  </>
                )
              })()}
            </div>

            {/* Internal Team Notes */}
            <div className="space-y-2.5 pt-3 border-t border-gray-100">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                Internal Team Notes
              </label>
              <form onSubmit={handleAddInternalNote} className="space-y-2">
                <textarea
                  rows={2}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Write an internal note for your team..."
                  className="w-full px-3 py-2 border border-amber-200 bg-amber-50/40 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-400"
                />
                <button
                  type="submit"
                  disabled={savingNote || !newNoteText.trim()}
                  className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg disabled:opacity-50"
                >
                  {savingNote ? 'Adding...' : 'Add Internal Note'}
                </button>
              </form>

              <div className="space-y-2">
                {getConvNotes(activeConv.phone).length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No internal notes yet.</p>
                ) : (
                  getConvNotes(activeConv.phone).map((n) => (
                    <div key={n.id} className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-amber-900 font-bold">
                        <span>{n.author_name || 'Team'}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-normal text-amber-700">
                            {new Date(n.created_at).toLocaleDateString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteInternalNote(n.id)}
                            className="text-amber-700 hover:text-red-600"
                            title="Delete note"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-800 whitespace-pre-wrap">{n.note}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Flows / Product Catalog / UPI Payment Modal */}
      {interactiveModalOpen && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setInteractiveModalOpen(false)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-brand-dark text-base">Flows, Catalog &amp; UPI Payment</h3>
                <p className="text-xs text-gray-500">To: {activeConv.name} ({activeConv.phone})</p>
              </div>
              <button type="button" onClick={() => setInteractiveModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 bg-gray-100 p-1 rounded-xl">
              {[
                { id: 'upi', label: '💳 UPI Link' },
                { id: 'flow', label: '📋 WA Flow' },
                { id: 'catalog', label: '🛍️ Catalog' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInteractiveType(t.id)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    interactiveType === t.id ? 'bg-white text-brand-dark shadow-2xs' : 'text-gray-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendInteractive} className="space-y-3">
              {interactiveType === 'upi' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Merchant UPI ID *</label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. business@okicici"
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Amount (₹) *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={upiAmount}
                        onChange={(e) => setUpiAmount(e.target.value)}
                        placeholder="999"
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Order / Note</label>
                      <input
                        type="text"
                        value={upiNote}
                        onChange={(e) => setUpiNote(e.target.value)}
                        placeholder="Order #1024"
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {interactiveType === 'flow' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Meta Published Flow ID *</label>
                    <input
                      type="text"
                      required
                      value={flowId}
                      onChange={(e) => setFlowId(e.target.value)}
                      placeholder="e.g. 123456789012345"
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Button Label</label>
                    <input
                      type="text"
                      value={flowCta}
                      onChange={(e) => setFlowCta(e.target.value)}
                      placeholder="Open Form"
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Message Body</label>
                    <textarea
                      rows={2}
                      value={flowBody}
                      onChange={(e) => setFlowBody(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none"
                    />
                  </div>
                </>
              )}

              {interactiveType === 'catalog' && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Catalog Message Body</label>
                  <textarea
                    rows={3}
                    value={catalogBody}
                    onChange={(e) => setCatalogBody(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    Requires a Meta Commerce Catalog linked to your WABA in WhatsApp Manager.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInteractiveModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingInteractive}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl disabled:opacity-50"
                >
                  {sendingInteractive ? 'Sending...' : 'Send Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
