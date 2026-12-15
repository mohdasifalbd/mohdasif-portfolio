import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Server, BookOpen, Menu, X, Sun, Moon, ArrowUpRight, ArrowUp, ShieldCheck, Mail, Linkedin, Search } from 'lucide-react'
import { siteMeta } from '../data/site'
import { CommandPalette } from './CommandPalette'

import { usePublicContent } from '../hooks/usePublicContent'
import { defaultNavItems } from '../admin/services/defaultContent'

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = usePublicContent()
  const rawNavItems = content.publicWebsite?.navItems || defaultNavItems
  const activeNavItems = rawNavItems
    .filter((item) => item.isEnabled)
    .sort((a, b) => a.displayOrder - b.displayOrder)

  // 7 Primary Canonical Navigation Keys (Task 1: Home, About, Journey, Skills, Achievements, Resume, Contact)
  const PRIMARY_NAV_KEYS = new Set([
    'home',
    'about',
    'journey',
    'skills',
    'achievements',
    'resume',
    'contact',
  ])

  // Visible items filtered to primary canonical items only, removing duplicate aliases
  const visibleNavItems = activeNavItems.filter((item) => PRIMARY_NAV_KEYS.has(item.key))

  const isNavKeyEnabled = (key: string) => {
    const item = rawNavItems.find((n) => n.key === key)
    return item ? item.isEnabled : true
  }

  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('portfolioTheme') || localStorage.getItem('asif_portfolio_theme')
    if (saved === 'dark' || saved === 'light') return saved
    return 'dark'
  })

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const location = useLocation()

  // Track scroll position for reading progress bar and back to top FAB
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / totalScroll) * 100)))
      }
      setShowBackToTop(window.scrollY > 350)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Listen for Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Handle escape key to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  // Sync theme with body class and localStorage
  useEffect(() => {
    localStorage.setItem('asif_portfolio_theme', theme)
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode')
      document.documentElement.classList.remove('dark-mode')
    } else {
      document.documentElement.classList.add('dark-mode')
      document.documentElement.classList.remove('light-mode')
    }
  }, [theme])

  const toggleTheme = () => {
    localStorage.setItem('portfolioTheme',theme==='dark'?'light':'dark')
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const pages = [
    ['/contact','Contact','Get in touch','For IT roles, infrastructure projects or technical enquiries, send a message or choose a direct channel.',Mail,'contact'],
    ['/privacy','Privacy','Privacy policy','What this site collects, how your data is used and how to reach me about your information.',ShieldCheck,'privacy'],
    ['/projects','Runbooks','Technical runbooks','Follow simulated incidents from the first symptom to root cause, recovery and verification.',Server,'projects'],
    ['/blog','Technical notes','Technical notes','Practical guides to Windows, Microsoft 365 and network troubleshooting.',BookOpen,'blog']
  ] as const
  const route=location.pathname.replace(/\/+$/,'')
  const current=pages.find(([path])=>route===path || (path==='/blog' && route.startsWith('/blog/')))
  const [quiet,setQuiet]=useState(()=>localStorage.getItem('maReadingMotion')==='off'||(!localStorage.getItem('maReadingMotion')&&window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  if(current){
    const [,label,title,subtitle,Icon]=current
    const links=pages.filter(([, , , , ,key])=>key==='privacy'||rawNavItems.find(n=>n.key===key)?.isEnabled!==false).map(([path,name])=><NavLink key={path} to={path}>{name}</NavLink>)
    return <div className={'app-root folio '+theme+(quiet?' calm':'')}>
      <style>{folioStyles}</style>
      <a href="#main-content" className="skip-to-content">Skip to main content</a>
      <header className="fbar">
        <a href="/" aria-label="Mohd Asif home"><svg viewBox="0 0 62 36" width="49" height="30" aria-hidden="true"><path d="M3 32L14 5 22 22 34 5 29 32M34 32L49 5 59 32M41 23H54" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/></svg></a>
        <nav aria-label="Portfolio"><a href="/">Home</a>{links}</nav>
        <div className="ftools"><button aria-label="Search portfolio" onClick={()=>setIsCommandPaletteOpen(true)}><Search size={18}/></button><button aria-label="Switch theme" onClick={toggleTheme}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button></div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <div className="fintro"><div><div className="ftrail"><a href="/">Mohd Asif</a> / {label}</div><h1>{title}<span>.</span></h1><p>{subtitle}</p></div>
        <svg className="fart" viewBox="0 0 360 210" aria-hidden="true" fill="none" stroke="currentColor">
          <defs><pattern id="dotsMA" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="currentColor" stroke="none" opacity=".35"/></pattern>
          <linearGradient id="glassMA" x2="1" y2="1"><stop stopColor="currentColor" stopOpacity=".3"/><stop offset="1" stopColor="currentColor" stopOpacity=".04"/></linearGradient></defs>
          <rect width="360" height="210" stroke="none" fill="url(#dotsMA)"/>
          <g opacity=".6"><path d="M8 57h58l55 31m126 30 48 28h56M35 161h34l42-24m138-54 40-23h39"/>{[[8,57],[351,146],[35,161],[328,60]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="var(--paper)"/>)}</g>
          {[2,1,0].map(i=><g key={i} transform={'translate(0 '+i*22+')'} opacity={1-i*.22}>
           <path d="M85 83 180 32 275 83V92L180 144 85 92Z" fill="var(--paper)"/>
           <path d="M85 83 180 32 275 83 180 135Z" fill="url(#glassMA)"/>
           <path d="M180 135v9m62-33 18-10" strokeWidth="2"/>
          </g>)}<Icon x={155} y={58} width={50} height={50} strokeWidth={1.4}/>
        </svg></div>
        {children}
      </main>
      <footer className="ffoot"><a href="/">← Back to portfolio</a>{links}<button aria-pressed={quiet} onClick={()=>{localStorage.setItem('maReadingMotion',quiet?'on':'off');setQuiet(!quiet)}}>{quiet?'Enable motion':'Reduce motion'}</button><span>© Mohd Asif</span></footer>
      <CommandPalette isOpen={isCommandPaletteOpen} onClose={()=>setIsCommandPaletteOpen(false)} theme={theme} toggleTheme={toggleTheme} activeNavKeys={new Set(activeNavItems.map(n=>n.key))}/>
      {showBackToTop&&<button className="fup" aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:quiet?'instant':'smooth'})}><ArrowUp size={19}/></button>}
    </div>
  }
  return (
    <div className={`app-root ${theme === 'light' ? 'light' : 'dark'}`}>
      {/* Scroll Reading Progress Bar */}
      <div
        className="scroll-progress-line"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {/* Skip to Main Content Link for Keyboard Accessibility (WCAG 2.4.1) */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Top Header */}
      <header className="site-header" role="banner">
        <Link to="/" className="brand" aria-label="Mohd Asif - Home">
          <img
            src={theme === 'dark' ? '/brand-mark-dark.png' : '/brand-mark.png'}
            alt="Mohd Asif MA Logo"
            className="brand-logo-img"
            width="38"
            height="23"
          />
          <div className="brand-text">
            <span className="brand-name">MOHD ASIF</span>
            <span className="brand-subtitle">PORTFOLIO</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          {visibleNavItems.map(({ id, label, path }) => (
            <NavLink
              key={id}
              to={path}
              end={path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Header Action Controls */}
        <div className="header-actions">
          <button
            type="button"
            className="cmd-palette-btn"
            onClick={() => setIsCommandPaletteOpen(true)}
            aria-label="Open Command Palette (Ctrl+K)"
            title="Open Command Palette (Ctrl+K)"
          >
            <Search size={14} className="text-cyan" />
            <span className="cmd-label">Quick Search</span>
            <kbd className="cmd-shortcut">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="icon-button menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="mobile-nav-backdrop" onClick={() => setMenuOpen(false)}>
          <div
            id="mobile-nav-panel"
            className="mobile-nav-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Mobile Navigation"
          >
            <div className="mobile-nav-header">
              <div className="brand">
                <img
                  src={theme === 'dark' ? '/brand-mark-dark.png' : '/brand-mark.png'}
                  alt="Mohd Asif MA Logo"
                  className="brand-logo-img"
                  width="36"
                  height="22"
                />
                <span className="brand-name">MOHD ASIF</span>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-search-row">
              <button
                type="button"
                className="mobile-cmd-btn"
                onClick={() => {
                  setMenuOpen(false)
                  setIsCommandPaletteOpen(true)
                }}
              >
                <Search size={15} className="text-cyan" />
                <span>Search / Ctrl+K</span>
              </button>
            </div>

            <nav className="mobile-links" aria-label="Mobile links">
              {visibleNavItems.map(({ id, label, path }) => (
                <NavLink
                  key={id}
                  to={path}
                  end={path === '/'}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{label}</span>
                  <ArrowUpRight size={16} />
                </NavLink>
              ))}
            </nav>

            <div className="mobile-nav-footer">
              <div className="mobile-theme-row">
                <span>Color Theme</span>
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                  <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
                </button>
              </div>
              <p className="mobile-notice">Mohd Asif · Personal Portfolio</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main id="main-content" role="main" tabIndex={-1}>
        {children}
      </main>

      {/* Footer */}
      <footer className="site-footer" role="contentinfo">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-identity">
              <Link to="/" className="brand">
                <img
                  src={theme === 'dark' ? '/brand-mark-dark.png' : '/brand-mark.png'}
                  alt="Mohd Asif MA Logo"
                  className="brand-logo-img"
                  width="38"
                  height="23"
                />
                <span className="brand-name">MOHD ASIF</span>
              </Link>
              <p className="footer-tagline">{siteMeta.tagline}</p>
              <p className="footer-bio">{siteMeta.role}</p>
            </div>

            <div className="footer-nav-columns">
              <div className="footer-col">
                <span className="footer-col-title">Navigation</span>
                <ul>
                  {isNavKeyEnabled('about') && <li><Link to="/about">About Me</Link></li>}
                  {(isNavKeyEnabled('journey') || isNavKeyEnabled('experience')) && <li><Link to="/journey">Career Journey</Link></li>}
                  {(isNavKeyEnabled('skills') || isNavKeyEnabled('projects')) && <li><Link to="/skills">Technical Skills</Link></li>}
                  {(isNavKeyEnabled('achievements') || isNavKeyEnabled('certifications')) && <li><Link to="/achievements">Achievements</Link></li>}
                </ul>
              </div>

              <div className="footer-col">
                <span className="footer-col-title">Resources</span>
                <ul>
                  {(isNavKeyEnabled('skills') || isNavKeyEnabled('projects')) && <li><Link to="/projects">Applied Runbooks</Link></li>}
                  {isNavKeyEnabled('blog') && <li><Link to="/blog">Technical Notes</Link></li>}
                  {isNavKeyEnabled('resume') && <li><Link to="/resume">Resume &amp; CV</Link></li>}
                  {isNavKeyEnabled('contact') && <li><Link to="/contact">Get in Touch</Link></li>}
                  <li><Link to="/privacy">Privacy Policy</Link></li>
                </ul>
              </div>

              <div className="footer-col">
                <span className="footer-col-title">Public Channels</span>
                <ul className="footer-social-list">
                  <li>
                    <a
                      href={`mailto:${siteMeta.emailPlaceholder}`}
                      rel="noopener noreferrer"
                      className="footer-social-link"
                    >
                      <Mail size={14} />
                      <span>Email Inquiries</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={siteMeta.linkedinPlaceholder}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-social-link"
                    >
                      <Linkedin size={14} />
                      <span>LinkedIn Profile</span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-security-note">
              <ShieldCheck size={14} className="text-cyan" />
              <span>{siteMeta.verificationNotice}</span>
            </div>
            <div className="footer-legal">
              <span>© {new Date().getFullYear()} Mohd Asif. All rights reserved.</span>
              <span className="sep">·</span>
              <Link to="/privacy" className="footer-legal-link">Privacy Policy</Link>
              <span className="sep">·</span>
              <span className="domain-label">mohdasif.co.in</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Executive Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        theme={theme}
        toggleTheme={toggleTheme}
        activeNavKeys={new Set(activeNavItems.map((n) => n.key))}
      />

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="back-to-top-btn animate-fade-in"
          aria-label="Scroll back to top of page"
          title="Back to top"
        >
          <ArrowUp size={16} />
        </button>
      )}
    </div>
  )
}
const folioStyles = `
.folio.app-root{--paper:#060c16;--ink:#f1f6ff;--muted:#acbfd4;--cyan:#52e3ff;--line:#21354a;--surface2:#101e30;--surface:#0c1726;min-height:100vh;background:var(--paper);color:var(--ink);font:16px/1.6 Arial,sans-serif}
.folio.app-root.light{--paper:#f3f8ff;--ink:#0b2038;--muted:#415773;--cyan:#006984;--line:#cad6e4;--surface:#fff;--surface2:#eaf2fc}
.folio :is(.fbar,.ffoot,.fintro,.content-section>div:first-child,.article-header-band>div:first-child,.article-body-section>div:first-child){width:min(88%,1200px);padding-inline:0;margin-inline:auto;max-width:1200px;box-sizing:border-box}
.folio #main-content{padding:0;margin:0;max-width:none;width:100%;background:transparent}
.folio :is(.fbar,.ftools,.fbar nav,.ffoot){display:flex;align-items:center;gap:clamp(16px,3vw,42px);font:600 14px Arial}
.folio .fbar{justify-content:space-between;min-height:84px;border-bottom:1px solid var(--line)}
.folio :is(.fbar,.ffoot) a{color:var(--muted);white-space:nowrap;text-decoration:none}
.folio .fbar>a{color:var(--ink);display:flex}
.folio :is(.fbar,.ffoot) a:is(.active,:hover),.folio .ffoot button,.folio .ftrail a,.folio .fintro span{color:var(--cyan)}
.folio .ftools{gap:9px}
.folio .ftools button,.folio .fup{cursor:pointer;display:grid;place-items:center;color:var(--ink);width:42px;height:42px;border:1px solid var(--line);background:var(--surface);border-radius:12px}
.folio .ftools button:hover,.folio .fup:hover{border-color:var(--cyan)}
.folio .fup{position:fixed;bottom:24px;right:20px;z-index:30}
.folio .ffoot{flex-wrap:wrap;justify-content:space-between;padding:30px 0 50px;border-top:1px solid var(--line)}
.folio .ffoot button{background:none;border:0;cursor:pointer;font:inherit;padding:0}
.folio .fintro{display:none}
.folio main:has(.page-header-wrap) .fintro{display:flex;align-items:center;justify-content:space-between;gap:26px;padding-block:clamp(38px,4vw,64px);border-bottom:1px solid var(--line)}
.folio .ftrail{font:600 12px monospace;letter-spacing:.13em;text-transform:uppercase;color:var(--muted)}
.folio .fintro h1,.folio .article-main-title{color:var(--ink);font:bold clamp(40px,5.3vw,76px)/1.06 Arial;letter-spacing:-.055em;margin:18px 0;background:none;-webkit-text-fill-color:currentColor}
.folio .fintro p,.folio .article-summary-lead{color:var(--muted);font:normal clamp(16px,1.5vw,19px)/1.65 Arial;max-width:610px;margin:0}
.folio .fart{width:32%;max-width:360px;color:var(--cyan);flex:none}
.folio .page-header-wrap:not(:has(.privacy-meta-strip)),.folio .page-header-wrap :is(.page-title,.page-lead,.eyebrow,.back-link){display:none}
.folio .page-header-wrap:has(.privacy-meta-strip){background:none;padding:16px 0 0;border:0}
.folio .content-section{padding:36px 0 66px;background:none}
.folio :is(.contact-card-box,.availability-card,.channels-card,.privacy-guarantee-card,.blog-card,.case-study-select-card,.rca-step-card,.privacy-section,.next-card,.article-author-card,.takeaways-box){background:var(--surface);border:1px solid var(--line);border-radius:18px;box-shadow:none;padding:clamp(20px,2.2vw,32px);min-width:0}
.folio :is(.contact-layout-grid,.blog-posts-grid,.case-studies-selector-grid){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.folio .contact-layout-grid{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}
.folio :is(.blog-card:hover,.case-study-select-card:hover,.case-study-select-card.active,.case-study-select-card[aria-pressed=true],.field-input:focus){border-color:var(--cyan);background:var(--surface2)}
.folio :is(.blog-title,.form-heading,.privacy-section-header h2,.case-study-select-card h3){color:var(--ink);font:700 clamp(21px,2vw,27px)/1.23 Arial;letter-spacing:-.032em}
.folio :is(.field-input,.field-textarea){font-size:16px;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:10px}
.folio .privacy-doc-card{padding:0;background:none;border:none;box-shadow:none;max-width:860px;margin:auto}
.folio .privacy-section{margin:0 0 18px;line-height:1.8}
.folio .privacy-section p,.folio .article-prose p,.folio .blog-summary{font-size:16px;line-height:1.75;color:var(--muted)}
.folio .article-header-band{padding:52px 0;background:linear-gradient(120deg,var(--paper),var(--surface));border-bottom:1px solid var(--line)}
.folio .article-main-title{max-width:950px;font-size:clamp(34px,4vw,58px)}
.folio .article-body-section>div:first-child{max-width:820px}
.folio main :is(article,section,div,form){min-width:0;overflow-wrap:anywhere}
.folio main pre{max-width:100%;overflow:auto;overflow-wrap:normal}
.folio :focus-visible{outline:2px solid var(--cyan);outline-offset:4px}
.folio.calm *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
@media(max-width:850px){
.folio :is(.contact-layout-grid,.blog-posts-grid,.case-studies-selector-grid){grid-template-columns:minmax(0,1fr)}
.folio .fbar{flex-wrap:wrap;gap:10px;padding:14px 0}
.folio .fbar nav{order:3;flex:0 0 100%;justify-content:space-between;gap:5px;font-size:clamp(11px,3vw,14px);flex-wrap:wrap}
.folio .fbar nav a{padding:10px 0}
.folio .fintro h1{font-size:clamp(36px,7vw,52px)}
.folio .ffoot{display:grid;grid-template-columns:1fr 1fr;gap:24px;justify-items:start}
.folio .content-section{padding:22px 0 40px}
}
@media(max-width:620px){
.folio .fart{position:absolute;top:11px;right:0;width:86px}
.folio main:has(.page-header-wrap) .fintro{position:relative;padding-block:30px}
.folio .ftrail{font-size:10px;letter-spacing:.06em}
.folio .fintro h1{margin-top:24px}
.folio :is(.form-grid,.rca-pipeline-grid,.next-grid,.rca-lessons-grid){grid-template-columns:minmax(0,1fr)!important}
.folio :is(.blog-card-meta,.filter-pill-group,.privacy-meta-strip,.form-actions,.article-meta-row){flex-wrap:wrap;gap:10px}
.folio .article-header-band{padding:28px 0}
}`
