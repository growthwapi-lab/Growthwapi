import { Link } from 'react-router-dom'
import {
  Send,
  Bot,
  MessageSquare,
  FileText,
  Users,
  ShoppingBag,
  Code,
  Award,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import PublicNavbar from '../components/PublicNavbar'

const SERVICES = [
  {
    icon: Send,
    color: 'bg-[#F97316]',
    badge: 'Campaigns',
    title: 'Bulk WhatsApp Broadcasts & Scheduler',
    desc: 'Send official Meta-approved campaigns to thousands of opted-in contacts with zero ban risk, live delivery analytics, and background queue processing.',
    highlights: [
      'Dynamic {{1}} Contact Name personalization per recipient',
      'Date & Time Scheduled Broadcasts + 1-click Cancel',
      'Smart Retargeting for failed numbers & CSV report export',
      'Background queue worker for 5,000–50,000+ campaigns',
    ],
  },
  {
    icon: Bot,
    color: 'bg-indigo-600',
    badge: 'Automation',
    title: '24/7 AI Agent, Keyword Bot & Drip Sequences',
    desc: 'Combine OpenAI-powered smart replies with instant no-code keyword menu rules and multi-day automated follow-up sequences.',
    highlights: [
      'Train AI Agent on your website URL or custom FAQs',
      'No-Code Keyword & Menu Auto-Reply Bot (runs on all plans)',
      'Multi-day Drip Follow-up Sequences with {{name}} tags',
      'Automatic Human Handoff flag when live support is needed',
    ],
  },
  {
    icon: MessageSquare,
    color: 'bg-emerald-600',
    badge: 'Team CRM',
    title: 'Shared Multi-Agent Inbox & CRM',
    desc: 'Manage all customer conversations from one official WhatsApp number with team assignment, internal notes, and rich media messaging.',
    highlights: [
      'Agent Chat Assignment & Internal Team Notes',
      '24-Hour Session Window Timer & Send Template inside chat',
      'Quick Replies (/welcome, /pricing) & Custom Fields',
      'Send WhatsApp Flows, Product Catalogs & UPI Payment Links',
    ],
  },
  {
    icon: FileText,
    color: 'bg-amber-600',
    badge: 'Templates',
    title: '50+ Template Library & Carousel Builder',
    desc: 'Access industry-ready Meta templates across 10 verticals, or build custom image, video, PDF, and multi-card Carousel templates.',
    highlights: [
      '1-Click submission to your Meta WABA',
      'Carousel / Multi-Card templates (2–10 swipeable cards)',
      'Real-time approval status sync via Meta webhooks',
      'Media headers (Image, Video, Document) in broadcasts',
    ],
  },
  {
    icon: Users,
    color: 'bg-blue-600',
    badge: 'Audience',
    title: 'Contacts CRM & Smart Segments',
    desc: 'Import Excel/CSV lists in seconds, auto-capture WhatsApp profile names, and segment buyers by tags or custom fields.',
    highlights: [
      'Excel / CSV / Bulk Paste contact import',
      'Custom Fields (City, Order Value, Plan) on every contact',
      'Smart Segments filter with 1-click Broadcast launch',
      'Automatic STOP / Unsubscribe opt-out protection',
    ],
  },
  {
    icon: ShoppingBag,
    color: 'bg-purple-600',
    badge: 'Integrations & Growth',
    title: 'E-Commerce Triggers, REST API & CTWA',
    desc: 'Connect Shopify, WooCommerce, Google Sheets, Meta Lead Ads, Pabbly, and Zapier to send automated order and lead alerts.',
    highlights: [
      'Instant incoming webhook URLs for Shopify & WooCommerce',
      'Click-to-WhatsApp Ads (CTWA) lead attribution tracker',
      'Official Blue/Green Tick Verification readiness tracker',
      'V1 REST API + Free WhatsApp Chat Widget & QR tool',
    ],
  },
]

export default function PublicServices() {
  const { user } = useAuth()
  const ctaPath = user ? '/dashboard' : '/signup'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      <PublicNavbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1E3A5F] via-slate-900 to-blue-950 text-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-orange-300 text-xs font-extrabold">
            <Sparkles size={14} /> Complete WhatsApp Business API Suite
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Growthwapi{' '}
            <span className="text-[#F97316]">Services &amp; Capabilities</span>
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-2xl mx-auto">
            Everything your business needs to market, sell, and support customers on Official WhatsApp Cloud API — built for speed and zero ban risk.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to={ctaPath}
              className="px-6 py-3 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold rounded-xl text-sm shadow-lg transition-all inline-flex items-center gap-2"
            >
              <span>{user ? 'Open Dashboard' : 'Start 7-Day Free Trial'}</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/pricing"
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl text-sm transition-all"
            >
              View Pricing Plans
            </Link>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-14">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((srv) => {
            const Icon = srv.icon
            return (
              <div
                key={srv.title}
                className="bg-white rounded-3xl border border-gray-200 shadow-2xs hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="px-6 py-4 bg-gradient-to-r from-orange-50/70 via-slate-50 to-blue-50/50 border-b border-gray-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl ${srv.color} text-white flex items-center justify-center shadow-sm shrink-0`}>
                        <Icon size={20} />
                      </div>
                      <h2 className="text-base sm:text-lg font-black text-[#1E3A5F] leading-snug">{srv.title}</h2>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#1E3A5F] text-white shrink-0">
                      {srv.badge}
                    </span>
                  </div>
                  <div className="p-6 space-y-4">
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{srv.desc}</p>
                    <ul className="space-y-2 pt-3 border-t border-gray-100">
                      {srv.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-gray-700">
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 bg-gradient-to-r from-[#1E3A5F] to-blue-950 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Award size={14} /> Official Meta Tech Provider
            </div>
            <h3 className="text-2xl font-black">Want to see how it fits your business?</h3>
            <p className="text-sm text-blue-100">Explore our 50+ ready templates or chat with our team on WhatsApp.</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/templates-library"
              className="px-5 py-3 bg-white text-[#1E3A5F] font-extrabold rounded-xl text-sm hover:bg-gray-100 transition-colors"
            >
              Browse Templates
            </Link>
            <a
              href="https://wa.me/918757309209?text=Hi%20Growthwapi%2C%20I%20want%20a%20demo%20of%20your%20WhatsApp%20API%20services."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-[#25D366] hover:bg-emerald-600 text-white font-extrabold rounded-xl text-sm transition-colors"
            >
              Chat on WhatsApp →
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
