import { Link } from 'react-router-dom'
import { Zap, CreditCard, ShieldCheck, CheckCircle2, ArrowRight, Info, ExternalLink } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function PublicSetupGuide() {
  const { user } = useAuth()
  const ctaPath = user ? '/dashboard' : '/signup'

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
            <Link to="/features-tour" className="hover:text-[#F97316] transition-colors">Feature Tour</Link>
            <Link to="/templates-library" className="hover:text-[#F97316] transition-colors">Templates Library</Link>
            <Link to="/setup-guide" className="text-[#F97316] font-extrabold">Setup Guide</Link>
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
      <section className="bg-gradient-to-r from-emerald-600 via-teal-700 to-[#1E3A5F] text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 rounded-full text-xs font-bold border border-white/20">
            <Zap size={14} className="text-amber-300" /> Official Meta Embedded Signup • 2-Minute Setup
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Connect Your WhatsApp Business Number in 3 Simple Steps
          </h1>
          <p className="text-sm sm:text-lg text-emerald-100 max-w-3xl leading-relaxed">
            No developer apps, no coding, and no manual webhook headaches. Growthwapi is an Official Meta Tech Provider — connect your number directly via Meta&apos;s secure popup.
          </p>
        </div>
      </section>

      {/* Steps */}
      <main className="max-w-5xl mx-auto px-5 sm:px-6 py-12 space-y-8">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Sign Up & Click "Connect Now"',
              desc: 'Create your free 7-day Growthwapi account and click "Connect Now" on the Dashboard. An official Meta WhatsApp popup opens securely.',
              color: 'bg-emerald-600',
            },
            {
              step: '02',
              title: 'Log In & Select Business',
              desc: 'Log in with Facebook, select your Business Portfolio (or create one inside the popup in 30 seconds), and enter your business display name.',
              color: 'bg-[#1E3A5F]',
            },
            {
              step: '03',
              title: 'Verify Number via OTP',
              desc: 'Enter your WhatsApp Business phone number and verify the 6-digit OTP via SMS or Call. Your number goes live immediately!',
              color: 'bg-[#F97316]',
            },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs space-y-3">
              <div className={`w-10 h-10 rounded-xl ${item.color} text-white font-black text-sm flex items-center justify-center`}>
                {item.step}
              </div>
              <h2 className="font-extrabold text-[#1E3A5F] text-lg">{item.title}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Phone Number Rule */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
            <Info size={18} className="text-amber-600" />
            <span>Important Rule About Your WhatsApp Phone Number</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
            A phone number connected to the Official WhatsApp Cloud API cannot run simultaneously on the regular WhatsApp / WhatsApp Business mobile app.
          </p>
          <div className="grid sm:grid-cols-2 gap-3 text-xs text-amber-950">
            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200">
              <strong>Option A (Recommended):</strong> Use a dedicated SIM / virtual number for API broadcasts and team inbox.
            </div>
            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200">
              <strong>Option B (Existing Number):</strong> Open WhatsApp App → Settings → Account → <em>Delete My Account</em> to free the number for Cloud API.
            </div>
          </div>
        </div>

        {/* Billing & Verification */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2 text-[#1E3A5F] font-extrabold">
              <CreditCard size={18} className="text-[#F97316]" />
              <h3>Meta Billing Card (1,000 Free Chats/mo)</h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Meta gives 1,000 free service conversations monthly. To send outbound marketing/utility templates, add a Debit/Credit card (with International Transactions ON) inside Meta Billing Hub.
            </p>
            <a
              href="https://business.facebook.com/billing_hub/payment_settings"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F] hover:text-[#F97316]"
            >
              Open Meta Billing Hub <ExternalLink size={13} />
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2 text-[#1E3A5F] font-extrabold">
              <ShieldCheck size={18} className="text-emerald-600" />
              <h3>Business Verification &amp; Blue/Green Tick</h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Start messaging immediately with 250 conversations/day. Verify your business with GST / MSME / Incorporation docs in Meta Business Settings to scale to 10,000+ or Unlimited messages/day.
            </p>
            <ul className="space-y-1 text-xs text-gray-700">
              <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-600" /> GST or Udyam MSME Certificate</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-600" /> Active Business Website &amp; Utility/Bank Proof</li>
            </ul>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="bg-[#1E3A5F] text-white rounded-3xl p-8 text-center space-y-4">
          <h2 className="text-2xl font-black">Ready to Connect Your Number?</h2>
          <p className="text-sm text-blue-100 max-w-xl mx-auto">
            Start your 7-day free trial and connect your WhatsApp Business API account in under 2 minutes.
          </p>
          <Link
            to={ctaPath}
            className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition-all text-sm"
          >
            <span>{user ? 'Go to Dashboard' : 'Start 7-Day Free Trial'}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </div>
  )
}
