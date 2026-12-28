import { Link } from 'react-router-dom'
import {
  MessageSquare,
  Bot,
  Users,
  FileText,
  Send,
  BarChart2,
  UserPlus,
  Code,
  Award,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const FEATURES_LIST = [
  {
    title: 'Shared Multi-Agent Team Inbox',
    badge: 'Live Chat',
    icon: MessageSquare,
    color: 'bg-emerald-600',
    desc: 'Collaborate across your entire sales and support team on a single official WhatsApp number without QR-code disconnections.',
    points: [
      'Send & receive text, photos, PDFs, audio, and video',
      'Live Sent, Delivered & Read (Blue Tick) status tracking',
      'Save & rename customer names right inside chat',
    ],
  },
  {
    title: '24/7 AI Smart Agent (OpenAI)',
    badge: 'AI Automation',
    icon: Bot,
    color: 'bg-indigo-600',
    desc: 'Train an intelligent AI assistant on your website URL or custom FAQs to answer customer inquiries automatically day and night.',
    points: [
      'Auto-crawls your website pages or custom knowledge text',
      'Answers pricing, product & support questions in seconds',
      'Smart Human Handoff flag when a live agent is needed',
    ],
  },
  {
    title: 'Personalized Bulk Broadcasts',
    badge: 'High Conversion',
    icon: Send,
    color: 'bg-[#F97316]',
    desc: 'Launch Meta-approved template campaigns to thousands of opted-in contacts with per-recipient name personalization.',
    points: [
      'Auto-personalize {{1}} with each contact\'s saved name',
      'Target all contacts or filter by custom tags (VIP, Leads)',
      'Real-time sent, failed & campaign history tracking',
    ],
  },
  {
    title: '50+ Ready-Made Template Library',
    badge: '1-Click Submit',
    icon: FileText,
    color: 'bg-amber-600',
    desc: 'Skip the guesswork — pick from industry-ready Meta templates or build custom templates with buttons and live preview.',
    points: [
      'Templates for E-commerce, Education, Healthcare, Real Estate & more',
      'Submit directly to your WABA in 1 click',
      'Real-time approval status sync via Meta webhooks',
    ],
  },
  {
    title: 'Contacts CRM & Excel/CSV Import',
    badge: 'Audience Book',
    icon: Users,
    color: 'bg-blue-600',
    desc: 'Import thousands of customer numbers from Excel/CSV or bulk paste, organize with tags, and auto-capture incoming WhatsApp names.',
    points: [
      'Smart Excel/CSV column detection + bulk paste',
      'Auto-formats 10-digit Indian numbers with 91 prefix',
      'Auto-saves sender profile name from incoming chats',
    ],
  },
  {
    title: 'Multi-Agent Team Access',
    badge: 'Team Roles',
    icon: UserPlus,
    color: 'bg-purple-600',
    desc: 'Invite support and sales agents with dedicated logins while keeping billing, wallet, and API keys secure.',
    points: [
      'Up to 5 seats on Growth Plan, Unlimited on Pro Plan',
      'Agents access Inbox & Contacts safely',
      'Zero WhatsApp App device limits',
    ],
  },
  {
    title: 'Real-Time Analytics & Quotas',
    badge: 'Insights',
    icon: BarChart2,
    color: 'bg-teal-600',
    desc: 'Monitor outbound volume, delivery rates, read rates, and reply rates across utility and marketing categories.',
    points: [
      'Outbound delivery & blue-tick read rate metrics',
      'Utility vs Marketing message breakdown',
      'Transparent monthly quota & wallet tracking',
    ],
  },
  {
    title: 'Developer REST API & Webhooks',
    badge: 'V1 API',
    icon: Code,
    color: 'bg-slate-800',
    desc: 'Connect your Shopify store, CRM, or custom backend using API keys and outgoing webhooks with ready cURL/Node/Python snippets.',
    points: [
      'Trigger order confirmations, OTPs & payment alerts',
      'Outgoing webhooks for inbound messages & events',
      'Copy-paste SDK snippets in 5 languages',
    ],
  },
  {
    title: 'Partner & Affiliate Program',
    badge: 'Earn Recurring',
    icon: Award,
    color: 'bg-amber-500',
    desc: 'Refer businesses to Growthwapi and earn up to ₹2,325 recurring commission per client with direct UPI/Bank payouts.',
    points: [
      '100% free partner registration with live link tracking',
      'Up to 5 months recurring payouts per referred client',
      'Withdraw directly to UPI or Bank from ₹400',
    ],
  },
]

export default function PublicFeaturesTour() {
  const { user } = useAuth()
  const ctaPath = user ? '/dashboard' : '/signup'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png.png" alt="Growthwapi" className="h-9 md:h-10 object-contain" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#1E3A5F]">
            <Link to="/" className="hover:text-[#F97316] transition-colors">Home</Link>
            <Link to="/features-tour" className="text-[#F97316] font-extrabold">Feature Tour</Link>
            <Link to="/templates-library" className="hover:text-[#F97316] transition-colors">Templates Library</Link>
            <Link to="/setup-guide" className="hover:text-[#F97316] transition-colors">Setup Guide</Link>
            <Link to="/partner" className="hover:text-[#F97316] transition-colors">Partner Program</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            {!user && (
              <Link to="/login" className="hidden sm:inline-block border border-gray-300 text-[#1E3A5F] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-gray-50">
                Login
              </Link>
            )}
            <Link to={ctaPath} className="bg-[#F97316] hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm">
              {user ? 'Open Dashboard →' : 'Start Free Trial →'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 via-[#1E3A5F] to-blue-950 text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-white/10 rounded-full text-xs font-bold text-orange-300 border border-white/15">
            <Sparkles size={14} /> Complete Platform Feature Tour
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Everything You Need on Official WhatsApp Business API
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-2xl mx-auto">
            Explore every tool built into Growthwapi — designed to help Indian businesses broadcast, automate, and convert faster.
          </p>
        </div>
      </section>

      {/* Grid */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-12 space-y-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES_LIST.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-2xl ${f.color} text-white flex items-center justify-center shadow-xs`}>
                      <Icon size={22} />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                      {f.badge}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#1E3A5F]">{f.title}</h2>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{f.desc}</p>
                </div>

                <ul className="space-y-1.5 pt-3 border-t border-gray-100">
                  {f.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-gray-700">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <div className="bg-[#1E3A5F] text-white rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black">Experience All Features Free for 7 Days</h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            No credit card required. Connect your WhatsApp number in 2 minutes and launch your first campaign today.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={ctaPath}
              className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg text-sm"
            >
              <span>{user ? 'Open Dashboard' : 'Start 7-Day Free Trial'}</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/templates-library"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3 rounded-xl border border-white/20 text-sm"
            >
              <span>Browse 50+ Templates</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
