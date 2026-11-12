import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon, ArrowUpRight, ArrowUp, ShieldCheck, Mail, Linkedin, Search } from 'lucide-react'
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
    const saved = localStorage.getItem('asif_portfolio_theme')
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
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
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
