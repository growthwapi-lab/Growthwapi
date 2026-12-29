import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X, Sparkles, BookOpen, MessageCircle, Layers, HelpCircle, Briefcase } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function PublicNavbar({ activeRefCode = '' }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(true)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setDropdownOpen(false)
    setMobileOpen(false)
  }, [pathname])

  const signupHref = activeRefCode ? `/signup?ref=${activeRefCode}` : '/signup'
  const ctaPath = user ? '/dashboard' : signupHref

  const platformItems = [
    {
      label: 'All Services',
      desc: 'Broadcasts, AI Agent, Inbox CRM & APIs',
      to: '/services',
      icon: Briefcase,
    },
    {
      label: 'Industry Solutions',
      desc: 'E-commerce, Coaching, Clinics & more',
      to: '/industries',
      icon: Layers,
    },
    {
      label: 'Feature Tour',
      desc: 'Explore Inbox, AI Agent & Broadcasts',
      to: '/features-tour',
      icon: Sparkles,
    },
    {
      label: 'WhatsApp Setup Guide',
      desc: 'Connect your number in 2 minutes',
      to: '/setup-guide',
      icon: BookOpen,
    },
    {
      label: 'Free Chat Widget & QR',
      desc: 'Create wa.me link & website button',
      to: '/whatsapp-widget',
      icon: MessageCircle,
    },
    {
      label: 'FAQs & Help Center',
      desc: 'Answers & live WhatsApp support',
      to: '/faq',
      icon: HelpCircle,
    },
  ]

  const isPlatformActive = ['/services', '/industries', '/features-tour', '/setup-guide', '/whatsapp-widget', '/faq'].includes(pathname)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-[0_2px_16px_rgba(15,23,42,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src="/logo.png.png" alt="Growthwapi" className="h-9 md:h-10 object-contain" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#1E3A5F]">
          <Link
            to="/"
            className={`transition-colors ${pathname === '/' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            Home
          </Link>

          {/* Dropdown Menu: Platform & Tools */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className={`flex items-center gap-1 py-1 transition-colors ${
                isPlatformActive || dropdownOpen ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'
              }`}
            >
              <span>Solutions &amp; Tools</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-2.5 w-80 bg-white rounded-2xl border border-gray-200 shadow-2xl p-2 z-50">
                {platformItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                        pathname === item.to ? 'bg-orange-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-orange-50 text-[#F97316] shrink-0 mt-0.5">
                        <Icon size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-[#1E3A5F]">{item.label}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">{item.desc}</div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          <Link
            to="/services"
            className={`transition-colors ${pathname === '/services' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            Services
          </Link>

          <Link
            to="/industries"
            className={`transition-colors ${pathname === '/industries' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            Industries
          </Link>

          <Link
            to="/templates-library"
            className={`transition-colors ${pathname === '/templates-library' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            Templates
          </Link>

          <Link
            to="/pricing"
            className={`transition-colors ${pathname === '/pricing' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            Pricing
          </Link>

          <Link
            to="/faq"
            className={`transition-colors ${pathname === '/faq' ? 'text-[#F97316] font-extrabold' : 'hover:text-[#F97316]'}`}
          >
            FAQ
          </Link>

          <Link to="/#contact" className="hover:text-[#F97316] transition-colors">
            Contact
          </Link>

          <Link
            to="/partner"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-xs font-extrabold ${
              pathname === '/partner'
                ? 'bg-[#F97316] text-white border-[#F97316]'
                : 'bg-orange-50 text-[#F97316] border-orange-200 hover:bg-orange-100'
            }`}
          >
            <span>💰</span>
            <span>Partner Program</span>
          </Link>
        </nav>

        {/* Desktop Auth CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {!user && (
            <Link
              to="/login"
              className="border border-gray-300 text-[#1E3A5F] px-4 py-2 rounded-xl text-sm font-bold hover:border-[#1E3A5F] hover:bg-slate-50 transition-all"
            >
              Login
            </Link>
          )}
          <Link
            to={ctaPath}
            className="bg-[#F97316] hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all"
          >
            {user ? 'Open Dashboard →' : 'Start Free Trial →'}
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 text-[#1E3A5F] rounded-xl hover:bg-gray-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-2 shadow-xl max-h-[82vh] overflow-y-auto">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            Home
          </Link>

          <Link
            to="/templates-library"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/templates-library' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            Templates Library (50+)
          </Link>

          {/* Mobile Collapsible Dropdown */}
          <div className="border-y border-gray-100 py-2">
            <button
              type="button"
              onClick={() => setMobileDropdownOpen((o) => !o)}
              className="w-full flex items-center justify-between py-1.5 text-sm font-bold text-[#1E3A5F]"
            >
              <span>Solutions &amp; Tools</span>
              <ChevronDown
                size={16}
                className={`transition-transform ${mobileDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileDropdownOpen && (
              <div className="pl-3 mt-1 space-y-1.5 border-l-2 border-orange-200">
                {platformItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-1.5 text-xs font-semibold ${
                      pathname === item.to ? 'text-[#F97316] font-bold' : 'text-gray-600'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/services"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/services' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            Services
          </Link>

          <Link
            to="/industries"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/industries' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            Industry Solutions
          </Link>

          <Link
            to="/pricing"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/pricing' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            Pricing
          </Link>

          <Link
            to="/faq"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-sm font-bold ${pathname === '/faq' ? 'text-[#F97316]' : 'text-[#1E3A5F]'}`}
          >
            FAQ
          </Link>

          <Link
            to="/#contact"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-bold text-[#1E3A5F]"
          >
            Contact
          </Link>

          <Link
            to="/partner"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 py-2 text-[#F97316] font-extrabold text-sm"
          >
            <span>💰</span>
            <span>Partner Program (Earn Now)</span>
          </Link>

          <div className="pt-3 flex gap-2 border-t border-gray-100">
            {!user && (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center border border-[#1E3A5F] text-[#1E3A5F] py-2.5 rounded-xl font-bold text-sm"
              >
                Login
              </Link>
            )}
            <Link
              to={ctaPath}
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center bg-[#F97316] text-white py-2.5 rounded-xl font-bold text-sm"
            >
              {user ? 'Open Dashboard →' : 'Start Free Trial'}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
