import { Link } from 'react-router-dom'
import { Sparkles, Lock, ArrowRight, ShieldCheck } from 'lucide-react'

export default function ComingSoonPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col justify-between relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png.png" alt="Growthwapi" className="h-8 object-contain brightness-0 invert" />
          <span className="text-xl font-black tracking-tight text-white">Growthwapi</span>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-bold text-white transition-all backdrop-blur-sm"
        >
          <Lock size={15} />
          Admin / Member Login
        </Link>
      </header>

      {/* Center Coming Soon Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-3xl mx-auto py-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles size={14} />
          Official Meta WhatsApp Business API Platform
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight mb-5">
          Something Big is{' '}
          <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
            Coming Soon
          </span>
        </h1>

        <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed mb-8">
          We are finalizing our platform upgrades to bring you Official WhatsApp Automation, 24/7 AI Smart Bot, Bulk Broadcasts, and Multi-Agent Inbox. Launching very soon!
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-all"
          >
            Login to Dashboard
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="mt-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={15} className="text-emerald-400" />
          <span>Meta Tech Provider • Secure & Official Cloud API</span>
        </div>
      </main>

      {/* Footer with legal links (required for Meta verification) */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} Growthwapi. All rights reserved.</p>
        <div className="flex items-center gap-5">
          <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link>
          <Link to="/data-deletion" className="hover:text-white transition-colors">Data Deletion</Link>
        </div>
      </footer>
    </div>
  )
}
