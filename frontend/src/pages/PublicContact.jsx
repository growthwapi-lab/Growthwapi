import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MessageCircle, Clock, ShieldCheck, Send, CheckCircle2, Sparkles } from 'lucide-react'
import PublicNavbar from '../components/PublicNavbar'

export default function PublicContact() {
  const [form, setForm] = useState({ name: '', phone: '', business: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const text = `Hi Growthwapi!%0AName: ${encodeURIComponent(form.name)}%0APhone: ${encodeURIComponent(form.phone)}%0ABusiness: ${encodeURIComponent(form.business || 'N/A')}%0AMessage: ${encodeURIComponent(form.message)}`
    setSubmitted(true)
    window.open(`https://wa.me/918757309209?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans overflow-x-hidden">
      <PublicNavbar />

      {/* Hero */}
      <section className="bg-gradient-to-r from-[#1E3A5F] via-slate-900 to-blue-950 text-white py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-orange-300 text-xs font-extrabold">
            <Sparkles size={14} /> Fast Support • Usually Replies in 5 Mins
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Contact{' '}
            <span className="text-[#F97316]">Growthwapi Support</span>
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-2xl mx-auto">
            Need a live demo, Meta WhatsApp API onboarding help, or custom enterprise setup? Reach out anytime!
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid lg:grid-cols-12 gap-8">
        {/* Left: Direct Contact Cards */}
        <div className="lg:col-span-5 space-y-4">
          <a
            href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20need%20help%20with%20WhatsApp%20Business%20API."
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-gradient-to-br from-emerald-50 to-white rounded-2xl border border-emerald-200 p-5 shadow-2xs hover:shadow-lg transition-all"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-[#25D366] text-white rounded-2xl shadow-sm shrink-0">
                <MessageCircle size={22} />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">Fastest Response</span>
                <h2 className="text-base font-black text-[#1E3A5F] mt-0.5">Chat on WhatsApp</h2>
                <p className="text-sm font-bold text-emerald-700 mt-1">+91 87573 09209 →</p>
                <p className="text-xs text-gray-500 mt-1">Instant help for Meta onboarding, templates &amp; pricing.</p>
              </div>
            </div>
          </a>

          <a
            href="tel:+918757309209"
            className="block bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs hover:shadow-lg transition-all"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-orange-50 text-[#F97316] border border-orange-200 rounded-2xl shrink-0">
                <Phone size={22} />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-gray-400">Phone Support</span>
                <h2 className="text-base font-black text-[#1E3A5F] mt-0.5">Call Our Team</h2>
                <p className="text-sm font-bold text-[#1E3A5F] mt-1">+91 87573 09209</p>
                <p className="text-xs text-gray-500 mt-1">Mon – Sat, 10:00 AM – 7:00 PM IST</p>
              </div>
            </div>
          </a>

          <a
            href="mailto:growthwapi@gmail.com"
            className="block bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs hover:shadow-lg transition-all"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-blue-50 text-blue-600 border border-blue-200 rounded-2xl shrink-0">
                <Mail size={22} />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-gray-400">Official Email</span>
                <h2 className="text-base font-black text-[#1E3A5F] mt-0.5">Email Us</h2>
                <p className="text-sm font-bold text-blue-700 mt-1">growthwapi@gmail.com</p>
                <p className="text-xs text-gray-500 mt-1">For billing, partnerships &amp; custom API queries.</p>
              </div>
            </div>
          </a>

          <div className="bg-[#1E3A5F] text-white rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
              <ShieldCheck size={16} /> Official Meta Tech Provider
            </div>
            <p className="text-xs text-blue-100 leading-relaxed">
              Need 1-on-1 screen-share help connecting your WABA or submitting templates? Message us on WhatsApp and our onboarding team will assist you live.
            </p>
          </div>
        </div>

        {/* Right: Quick Inquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-gray-100 pb-4 mb-5">
            <h2 className="text-xl font-black text-[#1E3A5F]">Send Us a Quick Message</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Fill out the details below and connect directly with our WhatsApp support team.
            </p>
          </div>

          {submitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
              <CheckCircle2 size={36} className="text-emerald-600 mx-auto" />
              <h3 className="font-black text-[#1E3A5F] text-lg">Redirected to WhatsApp!</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Your message is pre-filled in WhatsApp. Hit send there and our team will reply right away.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-[#1E3A5F] text-white rounded-xl text-xs font-bold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 919876543210"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Business / Brand Name (Optional)</label>
                <input
                  type="text"
                  value={form.business}
                  onChange={(e) => setForm({ ...form, business: e.target.value })}
                  placeholder="e.g. Sharma Electronics"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#F97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">How can we help you? *</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your business requirement (e.g. bulk broadcasts, AI chatbot, Shopify alerts)..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#F97316]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold rounded-xl text-sm shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <Send size={16} />
                <span>Send via WhatsApp Now →</span>
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <Clock size={14} className="text-[#F97316]" /> Average response time: under 5 minutes
            </span>
            <Link to="/faq" className="text-[#1E3A5F] font-bold hover:text-[#F97316]">
              Browse FAQs →
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
