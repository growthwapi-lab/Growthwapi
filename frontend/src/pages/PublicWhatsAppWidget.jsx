import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Check, QrCode, Code, ExternalLink, Sparkles, MessageCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function PublicWhatsAppWidget() {
  const { user } = useAuth()
  const [phone, setPhone] = useState('918757309209')
  const [message, setMessage] = useState('Hi! I want to know more about your products and pricing.')
  const [btnLabel, setBtnLabel] = useState('Chat with us')
  const [brandColor, setBrandColor] = useState('#25D366')
  const [position, setPosition] = useState('right') // 'right' | 'left'
  const [copiedKey, setCopiedKey] = useState('')

  const cleanDigits = useMemo(() => {
    let d = String(phone || '').replace(/\D/g, '')
    if (d.length === 10) d = '91' + d
    return d || '918757309209'
  }, [phone])

  const waLink = useMemo(() => {
    const encoded = encodeURIComponent(message.trim() || 'Hi!')
    return `https://wa.me/${cleanDigits}?text=${encoded}`
  }, [cleanDigits, message])

  const qrUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(waLink)}`
  }, [waLink])

  const embedCode = useMemo(() => {
    const posCss = position === 'left' ? 'left:20px;' : 'right:20px;'
    const safeLabel = btnLabel.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    return `<!-- Growthwapi Free WhatsApp Chat Widget -->
<a href="${waLink}" target="_blank" rel="noopener noreferrer"
   style="position:fixed;bottom:20px;${posCss}z-index:9999;display:inline-flex;align-items:center;gap:8px;background:${brandColor};color:#fff;padding:12px 18px;border-radius:999px;font-family:sans-serif;font-weight:700;font-size:14px;text-decoration:none;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
  <span>💬</span>
  <span>${safeLabel}</span>
</a>`
  }, [waLink, brandColor, position, btnLabel])

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      {/* Public Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png.png" alt="Growthwapi" className="h-9 md:h-10 object-contain" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#1E3A5F]">
            <Link to="/" className="hover:text-[#F97316] transition-colors">Home</Link>
            <Link to="/templates-library" className="hover:text-[#F97316] transition-colors">Templates Library</Link>
            <Link to="/features-tour" className="hover:text-[#F97316] transition-colors">Feature Tour</Link>
            <Link to="/whatsapp-widget" className="text-[#F97316] font-extrabold">Free Chat Widget</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to={user ? '/dashboard' : '/signup'}
              className="bg-[#F97316] hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm"
            >
              {user ? 'Open Dashboard →' : 'Start Free Trial →'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
            <Sparkles size={13} /> 100% Free Forever Tool by Growthwapi
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1E3A5F]">
            Free WhatsApp Chat Widget &amp; Link / QR Generator
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
            Create a floating WhatsApp button for your website, a direct <code>wa.me</code> link, and a scannable QR code in 30 seconds — no coding needed.
          </p>
        </div>
      </section>

      {/* Builder Grid */}
      <main className="max-w-6xl mx-auto px-5 sm:px-6 py-10 grid lg:grid-cols-12 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-2xs space-y-5">
          <h2 className="font-extrabold text-[#1E3A5F] text-lg flex items-center gap-2">
            <MessageCircle size={20} className="text-[#25D366]" /> Customize Your Widget &amp; Link
          </h2>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp Number (with Country Code)</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 918757309209"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-[#25D366]"
            />
            <p className="text-[11px] text-gray-400 mt-1">10-digit Indian numbers automatically get 91 prefix.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Pre-filled Welcome Message</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#25D366]"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Button Text</label>
              <input
                type="text"
                value={btnLabel}
                onChange={(e) => setBtnLabel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Button Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="w-10 h-9 rounded-lg border border-gray-300 cursor-pointer"
                />
                <span className="text-xs font-mono text-gray-600">{brandColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Screen Position</label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold bg-white outline-none"
              >
                <option value="right">Bottom Right</option>
                <option value="left">Bottom Left</option>
              </select>
            </div>
          </div>

          {/* Direct Link Output */}
          <div className="p-4 bg-slate-50 border border-gray-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1E3A5F]">Your Direct wa.me Link</span>
              <div className="flex items-center gap-2">
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1">
                  Test <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={() => copyText(waLink, 'link')}
                  className="px-2.5 py-1 bg-[#1E3A5F] text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                >
                  {copiedKey === 'link' ? <Check size={12} /> : <Copy size={12} />}
                  {copiedKey === 'link' ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
            <p className="font-mono text-[11px] text-gray-600 break-all bg-white p-2.5 rounded-xl border border-gray-200">
              {waLink}
            </p>
          </div>
        </div>

        {/* Right: QR + Embed Code + Live Preview */}
        <div className="lg:col-span-6 space-y-6">
          {/* QR + Live Button Preview */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-2xs grid sm:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center text-center space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <QrCode size={14} /> Scannable QR Code
              </span>
              <img
                src={qrUrl}
                alt="WhatsApp QR Code"
                className="w-40 h-40 rounded-2xl border border-gray-200 p-2 bg-white shadow-xs"
              />
              <a
                href={qrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#F97316] hover:underline"
              >
                Open / Save QR Image ↗
              </a>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Live Widget Preview</span>
              <div className="h-36 bg-slate-100 rounded-2xl border border-dashed border-gray-300 relative p-3 flex items-end">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: brandColor }}
                  className={`inline-flex items-center gap-2 text-white px-4 py-2.5 rounded-full font-bold text-xs shadow-lg ${
                    position === 'left' ? 'mr-auto' : 'ml-auto'
                  }`}
                >
                  <span>💬</span>
                  <span>{btnLabel || 'Chat with us'}</span>
                </a>
              </div>
              <p className="text-[11px] text-gray-500">
                Works on WordPress, Shopify, Wix, React, and any HTML website.
              </p>
            </div>
          </div>

          {/* HTML Snippet */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1E3A5F] uppercase tracking-wider flex items-center gap-1.5">
                <Code size={15} className="text-[#F97316]" /> Copy Website Embed Code
              </span>
              <button
                type="button"
                onClick={() => copyText(embedCode, 'code')}
                className="px-3 py-1.5 bg-[#F97316] hover:bg-orange-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                {copiedKey === 'code' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'code' ? 'Copied Code!' : 'Copy HTML'}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-2xl text-[11px] font-mono overflow-x-auto leading-relaxed">
              <code>{embedCode}</code>
            </pre>
            <p className="text-[11px] text-gray-500">
              Paste this code right before the closing <code>&lt;/body&gt;</code> tag on your website.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
