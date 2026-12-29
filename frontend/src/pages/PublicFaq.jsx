import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Search, HelpCircle, MessageCircle } from 'lucide-react'
import PublicNavbar from '../components/PublicNavbar'

const FAQ_CATEGORIES = [
  {
    category: 'Getting Started & Meta Setup',
    items: [
      {
        q: 'What is Growthwapi?',
        a: 'Growthwapi is an Official Meta Tech Provider & WhatsApp Business Cloud API platform that lets businesses automate messaging, manage contacts, run bulk broadcasts, and deploy AI chatbots from one clean dashboard.',
      },
      {
        q: 'Do I need a separate WhatsApp Business API setup or coding?',
        a: 'No complicated setup needed! Inside Growthwapi, just click "Connect Now" to link your number in 2 minutes via Meta’s official Embedded Signup popup.',
      },
      {
        q: 'Is my business number safe from getting banned?',
        a: 'Yes. Unlike unofficial QR-code tools, Growthwapi runs 100% on Meta’s Official WhatsApp Cloud API with automatic STOP / opt-out compliance and quality monitoring.',
      },
      {
        q: 'Can I get the Official WhatsApp Blue / Green Tick?',
        a: 'Yes! Inside Developer Hub → CTWA & Green Tick, Growthwapi gives you a step-by-step readiness tracker for Business Verification, 2FA, Display Name, and PR notability.',
      },
    ],
  },
  {
    category: 'Pricing, Free Trial & Wallet',
    items: [
      {
        q: 'Is there a free trial?',
        a: 'Yes! Every new account gets a 7-day free trial with 50 utility and 30 marketing messages. No credit card required to start.',
      },
      {
        q: 'What happens after my monthly plan or quota?',
        a: 'Meta gives 1,000 free service conversations every month. Overages and Meta conversation charges are billed transparently from your prepaid wallet balance (starting ₹0.25/utility msg).',
      },
      {
        q: 'Can I earn recurring commission by referring clients?',
        a: 'Yes! Join our 100% free Partner Program (/partner) and earn up to ₹2,325 per referred client with direct UPI/Bank payouts from ₹400.',
      },
    ],
  },
  {
    category: 'Broadcasts, Templates & Automation',
    items: [
      {
        q: 'Can I personalize bulk broadcasts with each customer’s name?',
        a: 'Yes! In Broadcast, map {{1}} to "Contact’s Saved Name" and every recipient receives their own name automatically (with a safe fallback like "Customer").',
      },
      {
        q: 'Can I schedule broadcasts or send to 10,000+ contacts?',
        a: 'Yes. Use "Schedule for Later" to pick any future date & time, and campaigns with 25+ recipients automatically run in our background queue worker with zero HTTP timeout.',
      },
      {
        q: 'Can I use the AI chatbot or Keyword Bot on Starter plan?',
        a: 'The No-Code Keyword & Menu Bot and Drip Sequences are available across plans, while the OpenAI Smart AI Agent is included in Growth (500 replies/mo) and Pro (2,000 replies/mo).',
      },
    ],
  },
]

export default function PublicFaq() {
  const [search, setSearch] = useState('')
  const [openKey, setOpenKey] = useState('0-0')

  const q = search.trim().toLowerCase()
  const filteredGroups = FAQ_CATEGORIES.map((grp) => ({
    ...grp,
    items: grp.items.filter(
      (item) => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    ),
  })).filter((grp) => grp.items.length > 0)

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      <PublicNavbar />

      <section className="bg-white border-b border-gray-200 py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1E3A5F] text-xs font-extrabold">
            <HelpCircle size={14} /> Help Center &amp; FAQs
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1E3A5F]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Find quick answers about Meta WhatsApp Cloud API, billing, templates, and automation.
          </p>
          <div className="relative max-w-xl mx-auto pt-2">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 mt-1 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a question (e.g. trial, wallet, ban, AI bot)..."
              className="w-full pl-11 pr-4 py-3 bg-[#F8FAFC] border border-gray-300 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#F97316]"
            />
          </div>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-5 sm:px-6 py-12 space-y-10">
        {filteredGroups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
            No matching questions found. Chat with us on WhatsApp below!
          </div>
        ) : (
          filteredGroups.map((grp, gIdx) => (
            <div key={grp.category} className="space-y-3">
              <h2 className="text-lg font-black text-[#1E3A5F]">{grp.category}</h2>
              <div className="space-y-3">
                {grp.items.map((item, iIdx) => {
                  const key = `${gIdx}-${iIdx}`
                  const isOpen = openKey === key
                  return (
                    <div
                      key={item.q}
                      className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? '' : key)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#1E3A5F]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180 text-[#F97316]' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}

        {/* Still have questions */}
        <div className="bg-[#1E3A5F] text-white rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xl font-black">Still have questions?</h3>
            <p className="text-xs sm:text-sm text-blue-100">
              Our support team is ready to help you get live in 2 minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20have%20a%20question."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#25D366] hover:bg-emerald-600 text-white rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2"
            >
              <MessageCircle size={16} />
              <span>WhatsApp Support</span>
            </a>
            <Link
              to="/setup-guide"
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs sm:text-sm font-bold"
            >
              Read Setup Guide
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
