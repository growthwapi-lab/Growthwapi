import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import PublicNavbar from '../components/PublicNavbar'

const INDUSTRIES = [
  {
    id: 'ecommerce',
    label: 'E-commerce & D2C',
    icon: '🛍️',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=700&q=80',
    headline: 'Recover Abandoned Carts & Boost Repeat Orders by 3X',
    desc: 'Automate Shopify & WooCommerce order confirmations, COD verifications, shipping updates, and festive sale broadcasts.',
    bullets: ['Order & Shipping Alerts (Utility ₹0.25/msg)', 'COD Confirmation & Abandoned Cart Recovery', 'Multi-Card Carousel Product Showcases'],
    previewHeader: 'Order Dispatched!',
    previewBody: 'Hi Ananya, your order #ORD-8821 has been shipped via BlueDart. Expected delivery: Tomorrow by 6 PM.',
    previewBtn: 'Track Order',
  },
  {
    id: 'education',
    label: 'Coaching & EdTech',
    icon: '🎓',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
    headline: 'Convert 2X More Admissions & Automate Fee Reminders',
    desc: 'Follow up with student inquiries instantly via Drip Sequences, share demo class links, and answer parent FAQs 24/7.',
    bullets: ['Instant Lead Follow-up Drip Sequences', 'Fee Due & Batch Schedule Reminders', 'Multi-Agent Counselor Team Inbox'],
    previewHeader: 'Demo Class Reminder',
    previewBody: 'Hello Aarav, your FREE LIVE Demo Class for Full-Stack Batch starts today at 7:00 PM. Tap below to join!',
    previewBtn: 'Join Class Now',
  },
  {
    id: 'healthcare',
    label: 'Clinics & Healthcare',
    icon: '🏥',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
    headline: 'Reduce Patient No-Shows with Automated Reminders',
    desc: 'Confirm doctor appointments, share lab reports as PDFs inside Inbox, and answer clinic timings with an AI Receptionist.',
    bullets: ['Appointment Confirmation & Reschedule', 'PDF Lab Reports & Prescriptions in Inbox', '24/7 AI Receptionist for Timings & Fees'],
    previewHeader: 'Appointment Confirmed',
    previewBody: 'Dear Priya, your dental checkup with Dr. Mehta is confirmed for Tomorrow at 11:30 AM. Reply below to confirm.',
    previewBtn: 'Confirm Visit',
  },
  {
    id: 'realestate',
    label: 'Real Estate & Builders',
    icon: '🏢',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=700&q=80',
    headline: 'Qualify Property Buyers & Book Site Visits Faster',
    desc: 'Auto-send project brochures (PDF), floor plans, and qualify high-intent buyers using your AI WhatsApp Agent & Keyword Bot.',
    bullets: ['Instant Brochure PDF & Price Sheet Send', 'Site Visit Scheduling & Follow-ups', 'Custom Fields for Budget & Location Segments'],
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
    desc: 'Re-engage past customers with monthly grooming reminders, birthday discounts, and instant booking confirmations.',
    bullets: ['VIP & Regular Customer Tagging', 'Slow-Day Flash Discount Broadcasts', 'Instant UPI Payment Links in Chat'],
    previewHeader: 'Weekend Glow Offer',
    previewBody: 'Hi Neha! Enjoy 25% OFF on Hair Spa & Facial this Wednesday & Thursday at Studio Glow. Limited slots!',
    previewBtn: 'Book Slot',
  },
  {
    id: 'finance',
    label: 'Finance & Insurance',
    icon: '🏦',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=700&q=80',
    headline: 'Automate EMI Alerts, KYC & Policy Renewals',
    desc: 'Send high-trust utility reminders for policy renewals, loan status updates, and secure document collection.',
    bullets: ['Policy Renewal & EMI Due Reminders', 'Secure Document Collection in Inbox', 'Click-to-WhatsApp Ads Lead Attribution'],
    previewHeader: 'Policy Renewal Reminder',
    previewBody: 'Dear Rohit, your motor insurance policy #POL-9921 is due for renewal in 5 days. Renew in 2 mins via the link below.',
    previewBtn: 'Renew Now',
  },
  {
    id: 'travel',
    label: 'Travel & Hospitality',
    icon: '✈️',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
    headline: 'Share Itineraries, Tickets & Booking Confirmations',
    desc: 'Deliver instant hotel check-in details, flight/bus tickets as PDFs, and curated holiday package broadcasts.',
    bullets: ['Booking & Check-in Confirmations', 'PDF Ticket & Itinerary Sharing', 'Festive Holiday Package Campaigns'],
    previewHeader: 'Booking Confirmed!',
    previewBody: 'Hi Kabir, your stay at Palm Resort Goa (12–15 Jan) is confirmed. Tap below for check-in instructions.',
    previewBtn: 'View Itinerary',
  },
  {
    id: 'automobile',
    label: 'Automobile & Service',
    icon: '🚗',
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80',
    headline: 'Automate Test Drives & Periodic Service Alerts',
    desc: 'Remind vehicle owners when their next service is due, confirm test drive slots, and share service invoices on WhatsApp.',
    bullets: ['Service Due & Warranty Reminders', 'Test Drive Booking Confirmations', 'Service Invoice PDF Delivery'],
    previewHeader: 'Service Due Alert',
    previewBody: 'Hi Arjun, your vehicle service is due this week. Book a free pickup slot at our authorized service center!',
    previewBtn: 'Book Service',
  },
]

export default function PublicIndustries() {
  const { user } = useAuth()
  const [activeId, setActiveId] = useState(INDUSTRIES[0].id)
  const selected = INDUSTRIES.find((i) => i.id === activeId) || INDUSTRIES[0]

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans overflow-x-hidden">
      <PublicNavbar />

      {/* Hero */}
      <section className="bg-gradient-to-r from-[#1E3A5F] to-slate-900 text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-orange-300 text-xs font-extrabold">
            <Sparkles size={14} /> Built for Every Indian Business Vertical
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Industry-Specific{' '}
            <span className="text-[#F97316] underline decoration-amber-400/50 decoration-4 underline-offset-4">
              WhatsApp Solutions
            </span>
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-2xl mx-auto">
            See how top businesses across 8+ industries automate sales, bookings, and customer support with Growthwapi.
          </p>
        </div>
      </section>

      {/* Interactive Industry Explorer */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-4xl mx-auto">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => setActiveId(ind.id)}
              className={`px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border transition-all text-center ${
                activeId === ind.id
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-md'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#F97316]'
              }`}
            >
              <span className="shrink-0">{ind.icon}</span>
              <span className="truncate">{ind.label}</span>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg p-6 sm:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-[#F97316] border border-orange-200 text-xs font-extrabold">
              <span>{selected.icon}</span>
              <span>{selected.label}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E3A5F] leading-tight">
              {selected.headline}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{selected.desc}</p>
            <ul className="space-y-2.5">
              {selected.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to={user ? '/dashboard' : '/signup'}
                className="px-6 py-3 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold rounded-xl text-sm shadow-md inline-flex items-center gap-2"
              >
                <span>{user ? 'Open Dashboard' : 'Start Free Trial'}</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/templates-library"
                className="px-5 py-3 border border-gray-300 text-[#1E3A5F] hover:bg-gray-50 font-bold rounded-xl text-sm"
              >
                View {selected.label} Templates
              </Link>
            </div>
          </div>

          {/* Real Industry Photo + WhatsApp Preview Mock */}
          <div className="space-y-3 min-w-0">
            <div className="relative h-44 sm:h-48 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
              <img
                src={selected.image}
                alt={selected.label}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-3.5">
                <span className="text-xs font-extrabold text-white bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25">
                  {selected.icon} {selected.label}
                </span>
              </div>
            </div>
            <div className="bg-[#ECE5DD] rounded-3xl p-4 sm:p-5 border border-gray-200 shadow-inner">
              <div className="bg-[#075E54] text-white px-4 py-2.5 rounded-t-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                  {selected.icon}
                </div>
                <div>
                  <div className="text-xs font-bold">Your Business Official</div>
                  <div className="text-[10px] text-emerald-200">Official WhatsApp Business Account</div>
                </div>
              </div>
              <div className="bg-[#efeae2] p-4 rounded-b-2xl space-y-3">
                <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-xs max-w-sm space-y-2">
                  <div className="text-xs font-black text-[#1E3A5F]">{selected.previewHeader}</div>
                  <p className="text-xs text-gray-700 leading-relaxed">{selected.previewBody}</p>
                  <div className="pt-2 border-t border-gray-100 text-center">
                    <span className="text-xs font-bold text-[#00A884]">{selected.previewBtn} ↗</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
