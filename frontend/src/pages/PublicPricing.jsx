import { Link } from 'react-router-dom'
import { Check, Sparkles, ShieldCheck, ArrowRight, Zap, Rocket, Crown } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import PublicNavbar from '../components/PublicNavbar'

const PLANS = [
  {
    Icon: Zap,
    iconCls: 'bg-blue-50 text-[#1E3A5F] border border-blue-100',
    name: 'Starter',
    price: '₹999',
    desc: 'For solo founders & small shops',
    popular: false,
    features: [
      'Official Meta WhatsApp Cloud API',
      'Shared Team Inbox',
      '1 Team Member Seat',
      '50+ Ready-Made Template Library',
      'No-Code Keyword & Menu Bot',
      'Unlimited Contacts CRM & Segments',
      'Direct Wallet Messaging',
    ],
  },
  {
    Icon: Rocket,
    iconCls: 'bg-orange-50 text-[#F97316] border border-orange-200',
    name: 'Growth',
    price: '₹2,999',
    desc: 'For growing D2C brands & teams',
    popular: true,
    features: [
      'Everything in Starter Plan',
      '5 Team Member Seats + Chat Assignment',
      '24/7 AI Smart Agent (500 replies/mo)',
      'Scheduled & Queued Bulk Broadcasts',
      'Drip Follow-up Sequences',
      'Internal Team Notes & Custom Fields',
      'Advanced Analytics & CSV Reports',
    ],
  },
  {
    Icon: Crown,
    iconCls: 'bg-purple-50 text-purple-600 border border-purple-100',
    name: 'Pro',
    price: '₹7,999',
    desc: 'For high-volume & API automation',
    popular: false,
    features: [
      'Everything in Growth Plan',
      'Unlimited Team Member Seats',
      '24/7 AI Smart Agent (2,000 replies/mo)',
      'Developer V1 REST API & Webhooks',
      'Shopify, WooCommerce & Zapier Triggers',
      'CTWA Ads Tracking & Carousel Templates',
      'Priority 1-on-1 Dedicated Support',
    ],
  },
]

export default function PublicPricing() {
  const { user } = useAuth()
  const ctaPath = user ? '/dashboard/wallet' : '/signup'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      <PublicNavbar />

      <section className="bg-white border-b border-gray-200 py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F97316] text-xs font-extrabold">
            <Sparkles size={14} /> 7-Day Free Trial • No Credit Card Required
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1E3A5F]">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-lg text-gray-600">
            Start free and upgrade as your WhatsApp sales grow. Zero hidden setup fees.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-5 sm:px-6 py-14 space-y-12">
        <div className="grid md:grid-cols-3 gap-7 items-center">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 bg-white transition-all ${
                plan.popular
                  ? 'border-2 border-[#F97316] shadow-2xl shadow-orange-100 md:scale-105'
                  : 'border border-gray-200 shadow-sm hover:shadow-xl'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <span className="bg-[#F97316] text-white text-[11px] font-black px-4 py-1 rounded-full tracking-wider uppercase shadow-md whitespace-nowrap inline-block">
                    Most Popular
                  </span>
                </div>
              )}
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${plan.iconCls}`}>
                <plan.Icon size={22} />
              </div>
              <h2 className="text-xl font-extrabold text-[#1E3A5F]">{plan.name}</h2>
              <p className="text-xs text-gray-500 mt-1 mb-4">{plan.desc}</p>
              <div className="text-4xl font-black text-gray-900 mb-6">
                {plan.price}
                <span className="text-base font-normal text-gray-400">/mo</span>
              </div>
              <ul className="space-y-3 mb-7 text-sm text-gray-600">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check size={16} className={`shrink-0 mt-0.5 ${plan.popular ? 'text-[#F97316]' : 'text-emerald-600'}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={ctaPath}
                className={`block text-center w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
                  plan.popular
                    ? 'bg-[#F97316] hover:bg-orange-600 text-white shadow-lg shadow-orange-200'
                    : 'border-2 border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white'
                }`}
              >
                {user ? 'Manage / Upgrade Plan →' : 'Start 7-Day Free Trial →'}
              </Link>
            </div>
          ))}
        </div>

        {/* Meta Conversation Pricing Note */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <ShieldCheck size={14} /> Official Meta Wallet Rates (Zero Markup surprises)
            </div>
            <h3 className="text-lg font-extrabold text-[#1E3A5F]">
              How do WhatsApp Message Charges work?
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 max-w-2xl leading-relaxed">
              Every WABA gets <strong>1,000 FREE Service Conversations</strong> per month from Meta. Utility messages (order updates, reminders) start at <strong>₹0.25/msg</strong> and Marketing broadcasts are billed transparently from your prepaid wallet balance.
            </p>
          </div>
          <Link
            to="/faq"
            className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#1E3A5F] rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>Read Billing FAQs</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    </div>
  )
}
