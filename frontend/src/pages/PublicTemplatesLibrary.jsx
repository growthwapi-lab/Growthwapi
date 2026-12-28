import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Sparkles, ArrowRight, CheckCircle2, Eye, X, Copy, Check } from 'lucide-react'
import { TEMPLATE_INDUSTRIES, PUBLIC_TEMPLATE_LIBRARY } from '../data/templateLibraryData'
import { useAuth } from '../contexts/AuthContext'

export default function PublicTemplatesLibrary() {
  const { user } = useAuth()
  const [selectedIndustry, setSelectedIndustry] = useState('ALL')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [previewTemplate, setPreviewTemplate] = useState(null)
  const [copiedName, setCopiedName] = useState('')

  const industryCounts = useMemo(() => {
    const counts = { ALL: PUBLIC_TEMPLATE_LIBRARY.length }
    PUBLIC_TEMPLATE_LIBRARY.forEach((t) => {
      counts[t.business_type] = (counts[t.business_type] || 0) + 1
    })
    return counts
  }, [])

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return PUBLIC_TEMPLATE_LIBRARY.filter((tpl) => {
      const matchIndustry = selectedIndustry === 'ALL' || tpl.business_type === selectedIndustry
      const matchCategory = selectedCategory === 'ALL' || tpl.category === selectedCategory
      const matchSearch =
        !q ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.body_text.toLowerCase().includes(q) ||
        tpl.business_type.toLowerCase().includes(q) ||
        tpl.name.toLowerCase().includes(q)
      return matchIndustry && matchCategory && matchSearch
    })
  }, [selectedIndustry, selectedCategory, searchQuery])

  const handleCopyBody = (tpl) => {
    navigator.clipboard.writeText(tpl.body_text)
    setCopiedName(tpl.name)
    setTimeout(() => setCopiedName(''), 2000)
  }

  const useTargetPath = user ? '/dashboard/templates' : '/signup'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      {/* ── PUBLIC NAVBAR ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png.png" alt="Growthwapi" className="h-9 md:h-10 object-contain" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#1E3A5F]">
            <Link to="/" className="hover:text-[#F97316] transition-colors">Home</Link>
            <Link to="/templates-library" className="text-[#F97316] font-extrabold">Templates Library</Link>
            <Link to="/partner" className="hover:text-[#F97316] transition-colors">Partner Program</Link>
            <a href="/#pricing" className="hover:text-[#F97316] transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to="/dashboard/templates"
                className="bg-[#F97316] hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                Open Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-block border border-gray-300 text-[#1E3A5F] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-gray-50 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#F97316] hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all"
                >
                  Start Free Trial →
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="bg-gradient-to-b from-white to-[#F8FAFC] border-b border-gray-200 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-[#F97316] text-xs font-extrabold">
            <Sparkles size={14} />
            <span>{PUBLIC_TEMPLATE_LIBRARY.length}+ Ready-Made WhatsApp Business API Templates</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#1E3A5F] leading-tight tracking-tight">
            WhatsApp Template Message Library
          </h1>

          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Browse Meta-friendly templates across 10 industries. Preview how they look on WhatsApp and submit them to your own WABA in 1 click inside Growthwapi.
          </p>

          {/* Search & Category Filter */}
          <div className="max-w-2xl mx-auto pt-2 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates (e.g. order, fee, appointment, offer)..."
                className="w-full pl-11 pr-4 py-3 bg-white border border-gray-300 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#F97316] shadow-xs"
              />
            </div>
            <div className="inline-flex bg-white border border-gray-200 rounded-2xl p-1 shadow-xs shrink-0">
              {['ALL', 'UTILITY', 'MARKETING'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-10 grid lg:grid-cols-12 gap-8">
        {/* Left Sidebar: Industries */}
        <aside className="lg:col-span-3 space-y-3">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs lg:sticky lg:top-24">
            <h2 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-3 px-2">
              Industries ({TEMPLATE_INDUSTRIES.length - 1})
            </h2>
            <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {TEMPLATE_INDUSTRIES.map((ind) => {
                const isActive = selectedIndustry === ind.id
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setSelectedIndustry(ind.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#F97316] text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{ind.icon}</span>
                      <span>{ind.label}</span>
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {industryCounts[ind.id] || 0}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Right Grid: Templates */}
        <section className="lg:col-span-9 space-y-5">
          <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
            <span>
              Showing <strong className="text-[#1E3A5F]">{filteredTemplates.length}</strong> templates
              {selectedIndustry !== 'ALL' && <> in <strong>{selectedIndustry}</strong></>}
            </span>
            {(selectedIndustry !== 'ALL' || selectedCategory !== 'ALL' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedIndustry('ALL')
                  setSelectedCategory('ALL')
                  setSearchQuery('')
                }}
                className="text-[#F97316] font-bold hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center text-gray-500">
              <p className="font-bold text-base text-[#1E3A5F]">No templates matched your search</p>
              <p className="text-xs mt-1">Try clearing filters or searching another keyword.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredTemplates.map((tpl) => (
                <div
                  key={tpl.name}
                  className="bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-lg transition-all p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-extrabold text-[#1E3A5F] text-sm sm:text-base">{tpl.title}</h3>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                        tpl.category === 'MARKETING'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {tpl.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-full">
                        {tpl.business_type}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400 truncate">{tpl.name}</span>
                    </div>

                    {/* WhatsApp Bubble Preview */}
                    <div className="bg-[#ECE5DD] rounded-xl p-3 mb-4">
                      <div className="bg-white rounded-xl rounded-tl-none p-3 text-xs text-gray-800 shadow-2xs space-y-1.5">
                        {tpl.header_content && (
                          <p className="font-extrabold text-[#1E3A5F]">{tpl.header_content}</p>
                        )}
                        <p className="whitespace-pre-wrap leading-relaxed line-clamp-4">{tpl.body_text}</p>
                        {tpl.footer_text && (
                          <p className="text-[10px] text-gray-400 italic">{tpl.footer_text}</p>
                        )}
                        {Array.isArray(tpl.buttons) && tpl.buttons.length > 0 && (
                          <div className="pt-1.5 border-t border-gray-100 space-y-1">
                            {tpl.buttons.map((b, idx) => (
                              <div key={idx} className="text-center py-1 bg-slate-50 border border-gray-200 rounded-lg text-[10px] font-bold text-[#1E3A5F]">
                                {b.text}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="px-3 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Eye size={13} /> Explore
                    </button>
                    <Link
                      to={useTargetPath}
                      className="flex-1 bg-[#F97316] hover:bg-orange-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Use Template</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* ── BOTTOM CTA ── */}
      <section className="bg-[#1E3A5F] text-white py-14 mt-10">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black">
            Ready to Launch These Templates on Your WhatsApp Number?
          </h2>
          <p className="text-sm sm:text-base text-blue-100">
            Start your 7-day free trial on Growthwapi and submit any template to Meta in 1 click.
          </p>
          <div className="pt-2">
            <Link
              to={useTargetPath}
              className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-orange-600 text-white font-black px-7 py-3.5 rounded-xl shadow-lg transition-all"
            >
              <span>{user ? 'Open Ready-to-Use Library' : 'Start 7-Day Free Trial'}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── EXPLORE / PREVIEW MODAL ── */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setPreviewTemplate(null)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-[#1E3A5F] text-lg">{previewTemplate.title}</h3>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {previewTemplate.category}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {previewTemplate.business_type} &bull; <code className="font-mono">{previewTemplate.name}</code>
                </p>
              </div>
              <button type="button" onClick={() => setPreviewTemplate(null)} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="bg-[#ECE5DD] rounded-2xl p-4">
              <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-md space-y-2 text-sm">
                {previewTemplate.header_content && (
                  <p className="font-extrabold text-[#1E3A5F]">{previewTemplate.header_content}</p>
                )}
                <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">{previewTemplate.body_text}</p>
                {previewTemplate.footer_text && (
                  <p className="text-xs text-gray-400 italic">{previewTemplate.footer_text}</p>
                )}
                {Array.isArray(previewTemplate.buttons) && previewTemplate.buttons.length > 0 && (
                  <div className="pt-2 border-t border-gray-100 space-y-1.5">
                    {previewTemplate.buttons.map((b, i) => (
                      <div key={i} className="text-center py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-bold text-[#1E3A5F]">
                        {b.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyBody(previewTemplate)}
                className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1.5"
              >
                {copiedName === previewTemplate.name ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copiedName === previewTemplate.name ? 'Copied Text' : 'Copy Body'}</span>
              </button>
              <Link
                to={useTargetPath}
                className="flex-1 bg-[#F97316] hover:bg-orange-600 text-white py-2.5 px-4 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 size={14} />
                <span>{user ? 'Submit in Dashboard' : 'Use This Template Free →'}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
