import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Rocket, Zap, Crown } from 'lucide-react'
import api from '../lib/api'
import PublicNavbar from '../components/PublicNavbar'

// ─── Animation hook: triggers when element enters viewport ───
function useInView(threshold = 0.15) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

// ─── Counter hook ───
function useCounter(target, duration = 1800, inView = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!inView) return
    let start = null
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Number.isInteger(target) ? Math.floor(ease * target) : Number((ease * target).toFixed(1)))
      if (progress < 1) requestAnimationFrame(step)
      else setCount(target)
    }
    requestAnimationFrame(step)
  }, [inView, target, duration])
  return count
}

// ─── Ripple button ───
function RippleButton({ children, className, to, onClick }) {
  const [ripples, setRipples] = useState([])
  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()
    setRipples(r => [...r, { x, y, id }])
    setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 600)
    onClick && onClick(e)
  }
  const inner = <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
  const rippleEls = ripples.map(rp => (
    <span
      key={rp.id}
      className="absolute rounded-full bg-white/30 pointer-events-none animate-ripple"
      style={{ left: rp.x - 10, top: rp.y - 10, width: 20, height: 20 }}
    />
  ))
  if (to) {
    return (
      <Link to={to} className={`relative overflow-hidden ${className}`} onClick={handleClick}>
        {rippleEls}{inner}
      </Link>
    )
  }
  return (
    <button type="button" className={`relative overflow-hidden ${className}`} onClick={handleClick}>
      {rippleEls}{inner}
    </button>
  )
}

// ─── WORD CYCLER ───
function WordCycle() {
  const words = ['Sales Engine', 'Support Desk', 'Growth Channel', 'AI Assistant']
  const [idx, setIdx] = useState(0)
  const [animOut, setAnimOut] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimOut(true)
      setTimeout(() => {
        setIdx(i => (i + 1) % words.length)
        setAnimOut(false)
      }, 280)
    }, 2600)
    return () => clearInterval(interval)
  }, [])

  return (
    <span className="inline-block relative overflow-hidden align-bottom">
      <span className={`inline-block text-[#F97316] transition-all duration-300 ${animOut ? '-translate-y-4 opacity-0' : 'translate-y-0 opacity-100'}`}>
        {words[idx]}
      </span>
    </span>
  )
}

// ─── INTERACTIVE HERO SHOWCASE ───
function HeroShowcase() {
  const [tab, setTab] = useState('broadcast') // 'broadcast' | 'ai' | 'team'
  const [typedUrl, setTypedUrl] = useState('https://sharmastore.in')
  const [sendingPulse, setSendingPulse] = useState(false)

  useEffect(() => {
    const urls = ['https://sharmastore.in', 'https://sharmastore.in/pricing', 'https://sharmastore.in/faq']
    let i = 0
    const timer = setInterval(() => {
      i = (i + 1) % urls.length
      setTypedUrl(urls[i])
      setSendingPulse((p) => !p)
    }, 2200)
    return () => clearInterval(timer)
  }, [])

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', clickable: true },
    { id: 'inbox', label: 'Inbox', icon: '💬', badge: '3', clickable: true },
    { id: 'ai', label: 'AI Agent', icon: '🤖', clickable: true },
    { id: 'contacts', label: 'Contacts', icon: '👥', clickable: true },
    { id: 'templates', label: 'Templates', icon: '📋', clickable: true },
    { id: 'broadcast', label: 'Broadcast', icon: '📢', clickable: true },
    { id: 'team', label: 'Team Members', icon: '👤', badge: '5 SLOTS', clickable: true },
  ]

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-blue-200/80 overflow-hidden w-full max-w-2xl mx-auto">
      {/* Real Growthwapi Dashboard Top Chrome */}
      <div className="bg-gradient-to-r from-[#0F2544] via-[#1E3A5F] to-[#2563EB] text-white px-4 py-2.5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <img src="/logo-white.jpg" alt="Growthwapi" className="h-6 sm:h-7 object-contain mix-blend-screen" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-amber-200 bg-white/10 border border-white/20 px-2 py-0.5 rounded-full hidden sm:inline">
            Growth Plan
          </span>
          <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            API Connected
          </span>
        </div>
      </div>

      {/* Dashboard Body: Real White Sidebar + Interactive Workspace */}
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Left Sidebar (Matches real Growthwapi Dashboard) */}
        <div className="hidden sm:flex sm:col-span-4 bg-white border-r border-gray-200 p-2.5 flex-col justify-between">
          <div className="space-y-0.5">
            {sidebarItems.map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => item.clickable && setTab(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-left ${
                    active
                      ? 'bg-[#F97316] text-white shadow-sm'
                      : item.clickable
                      ? 'text-[#1E3A5F] hover:bg-orange-50 cursor-pointer'
                      : 'text-gray-500 cursor-default'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                      active ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Normal Client Profile Footer (No Super Admin / Lifetime labels) */}
          <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center gap-2 px-1.5">
            <div className="w-7 h-7 rounded-full bg-[#F97316] text-white font-black text-xs flex items-center justify-center shrink-0">
              R
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[#1E3A5F] truncate">rahul@sharmastore.in</div>
              <span className="inline-block text-[8px] font-extrabold bg-blue-50 text-[#2563EB] border border-blue-200 px-1.5 py-0.2 rounded-full">
                GROWTH PLAN
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Mode Switcher (All 7 Tabs) */}
        <div className="sm:hidden px-3 pt-2.5 pb-2 bg-slate-50 border-b border-gray-100 flex overflow-x-auto gap-1.5">
          {[
            { id: 'dashboard', label: '📊 Dashboard' },
            { id: 'inbox', label: '💬 Inbox' },
            { id: 'ai', label: '🤖 AI Agent' },
            { id: 'contacts', label: '👥 Contacts' },
            { id: 'templates', label: '📋 Templates' },
            { id: 'broadcast', label: '📢 Broadcast' },
            { id: 'team', label: '👤 Team' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-all ${
                tab === t.id
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Right Interactive Workspace Canvas */}
        <div className="sm:col-span-8 p-3.5 sm:p-4 bg-[#F8FAFC] space-y-3 min-h-[300px]">
          {tab === 'dashboard' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">Welcome, Rahul Sharma</div>
                  <div className="text-[10px] text-gray-500">WhatsApp Number: +91 98765 43210</div>
                </div>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ● Quality: HIGH
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Messages Sent', val: '12,480', sub: '+18% this week', cls: 'border-orange-200 bg-orange-50/50 text-[#F97316]' },
                  { label: 'Read Rate', val: '89.4%', sub: 'Meta Cloud API', cls: 'border-blue-200 bg-blue-50/50 text-[#2563EB]' },
                  { label: 'Wallet Balance', val: '₹4,250', sub: '1,000 free chats/mo', cls: 'border-emerald-200 bg-emerald-50/50 text-emerald-700' },
                  { label: 'AI Bot Replies', val: '342 / 500', sub: 'Growth Plan Quota', cls: 'border-amber-200 bg-amber-50/50 text-amber-700' },
                ].map((k) => (
                  <div key={k.label} className={`rounded-2xl border p-2.5 bg-white shadow-2xs ${k.cls.split(' ')[0]}`}>
                    <div className="text-[9px] font-bold text-gray-500">{k.label}</div>
                    <div className={`text-sm font-black mt-0.5 ${k.cls.split(' ')[2]}`}>{k.val}</div>
                    <div className="text-[9px] text-gray-400 mt-0.5">{k.sub}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-2.5 flex items-center justify-between text-[10px]">
                <span className="font-bold text-[#1E3A5F]">Last Campaign: Festive Sale</span>
                <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">98.4% Delivered</span>
              </div>
            </>
          )}

          {tab === 'inbox' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">Shared Team Inbox</div>
                  <div className="text-[10px] text-gray-500">Live multi-agent WhatsApp support</div>
                </div>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  24h Window: 18h left
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2">
                {/* Mini Chat List */}
                <div className="col-span-5 bg-white rounded-2xl border border-gray-200 p-1.5 space-y-1">
                  {[
                    { name: 'Rahul Verma', msg: 'Order #8821 status?', active: true, time: 'Now' },
                    { name: 'Priya Nair', msg: 'Share pricing PDF', active: false, time: '12m' },
                    { name: 'Ananya Roy', msg: 'Payment done ✓', active: false, time: '1h' },
                  ].map((c) => (
                    <div
                      key={c.name}
                      className={`p-1.5 rounded-xl text-[10px] ${
                        c.active ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between font-bold text-[#1E3A5F]">
                        <span className="truncate">{c.name}</span>
                        <span className="text-[8px] text-gray-400">{c.time}</span>
                      </div>
                      <div className="text-[9px] text-gray-500 truncate">{c.msg}</div>
                    </div>
                  ))}
                </div>

                {/* Chat Thread */}
                <div className="col-span-7 bg-[#ECE5DD] rounded-2xl p-2 flex flex-col justify-between space-y-1.5 border border-black/5">
                  <div className="space-y-1.5">
                    <div className="bg-white rounded-xl rounded-tl-none p-2 text-[9px] text-gray-800 max-w-[90%] shadow-2xs">
                      Hi, please share my order #8821 tracking link.
                    </div>
                    <div className="bg-[#d9fdd3] rounded-xl rounded-tr-none p-2 text-[9px] text-gray-900 max-w-[92%] ml-auto shadow-2xs">
                      <span className="font-bold text-[#1E3A5F] block">Priya (Sales Agent)</span>
                      Sure Rahul! Dispatched via BlueDart. Track here ↗
                      <span className="block text-[8px] text-sky-600 text-right font-bold">✓✓ Read</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl px-2 py-1 text-[9px] text-gray-400 flex items-center justify-between border border-gray-200">
                    <span>Type reply or /quick...</span>
                    <span className="bg-[#F97316] text-white px-2 py-0.5 rounded-lg font-bold">Send</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'contacts' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">Contacts &amp; Smart Segments</div>
                  <div className="text-[10px] text-gray-500">2,450 verified contacts • Excel/CSV</div>
                </div>
                <span className="text-[9px] font-extrabold text-white bg-[#2563EB] px-2 py-1 rounded-lg">
                  📢 Broadcast Segment
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
                <div className="px-3 py-2 bg-slate-50 border-b border-gray-100 flex items-center justify-between text-[9px] font-bold text-gray-500 uppercase">
                  <span>Name &amp; Phone</span>
                  <span>Tag / Custom Field</span>
                </div>
                <div className="divide-y divide-gray-100">
                  {[
                    { name: 'Rahul Sharma', phone: '919876543210', tag: 'VIP', field: 'City: Delhi' },
                    { name: 'Priya Verma', phone: '918765432109', tag: 'Repeat Buyer', field: 'Order: ₹3,499' },
                    { name: 'Aman Gupta', phone: '917654321098', tag: 'Website Lead', field: 'City: Mumbai' },
                  ].map((c) => (
                    <div key={c.phone} className="px-3 py-2 flex items-center justify-between text-[10px]">
                      <div>
                        <div className="font-bold text-[#1E3A5F]">{c.name}</div>
                        <div className="text-[9px] font-mono text-gray-400">{c.phone}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="px-1.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] font-bold text-[8px]">{c.tag}</span>
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold text-[8px]">{c.field}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'templates' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">WhatsApp Message Templates</div>
                  <div className="text-[10px] text-gray-500">50+ Ready Library &amp; Carousel Builder</div>
                </div>
                <span className="text-[9px] font-extrabold text-white bg-[#F97316] px-2.5 py-1 rounded-lg">
                  + Create Template
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { name: 'gw_ecom_order_confirmed', cat: 'UTILITY', body: 'Hi {{1}}, your order {{2}} is confirmed & being packed!' },
                  { name: 'festive_mega_sale', cat: 'MARKETING', body: 'Hi {{1}}! Flat 30% OFF today only. Use code FEST30.' },
                ].map((tpl) => (
                  <div key={tpl.name} className="bg-white rounded-2xl border border-gray-200 p-2.5 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black text-[#1E3A5F] truncate">{tpl.name}</span>
                      <span className="text-[8px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full shrink-0">
                        ✓ Approved
                      </span>
                    </div>
                    <span className={`inline-block text-[8px] font-black px-1.5 py-0.5 rounded ${
                      tpl.cat === 'MARKETING' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {tpl.cat}
                    </span>
                    <div className="bg-[#ECE5DD] p-2 rounded-xl text-[9px] text-gray-800 leading-snug">
                      {tpl.body}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'broadcast' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">Broadcast</div>
                  <div className="text-[10px] text-gray-500">Official approved template campaign</div>
                </div>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ⚡ Personalization ON
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Compose Box */}
                <div className="bg-white rounded-2xl border border-gray-200 p-3 space-y-2 shadow-2xs">
                  <div className="text-[10px] font-extrabold text-[#1E3A5F]">Compose Template</div>
                  <div className="bg-slate-50 border border-gray-200 rounded-lg px-2 py-1.5 text-[10px] font-mono text-gray-700 truncate">
                    gw_ecom_order_confirmed
                  </div>
                  <div className="bg-orange-50/70 border border-orange-200 rounded-lg p-2 space-y-1">
                    <div className="flex items-center justify-between text-[9px] font-bold">
                      <span className="text-gray-700">Variable &#123;&#123;1&#125;&#125;</span>
                      <span className="bg-[#F97316] text-white px-1.5 py-0.5 rounded text-[8px]">Contact Name</span>
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700">
                      Auto: Rahul, Priya, Aman...
                    </div>
                  </div>
                  <div
                    className={`w-full py-2 rounded-xl text-center text-[10px] font-extrabold text-white transition-all shadow-sm ${
                      sendingPulse ? 'bg-emerald-600 scale-[1.01]' : 'bg-[#F97316]'
                    }`}
                  >
                    {sendingPulse ? '✓ Sending 1,240 Messages...' : 'Send Broadcast Now →'}
                  </div>
                </div>

                {/* WhatsApp Live Preview */}
                <div className="bg-[#ECE5DD] rounded-2xl p-2.5 border border-black/5 flex flex-col justify-between">
                  <div className="text-[9px] font-bold text-gray-600 mb-1.5 flex items-center justify-between">
                    <span>WhatsApp Preview</span>
                    <span className="text-emerald-700">✓✓ Read</span>
                  </div>
                  <div className="bg-white rounded-xl rounded-tl-none p-2.5 text-[10px] text-gray-800 shadow-xs space-y-1">
                    <div className="font-black text-[#1E3A5F]">Order Confirmed</div>
                    <p className="leading-relaxed">
                      Hi <span className="bg-orange-100 text-[#C2410C] font-bold px-1 rounded">Rahul</span>, your order #ORD-8821 of ₹1,499 has been confirmed!
                    </p>
                    <div className="pt-1.5 border-t border-gray-100 text-center font-bold text-[#2563EB]">
                      Track Order ↗
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'ai' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">🤖 AI Agent Assistant</div>
                  <div className="text-[10px] text-gray-500">Train on your Website or Custom Q&amp;A</div>
                </div>
                <span className="text-[9px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                  500 AI Replies/mo
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-3 space-y-2.5 shadow-2xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded-xl border-2 border-[#F97316] bg-orange-50/50">
                    <div className="text-[10px] font-black text-[#1E3A5F]">🌐 Website Crawler</div>
                    <div className="text-[9px] text-gray-500">Auto-scans 20 pages</div>
                  </div>
                  <div className="p-2 rounded-xl border border-gray-200 bg-gray-50">
                    <div className="text-[10px] font-bold text-gray-700">📖 Custom Text / Q&amp;A</div>
                    <div className="text-[9px] text-gray-500">Paste FAQs &amp; policies</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[9px] font-bold text-gray-600">Website URL *</div>
                  <div className="px-2.5 py-1.5 border border-blue-200 bg-blue-50/30 rounded-lg text-[10px] font-mono text-[#1E3A5F] flex items-center justify-between">
                    <span className="truncate">{typedUrl}</span>
                    <span className="w-1.5 h-3.5 bg-[#F97316] animate-pulse shrink-0 ml-1" />
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-[10px] text-emerald-900 flex items-center justify-between">
                  <span>🤖 Auto-replying 24/7 + Keyword Menu Bot active</span>
                  <span className="font-black text-emerald-700">LIVE</span>
                </div>
              </div>
            </>
          )}

          {tab === 'team' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-black text-[#1E3A5F]">👥 Team Members</div>
                  <div className="text-[10px] text-gray-500">Multi-Agent Shared Inbox Access</div>
                </div>
                <span className="text-[9px] font-extrabold text-white bg-[#F97316] px-2.5 py-1 rounded-lg">
                  + Add Member
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-3 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <div>
                    <div className="text-[9px] font-bold text-gray-400 uppercase">Workspace Quota • Growth Plan</div>
                    <div className="text-base font-black text-[#1E3A5F]">
                      3 / 5 <span className="text-[10px] font-semibold text-gray-500">Team Slots Used</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200 px-2 py-0.5 rounded-full">
                    2 Slots Free
                  </span>
                </div>

                <div className="space-y-1.5">
                  {[
                    { init: 'R', name: 'Rahul Sharma', role: 'Owner', email: 'rahul@sharmastore.in', cls: 'bg-[#F97316]' },
                    { init: 'P', name: 'Priya Verma', role: 'Sales Agent', email: 'priya@sharmastore.in', cls: 'bg-[#2563EB]' },
                    { init: 'A', name: 'Aman Gupta', role: 'Support Agent', email: 'aman@sharmastore.in', cls: 'bg-emerald-600' },
                  ].map((m) => (
                    <div key={m.email} className="flex items-center justify-between p-1.5 rounded-xl bg-slate-50 border border-gray-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center shrink-0 ${m.cls}`}>
                          {m.init}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold text-[#1E3A5F] truncate">{m.name}</div>
                          <div className="text-[9px] text-gray-400 truncate">{m.email}</div>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-gray-600 bg-white border border-gray-200 px-2 py-0.5 rounded-full shrink-0">
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── INTERACTIVE DEMO MODAL ───
function WatchDemoModal({ open, onClose }) {
  const [step, setStep] = useState(0)
  if (!open) return null

  const steps = [
    {
      title: '1. Connect WhatsApp in 2 Minutes',
      desc: 'Click "Connect Now" inside your Growthwapi Dashboard. Log in with Facebook via Meta Official Embedded Signup, verify OTP, and your number goes live — zero coding required.',
      highlights: ['Official Meta Tech Provider flow', 'Permanent API token auto-configured', 'Webhooks & delivery ticks ready instantly'],
      previewTitle: 'Meta Embedded Signup',
      previewStatus: 'Connected: +91 87573 09209',
    },
    {
      title: '2. Pick Templates & Import Contacts',
      desc: 'Upload Excel/CSV contacts with tags, choose from ready-made Meta-compliant templates, and submit for approval in 1 click.',
      highlights: ['1-click Ready-to-Use Template Library', 'Excel / CSV & bulk paste import', 'Smart customer tags (VIP, Leads, Buyers)'],
      previewTitle: 'Ready-to-Use Library',
      previewStatus: 'Template Approved in ~2 mins',
    },
    {
      title: '3. Launch Broadcasts & 24/7 AI Agent',
      desc: 'Send targeted campaigns to thousands of opted-in contacts, track Sent/Delivered/Read analytics, and let your OpenAI bot answer queries 24/7.',
      highlights: ['Real-time Shared Team Inbox', 'Website-trained AI Auto-Reply Agent', 'Human Handoff flag for complex queries'],
      previewTitle: 'Campaign + AI Live',
      previewStatus: '89% Read Rate • 24/7 AI Active',
    },
  ]

  const current = steps[step]

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F97316]">Interactive Product Tour</span>
            <h3 className="text-xl font-black text-[#1E3A5F]">How Growthwapi Works</h3>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold">
            ✕
          </button>
        </div>

        {/* Step Pills */}
        <div className="grid grid-cols-3 gap-2">
          {steps.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStep(i)}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-left ${
                step === i ? 'bg-[#1E3A5F] text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Step 0{i + 1}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-slate-50 border border-gray-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-lg font-extrabold text-[#1E3A5F]">{current.title}</h4>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
              {current.previewStatus}
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{current.desc}</p>
          <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
            {current.highlights.map((h) => (
              <div key={h} className="bg-white border border-gray-200 rounded-xl p-3 text-xs font-semibold text-gray-700 flex items-start gap-2">
                <span className="text-emerald-600 font-black">✓</span>
                <span>{h}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) % steps.length)}
            className="text-xs font-bold text-[#1E3A5F] hover:text-[#F97316]"
          >
            Next Step →
          </button>
          <div className="flex items-center gap-2.5">
            <Link
              to="/signup"
              onClick={onClose}
              className="bg-[#F97316] hover:bg-orange-600 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-all"
            >
              Start 7-Day Free Trial →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── STATS COUNTER CARD ───
function StatCard({ target, suffix, label, delay, inView }) {
  const count = useCounter(target, 1800, inView)
  return (
    <div
      className={`text-center transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="text-4xl sm:text-5xl font-black text-white mb-2">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-[#F97316] font-bold text-xs sm:text-sm uppercase tracking-wider">{label}</div>
    </div>
  )
}

// ─── FAQ ITEM ───
function FaqItem({ q, a, isOpen, onToggle }) {
  const contentRef = useRef(null)
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:border-gray-300 transition-colors">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-bold text-gray-800 pr-4">{q}</span>
        <span className={`text-2xl text-[#F97316] transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-all duration-350 ease-in-out"
        style={{ maxHeight: isOpen ? (contentRef.current?.scrollHeight + 'px' || '500px') : '0px' }}
      >
        <p className="px-6 pb-5 text-gray-600 leading-relaxed text-sm sm:text-base">{a}</p>
      </div>
    </div>
  )
}

// ─── CLIENT DATA (COMPANIES & TESTIMONIALS) ───
const CLIENT_COMPANIES = [
  {
    company: 'The Backstory Media',
    founder: 'Shourabh Tomar',
    role: 'CEO & Founder',
    website: 'https://thebackstorymedia.com',
    displayUrl: 'thebackstorymedia.com',
    logo: '/thebackstorymedia logo.png.png',
    avatarInitials: 'ST',
    text: "Growthwapi transformed how we communicate with our media clients. Automated project milestone updates and bulk WhatsApp campaigns deliver 98% open rates with zero deliverability issues.",
    rating: 5
  },
  {
    company: 'Sportspefb',
    founder: 'Dr. Aashish Jakhar',
    role: 'Founder & President',
    website: 'https://sportspefb.org',
    displayUrl: 'Sportspefb.org',
    logo: '/sportspefb logo.png.png',
    avatarInitials: 'AJ',
    text: "Managing athlete registrations and nationwide sports event notices used to take days. With Growthwapi's official WhatsApp Business API, we broadcast verified updates in seconds.",
    rating: 5
  },
  {
    company: 'The Take Studio',
    founder: 'Shourabh Tomar',
    role: 'Founder & CEO',
    website: 'https://thetakestudio.com',
    displayUrl: 'thetakestudio.com',
    logo: '/thetakestudio logo.png.png',
    avatarInitials: 'ST',
    text: "Our studio bookings doubled after automating shoot confirmations and portfolio links via Growthwapi. The official green-tick ready integration gives our clients immense confidence.",
    rating: 5
  },
  {
    company: 'NPVL',
    founder: 'Mr. Parveen Mishra',
    role: 'Co-Founder',
    website: 'https://npvlofficial.com',
    displayUrl: 'Npvlofficial.com',
    logo: '/npvl logo.png.png',
    avatarInitials: 'PM',
    text: "High reliability and instant message delivery were must-haves for our commercial operations. Growthwapi is rock solid, and their template approval support is lightning fast.",
    rating: 5
  },
  {
    company: 'Veer Teja Water Technology',
    founder: 'Nemi Chand',
    role: 'Founder & Owner',
    website: 'https://veertejawatertech.store',
    displayUrl: 'Veertejawatertech.store',
    logo: '/veertejawatertech logo.png.png',
    avatarInitials: 'NC',
    text: "Automated service schedules, warranty alerts, and filter replacement reminders via WhatsApp helped us achieve an 85%+ repeat customer rate. Best investment for our business!",
    rating: 5
  }
]

// ─── INDUSTRY USE CASES DATA ───
const INDUSTRY_USE_CASES = [
  {
    id: 'ecommerce',
    label: 'E-commerce & D2C',
    icon: '🛍️',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=700&q=80',
    headline: 'Recover Abandoned Carts & Boost Repeat Orders by 3X',
    desc: 'Send instant order confirmations, shipping updates, COD confirmations, and festive discount broadcasts directly on WhatsApp.',
    bullets: ['Order & Shipping Alerts (Utility ₹0.25/msg)', 'Festive & Flash Sale Broadcasts', '24/7 AI Product & Return Assistant'],
    previewHeader: 'Order Dispatched!',
    previewBody: 'Hi Ananya, your order #ORD-8821 has been shipped via BlueDart. Expected delivery: Tomorrow by 6 PM.',
    previewBtn: 'Track Order',
  },
  {
    id: 'education',
    label: 'Coaching & EdTech',
    icon: '🎓',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
    headline: 'Convert 2X More Student Admissions & Automate Fee Reminders',
    desc: 'Follow up with course leads instantly, share demo class links, send fee due reminders, and answer parent FAQs 24/7.',
    bullets: ['Instant Lead Follow-up on Inquiry', 'Fee Payment & Class Schedule Reminders', 'Multi-Agent Counselor Inbox'],
    previewHeader: 'Demo Class Reminder',
    previewBody: 'Hello Aarav, your FREE LIVE Demo Class for Full-Stack Batch starts today at 7:00 PM. Tap below to join!',
    previewBtn: 'Join Class Now',
  },
  {
    id: 'healthcare',
    label: 'Clinics & Healthcare',
    icon: '🏥',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
    headline: 'Reduce No-Shows with Automated Appointment Reminders',
    desc: 'Confirm patient slots, share lab reports as PDFs in Inbox, and send follow-up care instructions effortlessly.',
    bullets: ['Appointment Confirmation & Reschedule', 'PDF Reports & Prescriptions in Inbox', 'AI Receptionist for Timings & Fees'],
    previewHeader: 'Appointment Confirmed',
    previewBody: 'Dear Priya, your dental checkup with Dr. Mehta is confirmed for Tomorrow at 11:30 AM. Reply below to confirm.',
    previewBtn: 'Confirm Visit',
  },
  {
    id: 'realestate',
    label: 'Real Estate & Services',
    icon: '🏢',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=700&q=80',
    headline: 'Qualify Property Buyers & Book Site Visits Automatically',
    desc: 'Share project brochures (PDF), floor plans, location pins, and qualify high-intent buyers using your AI WhatsApp Agent.',
    bullets: ['Brochure & Price Sheet Auto-Send', 'Site Visit Scheduling & Reminders', 'Tag Leads by Budget & Location'],
    previewHeader: 'Site Visit Scheduled',
    previewBody: 'Hi Vikram, thank you for your interest in Skyview Residences (3 BHK). Our team is ready for your site visit on Saturday at 4 PM.',
    previewBtn: 'Get Directions',
  },
  {
    id: 'salon',
    label: 'Salon, Spa & Wellness',
    icon: '💇',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=700&q=80',
    headline: 'Fill Empty Weekday Slots with Targeted WhatsApp Offers',
    desc: 'Re-engage past customers with monthly grooming reminders, birthday discounts, and quick booking confirmations.',
    bullets: ['VIP & Regular Customer Tagging', 'Slow-Day Discount Broadcasts', 'Instant Booking Confirmations'],
    previewHeader: 'Weekend Glow Offer',
    previewBody: 'Hi Neha! Enjoy 25% OFF on Hair Spa & Facial this Wednesday & Thursday at Studio Glow. Limited slots!',
    previewBtn: 'Book Slot',
  },
]

// ─── TESTIMONIAL SLIDER ───
function TestimonialSlider() {
  const testimonials = CLIENT_COMPANIES
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [fading, setFading] = useState(false)

  const goTo = (i) => {
    if (i === active) return
    setFading(true)
    setTimeout(() => { setActive(i); setFading(false) }, 280)
  }

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => goTo((active + 1) % testimonials.length), 4500)
    return () => clearInterval(t)
  }, [active, paused, testimonials.length])

  const t = testimonials[active]
  return (
    <div className="relative max-w-3xl mx-auto" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <button
        type="button"
        onClick={() => goTo((active - 1 + testimonials.length) % testimonials.length)}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-12 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:text-[#F97316] hover:scale-110 transition-all z-10"
        title="Previous Review"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={() => goTo((active + 1) % testimonials.length)}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-12 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:text-[#F97316] hover:scale-110 transition-all z-10"
        title="Next Review"
      >
        ›
      </button>
      <div className={`bg-white rounded-3xl p-7 sm:p-10 shadow-xl border border-gray-100 transition-opacity duration-300 ${fading ? 'opacity-0' : 'opacity-100'}`}>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex gap-1 text-[#F97316] text-xl">
            {'★★★★★'.split('').map((s, i) => <span key={i}>{s}</span>)}
          </div>
          <a
            href={t.website}
            target="_blank"
            rel="noopener noreferrer"
            title={`Visit ${t.company} (${t.displayUrl})`}
            className="flex items-center gap-2.5 px-3.5 py-1.5 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-[#F97316]/50 rounded-xl transition-all group"
          >
            <div className="h-7 w-20 flex items-center justify-center">
              <img src={t.logo} alt={t.company} className="max-h-7 max-w-full object-contain" onError={e => { e.target.style.display = 'none' }} />
            </div>
            <span className="text-xs font-bold text-[#1E3A5F] group-hover:text-[#F97316] hidden sm:inline">{t.displayUrl} ↗</span>
          </a>
        </div>
        <p className="text-gray-700 text-base sm:text-lg leading-relaxed mb-8 italic">&ldquo;{t.text}&rdquo;</p>
        <div className="flex items-center justify-between border-t border-gray-100 pt-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-orange-500 to-amber-400 text-white font-black text-base flex items-center justify-center shadow-md shrink-0">
              {t.avatarInitials}
            </div>
            <div>
              <div className="font-extrabold text-gray-900 text-base">{t.founder}</div>
              <div className="text-xs text-gray-500 font-medium">{t.role}</div>
              <a
                href={t.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#F97316] hover:underline font-bold inline-flex items-center gap-1 mt-0.5"
              >
                <span>{t.company}</span>
                <span className="text-[10px]">↗</span>
              </a>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hidden sm:inline-flex items-center gap-1">
            ✓ Verified Client
          </span>
        </div>
      </div>
      <div className="flex justify-center gap-2 mt-6">
        {testimonials.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'bg-[#F97316] w-6' : 'bg-gray-300 w-2'}`}
            title={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

// ─── MARQUEE ───
function Marquee() {
  const repeated = [...CLIENT_COMPANIES, ...CLIENT_COMPANIES, ...CLIENT_COMPANIES, ...CLIENT_COMPANIES]
  return (
    <div className="overflow-hidden relative group py-2">
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10 pointer-events-none" />

      <div className="flex gap-5 animate-marquee group-hover:[animation-play-state:paused]" style={{ width: 'max-content' }}>
        {repeated.map((item, i) => (
          <a
            key={i}
            href={item.website}
            target="_blank"
            rel="noopener noreferrer"
            title={`Visit ${item.company} (${item.displayUrl})`}
            className="flex items-center gap-4 px-5 py-3.5 bg-white border border-gray-200/90 rounded-2xl shadow-2xs hover:shadow-lg hover:border-[#F97316] hover:-translate-y-1 transition-all duration-300 group/card shrink-0 cursor-pointer"
          >
            <div className="h-11 w-28 sm:w-32 flex items-center justify-center p-1 bg-gray-50/70 rounded-xl border border-gray-100">
              <img
                src={item.logo}
                alt={item.company}
                className="max-h-9 max-w-full object-contain transition-transform duration-300 group-hover/card:scale-105"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-sm text-[#1E3A5F] group-hover/card:text-[#F97316] transition-colors whitespace-nowrap">
                  {item.company}
                </span>
                <span className="text-xs text-gray-400 group-hover/card:text-[#F97316] transition-colors">↗</span>
              </div>
              <span className="text-[11px] text-gray-500 font-medium whitespace-nowrap">
                {item.founder} ({item.role})
              </span>
              <span className="text-[10px] text-[#F97316] font-semibold whitespace-nowrap">
                {item.displayUrl}
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

// ─── MAIN COMPONENT ───
export default function LandingPage() {
  const [searchParams] = useSearchParams()
  const refCode = searchParams.get('ref')
  const [activeRefCode, setActiveRefCode] = useState('')

  useEffect(() => {
    const code = refCode || localStorage.getItem('gw_referral_code') || ''
    if (code) {
      const cleanCode = code.trim().toUpperCase()
      setActiveRefCode(cleanCode)
      localStorage.setItem('gw_referral_code', cleanCode)
      if (refCode) {
        api.post('/api/affiliate/track-click', { code: cleanCode }).catch(() => {})
      }
    }
  }, [refCode])

  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [demoOpen, setDemoOpen] = useState(false)
  const [activeIndustry, setActiveIndustry] = useState(INDUSTRY_USE_CASES[0].id)
  const [mobileFeatIdx, setMobileFeatIdx] = useState(0)
  const [mobileFeatPaused, setMobileFeatPaused] = useState(false)

  useEffect(() => {
    if (mobileFeatPaused) return
    const timer = setInterval(() => {
      setMobileFeatIdx((prev) => (prev + 1) % 6)
    }, 2000)
    return () => clearInterval(timer)
  }, [mobileFeatPaused])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const [featRef, featInView] = useInView(0.1)
  const [statsRef, statsInView] = useInView(0.2)
  const [howRef, howInView] = useInView(0.15)
  const [pricRef, pricInView] = useInView(0.1)

  const features = [
    {
      icon: '📢',
      title: 'High-Delivery Bulk Broadcasts',
      desc: 'Send official Meta-approved template campaigns to thousands of opted-in contacts with zero ban risk and live read analytics.',
      tag: 'No Ban Risk',
      cardCls: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70 border-orange-200/80',
      iconCls: 'bg-orange-500 text-white shadow-md shadow-orange-200',
      tagCls: 'bg-orange-100 text-orange-800',
    },
    {
      icon: '🤖',
      title: '24/7 AI Smart Agent',
      desc: 'Train an OpenAI chatbot on your website or FAQs to answer customer queries, share pricing, and hand off hot leads to your team.',
      tag: 'Website Trained',
      cardCls: 'bg-gradient-to-br from-indigo-50/90 via-white to-purple-50/70 border-indigo-200/80',
      iconCls: 'bg-indigo-600 text-white shadow-md shadow-indigo-200',
      tagCls: 'bg-indigo-100 text-indigo-800',
    },
    {
      icon: '💬',
      title: 'Shared Multi-Agent Inbox',
      desc: 'One official WhatsApp number for your entire sales & support team — send photos, PDFs, voice notes, and track blue ticks.',
      tag: 'Team Inbox',
      cardCls: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-emerald-200/80',
      iconCls: 'bg-emerald-600 text-white shadow-md shadow-emerald-200',
      tagCls: 'bg-emerald-100 text-emerald-800',
    },
    {
      icon: '📋',
      title: '1-Click Template Library',
      desc: 'Pick from 50+ ready-made, Meta-compliant templates or build custom Carousel templates with buttons and variables in seconds.',
      tag: 'Meta Approved',
      cardCls: 'bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/70 border-amber-200/80',
      iconCls: 'bg-amber-500 text-white shadow-md shadow-amber-200',
      tagCls: 'bg-amber-100 text-amber-800',
    },
    {
      icon: '👥',
      title: 'Smart Contacts & Segments',
      desc: 'Import customers from Excel/CSV, add Custom Fields, and filter buyers into Smart Segments for targeted campaigns.',
      tag: 'Excel / CSV',
      cardCls: 'bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70 border-sky-200/80',
      iconCls: 'bg-sky-600 text-white shadow-md shadow-sky-200',
      tagCls: 'bg-sky-100 text-sky-800',
    },
    {
      icon: '🔌',
      title: 'Developer API, Shopify & Webhooks',
      desc: 'Connect Shopify, WooCommerce, Google Sheets, Pabbly & Zapier to trigger instant order, COD & lead alerts automatically.',
      tag: 'V1 REST API',
      cardCls: 'bg-gradient-to-br from-slate-900 via-[#1E3A5F] to-slate-900 border-[#1E3A5F] text-white',
      iconCls: 'bg-white/15 text-white border border-white/20',
      tagCls: 'bg-white/15 text-orange-300',
      isDark: true,
    },
  ]

  const faqs = [
    {
      q: 'What is Growthwapi?',
      a: 'Growthwapi is an Official Meta Tech Provider & WhatsApp Business Cloud API platform that lets businesses automate messaging, manage contacts, run bulk broadcasts, and deploy AI chatbots — all from one clean dashboard.'
    },
    {
      q: 'Do I need a separate WhatsApp Business API setup?',
      a: 'No complicated setup needed! Inside Growthwapi, just click "Connect Now" to link your number in 2 minutes via Meta\'s official Embedded Signup popup.'
    },
    {
      q: 'Is there a free trial?',
      a: 'Yes! Every new account gets a 7-day free trial with 50 utility and 30 marketing messages. No credit card required to start.'
    },
    {
      q: 'What happens after my monthly plan or quota?',
      a: 'Meta gives 1,000 free service conversations every month. Overages and Meta conversation charges are billed transparently from your prepaid wallet balance (starting ₹0.25/utility msg).'
    },
    {
      q: 'Can I use the AI chatbot on any plan?',
      a: 'The AI WhatsApp Agent is included on Growth (500 AI replies/mo) and Pro (2,000 AI replies/mo) plans. Starter users can upgrade anytime with 1 click.'
    },
    {
      q: 'Is my business number safe from getting banned?',
      a: 'Yes. Unlike unofficial QR-code tools, Growthwapi runs 100% on Meta\'s Official WhatsApp Cloud API with opt-in compliance and delivery monitoring.'
    },
  ]

  const selectedIndustry = INDUSTRY_USE_CASES.find((i) => i.id === activeIndustry) || INDUSTRY_USE_CASES[0]

  return (
    <>
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes ripple { 0% { transform: scale(0); opacity: 1; } 100% { transform: scale(30); opacity: 0; } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        .animate-marquee { animation: marquee 28s linear infinite; }
        .animate-ripple { animation: ripple 0.6s ease-out forwards; }
        .shimmer-badge { background: linear-gradient(90deg, #F97316 0%, #FB923C 50%, #F97316 100%); background-size: 200% auto; animation: shimmer 2.5s linear infinite; }
        html { scroll-behavior: smooth; }
      `}</style>

      <WatchDemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />

      <div className="min-h-screen font-sans text-gray-900 overflow-x-hidden bg-white">

        {/* ── NAVBAR ── */}
        <PublicNavbar activeRefCode={activeRefCode} />

        {/* ── HERO SECTION ── */}
        <section className="pt-14 pb-16 sm:pt-20 sm:pb-24 relative overflow-hidden" style={{ background: 'radial-gradient(circle at 80% 20%, #FFF7ED 0%, #FFFFFF 55%, #F8FAFC 100%)' }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              {activeRefCode && (
                <div className="bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-2xl px-4 py-3 flex items-start gap-3 shadow-lg">
                  <span className="text-2xl">🎁</span>
                  <div>
                    <p className="text-sm font-black leading-snug">You were referred by a Growthwapi Partner!</p>
                    <p className="text-xs font-medium text-emerald-100 mt-0.5 leading-snug">
                      You unlock: <strong>bonus free messages</strong> on your 1st plan + <strong>1-on-1 WhatsApp setup assistance</strong>.
                    </p>
                    <Link to={`/signup?ref=${activeRefCode}`} className="inline-block mt-1.5 text-[11px] font-black bg-white text-emerald-700 px-3 py-1 rounded-full hover:bg-emerald-50 transition-colors">
                      Sign Up &amp; Claim Your Perks →
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold px-3.5 py-1.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Official Meta Tech Provider
                </span>
                <Link to="/partner" className="inline-flex items-center gap-1.5 bg-orange-50 border border-orange-200 text-[#F97316] text-xs font-bold px-3.5 py-1.5 rounded-full hover:bg-orange-100 transition-all">
                  <span>💰</span>
                  <span>Earn up to ₹2,325/referral →</span>
                </Link>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#1E3A5F] leading-[1.12] tracking-tight">
                Turn WhatsApp Into Your #1{' '}
                <WordCycle />
              </h1>

              <p className="text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed">
                Broadcast offers to thousands, reply 24/7 with an AI agent trained on your business, and manage every customer chat in one shared team inbox — powered by Official Meta Cloud API.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <RippleButton
                  to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
                  className="bg-[#F97316] text-white px-7 py-3.5 rounded-xl font-bold text-base shadow-xl shadow-orange-200/70 hover:bg-orange-600 transition-all"
                >
                  Start 7-Day Free Trial →
                </RippleButton>
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="border-2 border-[#1E3A5F] text-[#1E3A5F] px-7 py-3.5 rounded-xl font-bold text-base hover:bg-[#1E3A5F] hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <span>▶</span>
                  <span>Watch Interactive Demo</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-gray-500 font-medium pt-1">
                <span className="flex items-center gap-1.5"><span className="text-emerald-600 font-black">✓</span> 7-day free trial</span>
                <span className="flex items-center gap-1.5"><span className="text-emerald-600 font-black">✓</span> No credit card required</span>
                <span className="flex items-center gap-1.5"><span className="text-emerald-600 font-black">✓</span> 2-min Meta setup</span>
              </div>
            </div>

            {/* Right Interactive Showcase */}
            <div className="lg:col-span-6">
              <HeroShowcase />
            </div>
          </div>
        </section>

        {/* ── STATS BAR ── */}
        <section ref={statsRef} className="py-14 sm:py-16 bg-[#1E3A5F]">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
            <StatCard target={500} suffix="+" label="Businesses Onboarded" delay={0} inView={statsInView} />
            <StatCard target={10} suffix="M+" label="Messages Delivered" delay={120} inView={statsInView} />
            <StatCard target={99.9} suffix="%" label="API Uptime SLA" delay={240} inView={statsInView} />
            <StatCard target={24} suffix="/7" label="AI Auto-Reply Support" delay={360} inView={statsInView} />
          </div>
        </section>

        {/* ── CORE FEATURES GRID ── */}
        <section id="features" className="py-20 sm:py-24 bg-gradient-to-b from-[#EEF4FF] via-[#F5F8FF] to-[#FFF7ED]/70" ref={featRef}>
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-black uppercase tracking-widest text-[#F97316] bg-orange-50 px-3.5 py-1.5 rounded-full border border-orange-200 inline-block mb-3">
                Everything In One Dashboard
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">
                Built to Scale Your WhatsApp Revenue
              </h2>
              <p className="text-gray-500 text-base sm:text-lg">
                From bulk campaigns to AI customer support — every tool your business needs without complex setup.
              </p>
            </div>

            {/* Mobile Auto-Sliding Carousel (2s infinite) */}
            <div
              className="md:hidden space-y-4"
              onTouchStart={() => setMobileFeatPaused(true)}
              onTouchEnd={() => setMobileFeatPaused(false)}
            >
              <div className="overflow-hidden rounded-3xl">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${mobileFeatIdx * 100}%)` }}
                >
                  {features.map((f) => (
                    <div key={f.title} className="w-full shrink-0 px-1">
                      <div className={`border rounded-3xl p-6 shadow-sm ${f.cardCls}`}>
                        <div className="flex items-center justify-between mb-4">
                          <span className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${f.iconCls}`}>
                            {f.icon}
                          </span>
                          <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full ${f.tagCls}`}>
                            {f.tag}
                          </span>
                        </div>
                        <h3 className={`text-lg font-extrabold mb-2 ${f.isDark ? 'text-white' : 'text-[#1E3A5F]'}`}>{f.title}</h3>
                        <p className={`text-sm leading-relaxed ${f.isDark ? 'text-blue-100/90' : 'text-gray-600'}`}>{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5">
                {features.map((f, idx) => (
                  <button
                    key={f.title}
                    type="button"
                    onClick={() => setMobileFeatIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      mobileFeatIdx === idx ? 'w-6 bg-[#F97316]' : 'w-2 bg-gray-300'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Desktop Grid */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  className={`border rounded-3xl p-7 shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${f.cardCls} ${
                    featInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  }`}
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${f.iconCls}`}>
                      {f.icon}
                    </span>
                    <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full ${f.tagCls}`}>
                      {f.tag}
                    </span>
                  </div>
                  <h3 className={`text-lg font-extrabold mb-2 ${f.isDark ? 'text-white' : 'text-[#1E3A5F]'}`}>{f.title}</h3>
                  <p className={`text-sm leading-relaxed ${f.isDark ? 'text-blue-100/90' : 'text-gray-600'}`}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── INDUSTRY USE CASES ── */}
        <section id="industries" className="py-20 sm:py-24 bg-gradient-to-b from-[#FFF7ED] via-[#FFFBF5] to-[#EFF6FF] border-y border-orange-100/80">
          <div className="max-w-6xl mx-auto px-5 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-black uppercase tracking-widest text-[#F97316] bg-white px-3.5 py-1.5 rounded-full border border-orange-200 inline-block mb-3">
                Industry Solutions
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">
                Tailored for Every Growing Business
              </h2>
              <p className="text-gray-500 text-base">
                See how different industries use Growthwapi to automate customer communication.
              </p>
            </div>

            {/* Industry Tabs (2-col grid on mobile, inline flex on desktop) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2.5 mb-10">
              {INDUSTRY_USE_CASES.map((ind) => (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => setActiveIndustry(ind.id)}
                  className={`px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                    activeIndustry === ind.id
                      ? 'bg-[#1E3A5F] text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-[#F97316]'
                  }`}
                >
                  <span className="shrink-0">{ind.icon}</span>
                  <span className="truncate">{ind.label}</span>
                </button>
              ))}
            </div>

            {/* Selected Industry Card */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-lg p-5 sm:p-10 grid md:grid-cols-12 gap-7 sm:gap-8 items-center">
              <div className="md:col-span-7 space-y-5 min-w-0">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#F97316] bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                  {selectedIndustry.icon} {selectedIndustry.label}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-[#1E3A5F] leading-snug">
                  {selectedIndustry.headline}
                </h3>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                  {selectedIndustry.desc}
                </p>
                <ul className="space-y-2.5">
                  {selectedIndustry.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black shrink-0">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
                    className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-all"
                  >
                    Try Free for {selectedIndustry.label} →
                  </Link>
                  <Link
                    to="/templates-library"
                    className="inline-flex items-center gap-1.5 border border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white font-bold text-sm px-5 py-3 rounded-xl transition-all"
                  >
                    Explore 50+ Templates →
                  </Link>
                </div>
              </div>

              {/* Real Industry Photo + WhatsApp Message Preview */}
              <div className="md:col-span-5 space-y-3 min-w-0">
                <div className="relative h-44 sm:h-48 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                  <img
                    src={selectedIndustry.image}
                    alt={selectedIndustry.label}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-3.5">
                    <span className="text-xs font-extrabold text-white bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25">
                      {selectedIndustry.icon} {selectedIndustry.label} Automation
                    </span>
                  </div>
                </div>
                <div className="bg-[#ECE5DD] rounded-2xl p-4 border border-gray-200 shadow-inner">
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>WhatsApp Preview</span>
                    <span className="text-emerald-700 bg-white/80 px-2 py-0.5 rounded-full">Official Template</span>
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-none p-3.5 shadow-md space-y-2 text-xs sm:text-sm">
                    <p className="font-extrabold text-[#1E3A5F]">{selectedIndustry.previewHeader}</p>
                    <p className="text-gray-700 leading-relaxed text-xs">{selectedIndustry.previewBody}</p>
                    <div className="pt-2 border-t border-gray-100 text-center">
                      <span className="inline-block w-full py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-bold text-[#1E3A5F]">
                        {selectedIndustry.previewBtn}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="py-20 sm:py-24 bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#EEF4FF]" ref={howRef}>
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-black uppercase tracking-widest text-[#F97316] bg-orange-50 px-3.5 py-1.5 rounded-full border border-orange-200 inline-block mb-3">
                Fast Onboarding
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">Go Live in 3 Simple Steps</h2>
              <p className="text-gray-500 text-base sm:text-lg">No developers required. Connect and start messaging today.</p>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 md:pb-0 md:grid md:grid-cols-3 md:gap-6 no-scrollbar">
              {[
                {
                  n: '01',
                  badgeCls: 'bg-[#2563EB] shadow-blue-200',
                  borderCls: 'border-blue-100 bg-gradient-to-b from-blue-50/60 to-white',
                  title: 'Connect via Meta Signup',
                  desc: 'Sign up free and link your WhatsApp Business number in 2 minutes using Meta\'s official Embedded Signup.'
                },
                {
                  n: '02',
                  badgeCls: 'bg-[#F97316] shadow-orange-200',
                  borderCls: 'border-orange-100 bg-gradient-to-b from-orange-50/60 to-white',
                  title: 'Pick Templates & AI Bot',
                  desc: 'Choose ready-made templates in 1 click, upload your contacts via Excel/CSV, and train your AI assistant.'
                },
                {
                  n: '03',
                  badgeCls: 'bg-[#F59E0B] shadow-amber-200',
                  borderCls: 'border-amber-100 bg-gradient-to-b from-amber-50/60 to-white',
                  title: 'Broadcast & Track ROI',
                  desc: 'Launch high-converting campaigns, reply from your shared team inbox, and track read rates in real time.'
                },
              ].map((step, i) => (
                <div
                  key={step.n}
                  className={`min-w-[80%] sm:min-w-[65%] md:min-w-0 snap-start border rounded-2xl p-7 text-center transition-all duration-500 ${step.borderCls} ${
                    howInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  }`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <div className={`w-14 h-14 rounded-2xl text-white font-black text-lg flex items-center justify-center mx-auto mb-5 shadow-lg ${step.badgeCls}`}>
                    {step.n}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1E3A5F] mb-2">{step.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
            <p className="md:hidden text-center text-[11px] font-bold text-[#F97316] mt-2">
              ← Swipe sideways to see all 3 steps →
            </p>
          </div>
        </section>

        {/* ── PRICING ── */}
        <section id="pricing" className="py-20 sm:py-24 bg-gradient-to-b from-[#EEF4FF] via-[#F8FAFC] to-[#FFF7ED]/70 border-t border-blue-100" ref={pricRef}>
          <div className="max-w-6xl mx-auto px-5 sm:px-6">
            <div className="text-center mb-10 sm:mb-14">
              <span className="text-xs font-black uppercase tracking-widest text-[#F97316] bg-white px-3.5 py-1.5 rounded-full border border-orange-200 inline-block mb-3">
                Transparent Pricing
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">Simple Plans Built for Growth</h2>
              <p className="text-gray-500 text-base sm:text-lg">Start with a 7-day free trial. Upgrade whenever you are ready.</p>
            </div>

            <div className="flex overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-4 pt-6 pb-4 md:py-4 md:grid md:grid-cols-3 md:gap-7 md:items-center">
              {/* Starter */}
              <div className={`min-w-[84%] sm:min-w-[68%] md:min-w-0 snap-start bg-white rounded-3xl p-7 sm:p-8 border border-blue-200/80 shadow-sm hover:shadow-xl transition-all duration-300 ${pricInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] border border-blue-100 flex items-center justify-center mb-3">
                  <Zap size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Starter</h3>
                <p className="text-xs text-gray-500 mb-4">For solo founders &amp; small shops</p>
                <div className="text-4xl font-black text-gray-900 mb-6">₹999<span className="text-base font-normal text-gray-400">/mo</span></div>
                <ul className="space-y-3 mb-7 text-sm text-gray-600">
                  {['Official Meta WhatsApp API', 'Shared Team Inbox', '1 Team Member Seat', 'Template Approval Manager', 'Unlimited Contacts CRM', 'Direct Wallet Messaging'].map(f => (
                    <li key={f} className="flex items-center gap-2.5"><span className="text-emerald-600 font-black">✓</span> {f}</li>
                  ))}
                </ul>
                {activeRefCode && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-700 font-semibold">
                    🎁 Partner Perk: <span className="font-black">+200 Bonus Messages</span> on 1st purchase
                  </div>
                )}
                <RippleButton
                  to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
                  className="block text-center w-full border-2 border-[#1E3A5F] text-[#1E3A5F] py-3 rounded-xl font-bold hover:bg-[#1E3A5F] hover:text-white transition-all"
                >
                  Start Free Trial
                </RippleButton>
              </div>

              {/* Growth */}
              <div className={`min-w-[84%] sm:min-w-[68%] md:min-w-0 snap-start relative rounded-3xl p-7 sm:p-8 border-2 border-[#F97316] shadow-2xl shadow-orange-100 md:scale-105 bg-white transition-all duration-300 ${pricInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <span className="shimmer-badge text-white text-[11px] font-black px-4 py-1 rounded-full tracking-wider uppercase shadow-lg whitespace-nowrap inline-block">
                    Most Popular
                  </span>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#F97316] border border-orange-200 flex items-center justify-center mb-3">
                  <Rocket size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Growth</h3>
                <p className="text-xs text-gray-500 mb-4">For growing D2C brands &amp; teams</p>
                <div className="text-4xl font-black text-gray-900 mb-6">₹2,999<span className="text-base font-normal text-gray-400">/mo</span></div>
                <ul className="space-y-3 mb-7 text-sm text-gray-600">
                  {['Official Meta WhatsApp API', 'Shared Multi-Agent Team Inbox', '5 Team Member Seats', '24/7 AI Smart Bot (500 replies/mo)', 'Bulk Broadcasts Engine', 'Advanced Analytics & Reports'].map(f => (
                    <li key={f} className="flex items-center gap-2.5"><span className="text-[#F97316] font-black">✓</span> {f}</li>
                  ))}
                </ul>
                {activeRefCode && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-700 font-semibold">
                    🎁 Partner Perk: <span className="font-black">+300 Bonus Messages</span> on 1st purchase
                  </div>
                )}
                <RippleButton
                  to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
                  className="block text-center w-full bg-[#F97316] text-white py-3.5 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
                >
                  Get Started Now →
                </RippleButton>
              </div>

              {/* Pro */}
              <div className={`min-w-[84%] sm:min-w-[68%] md:min-w-0 snap-start bg-white rounded-3xl p-7 sm:p-8 border border-amber-200/90 shadow-sm hover:shadow-xl transition-all duration-300 ${pricInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-[#F59E0B] border border-amber-200 flex items-center justify-center mb-3">
                  <Crown size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Pro</h3>
                <p className="text-xs text-gray-500 mb-4">For high-volume &amp; API automation</p>
                <div className="text-4xl font-black text-gray-900 mb-6">₹7,999<span className="text-base font-normal text-gray-400">/mo</span></div>
                <ul className="space-y-3 mb-7 text-sm text-gray-600">
                  {['Official Meta WhatsApp API', 'Everything in Growth Plan', 'Unlimited Team Member Seats', '24/7 AI Smart Bot (2,000 replies/mo)', 'Developer REST API & Webhooks', 'Priority 1-on-1 Dedicated Support'].map(f => (
                    <li key={f} className="flex items-center gap-2.5"><span className="text-emerald-600 font-black">✓</span> {f}</li>
                  ))}
                </ul>
                {activeRefCode && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-700 font-semibold">
                    🎁 Partner Perk: <span className="font-black">+500 Bonus Messages</span> on 1st purchase
                  </div>
                )}
                <RippleButton
                  to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
                  className="block text-center w-full border-2 border-[#1E3A5F] text-[#1E3A5F] py-3 rounded-xl font-bold hover:bg-[#1E3A5F] hover:text-white transition-all"
                >
                  Start Free Trial
                </RippleButton>
              </div>
            </div>
            <p className="md:hidden text-center text-[11px] font-bold text-[#F97316] mt-1">
              ← Swipe to compare Starter, Growth &amp; Pro →
            </p>

            <div className="text-center mt-8 text-gray-500 text-sm space-y-1">
              <p>✓ All plans include a 7-day free trial. No credit card required to start.</p>
              {activeRefCode && (
                <p className="text-emerald-600 font-semibold">🎁 Referred by a partner? Bonus perks applied automatically on first purchase!</p>
              )}
              <p className="text-xs text-gray-400">💬 Official Meta conversation charges apply separately via transparent prepaid wallet recharge (at Meta actuals).</p>
            </div>
          </div>
        </section>

        {/* ── MARQUEE ── */}
        <section className="py-16 bg-gradient-to-b from-[#F8FAFC] via-orange-50/30 to-[#F8FAFC] overflow-hidden border-t border-orange-100/80">
          <div className="max-w-7xl mx-auto px-6 mb-8 text-center">
            <span className="text-[#F97316] font-bold text-xs uppercase tracking-widest bg-orange-50 px-3.5 py-1.5 rounded-full border border-orange-200 inline-block mb-3">
              ✦ Verified Clients &amp; Partners
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E3A5F]">
              Trusted by businesses <span className="text-[#2563EB]">across India</span>
            </h2>
            <p className="text-gray-500 text-sm mt-2">Click any brand logo to visit their official website</p>
          </div>
          <Marquee />
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="py-20 bg-gradient-to-b from-blue-50/40 via-white to-orange-50/30 border-t border-blue-100/70">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <span className="text-xs font-black uppercase tracking-widest text-[#2563EB] bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200 inline-block mb-3">
                Client Stories
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">
                What our <span className="text-[#F97316]">clients say</span>
              </h2>
              <p className="text-gray-500 text-base sm:text-lg">Real results from real Indian businesses.</p>
            </div>
            <TestimonialSlider />
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="py-20 bg-gradient-to-b from-[#EFF6FF] via-[#FFFFFF] to-[#FFF7ED]/50">
          <div className="max-w-3xl mx-auto px-5 sm:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A5F] mb-3">Frequently Asked Questions</h2>
              <p className="text-gray-500 text-base sm:text-lg">Everything you need to know about Growthwapi.</p>
            </div>
            <div className="space-y-3.5">
              {faqs.map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} isOpen={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
              ))}
            </div>
          </div>
        </section>

        {/* ── FOOTER CTA BAND ── */}
        <section style={{ background: 'linear-gradient(135deg, #1E3A5F 0%, #0f2544 100%)' }} className="py-20">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Ready to automate your WhatsApp?
            </h2>
            <p className="text-gray-300 text-base sm:text-lg mb-8">
              Join 500+ businesses growing with Official WhatsApp Cloud API. Start free — no credit card required.
            </p>
            <RippleButton
              to={activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'}
              className="inline-flex bg-[#F97316] text-white px-9 py-4 rounded-xl font-black text-base sm:text-lg shadow-2xl shadow-orange-900/30 hover:bg-orange-500 transition-all"
            >
              Start Your 7-Day Free Trial →
            </RippleButton>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer id="contact" style={{ background: '#12233F' }} className="border-t border-white/5 pt-16 pb-8 text-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
              <div>
                <div className="flex items-center mb-4">
                  <img src="/logo-white.jpg" alt="Growthwapi" className="h-10 md:h-12 object-contain mix-blend-screen" />
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6">
                  Turn WhatsApp into your most powerful growth tool. Official Meta WhatsApp Business API platform for Indian businesses.
                </p>
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Connect On Social</span>
                  <div className="flex items-center gap-3">
                    <a
                      href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20have%20an%20inquiry%20regarding%20WhatsApp%20API."
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Chat on WhatsApp"
                      className="flex items-center gap-2 bg-[#25D366]/20 hover:bg-[#25D366] text-[#25D366] hover:text-white border border-[#25D366]/40 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href="https://www.instagram.com/growthwapi.in?cplk=MWV0MGIxbjhvcDhhbQ=="
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Follow on Instagram"
                      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                      <span>Instagram</span>
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Platform</h4>
                <ul className="space-y-2.5 text-gray-300 text-sm">
                  <li><Link to="/partner" className="text-[#F97316] font-bold hover:underline transition-colors flex items-center gap-1.5"><span>💰</span> Affiliate &amp; Partner Program</Link></li>
                  <li><Link to="/services" className="hover:text-[#F97316] transition-colors">Services &amp; Capabilities</Link></li>
                  <li><Link to="/industries" className="hover:text-[#F97316] transition-colors">Industry Solutions</Link></li>
                  <li><Link to="/templates-library" className="hover:text-[#F97316] transition-colors">Templates Library (50+)</Link></li>
                  <li><Link to="/pricing" className="hover:text-[#F97316] transition-colors">Pricing Plans</Link></li>
                  <li><Link to="/faq" className="hover:text-[#F97316] transition-colors">Frequently Asked Questions</Link></li>
                  <li><Link to="/features-tour" className="hover:text-[#F97316] transition-colors">Feature Tour</Link></li>
                  <li><Link to="/setup-guide" className="hover:text-[#F97316] transition-colors">WhatsApp Setup Guide</Link></li>
                  <li><Link to="/whatsapp-widget" className="hover:text-[#F97316] transition-colors">Free Chat Widget &amp; QR</Link></li>
                  <li><Link to="/contact" className="hover:text-[#F97316] transition-colors">Contact Us</Link></li>
                  <li><Link to="/login" className="hover:text-[#F97316] transition-colors">Client Login</Link></li>
                  <li><Link to="/signup" className="hover:text-[#F97316] transition-colors">Start 7-Day Free Trial</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Contact &amp; Support</h4>
                <div className="space-y-3.5 text-sm">
                  <div className="flex items-start gap-3">
                    <span className="p-2 bg-white/10 text-[#F97316] rounded-xl shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                      </svg>
                    </span>
                    <div>
                      <span className="text-xs text-gray-400 block font-medium">Phone Support</span>
                      <a href="tel:+918757309209" className="text-white hover:text-[#F97316] font-bold transition-colors">
                        +91 87573 09209
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="p-2 bg-emerald-500/20 text-[#25D366] rounded-xl shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </span>
                    <div>
                      <span className="text-xs text-gray-400 block font-medium">WhatsApp (Instant Chat)</span>
                      <a
                        href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20want%20to%20know%20more%20about%20WhatsApp%20API%20services."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#25D366] hover:underline font-bold transition-colors"
                      >
                        +91 87573 09209
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="p-2 bg-white/10 text-blue-400 rounded-xl shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                      </svg>
                    </span>
                    <div>
                      <span className="text-xs text-gray-400 block font-medium">Official Email</span>
                      <a href="mailto:growthwapi@gmail.com" className="text-white hover:text-[#F97316] font-bold transition-colors">
                        growthwapi@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Legal &amp; Security</h4>
                <ul className="space-y-2.5 text-gray-300 text-sm mb-5">
                  <li><Link to="/privacy-policy" className="hover:text-[#F97316] transition-colors">Privacy Policy</Link></li>
                  <li><Link to="/terms-of-service" className="hover:text-[#F97316] transition-colors">Terms of Service</Link></li>
                  <li><Link to="/data-deletion" className="hover:text-[#F97316] transition-colors">User Data Deletion</Link></li>
                </ul>
                <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10 text-xs text-gray-300 space-y-1.5">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Official Meta Cloud API
                  </span>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    End-to-end encrypted messaging with 99.9% uptime SLA.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-gray-400 text-xs">
              <p>© {new Date().getFullYear()} Growthwapi. All rights reserved. Built with ❤️ for Indian businesses.</p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-gray-400">
                <span>WhatsApp: <a href="https://wa.me/918757309209" target="_blank" rel="noopener noreferrer" className="text-emerald-400 font-bold hover:underline">+91 87573 09209</a></span>
                <span>•</span>
                <span>Email: <a href="mailto:growthwapi@gmail.com" className="text-white font-bold hover:underline">growthwapi@gmail.com</a></span>
              </div>
            </div>
          </div>
        </footer>

        {/* ── FLOATING WHATSAPP CHAT BUTTON ── */}
        <a
          href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20want%20to%20know%20more%20about%20WhatsApp%20API%20automation!"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3.5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-white/20"
          title="Chat with Growthwapi Support on WhatsApp"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white shrink-0">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          <span className="font-bold text-sm tracking-wide hidden sm:inline">Chat on WhatsApp</span>
        </a>
      </div>
    </>
  )
}
