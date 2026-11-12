import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  FileText,
  Terminal,
  Compass,
  Moon,
  Sun,
  Mail,
  Copy,
  Check,
  ShieldCheck,
  Network,
  Cpu,
  Layers,
  Award,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { siteMeta } from '../data/site';

interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'Navigation' | 'Actions' | 'Architecture' | 'Case Studies' | 'Competencies';
  icon: React.ReactNode;
  action: () => void;
  keywords?: string[];
  navKey?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeNavKeys?: Set<string>;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  theme,
  toggleTheme,
  activeNavKeys,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Navigation' | 'Actions' | 'Architecture' | 'Case Studies'>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Focus input on open, lock body scroll, save trigger for focus restoration
  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      setQuery('');
      setSelectedCategory('All');
      setSelectedIndex(0);
      if (listRef.current) {
        listRef.current.scrollTop = 0;
      }
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);

      return () => {
        document.body.style.overflow = originalOverflow;
        triggerRef.current?.focus();
      };
    }
  }, [isOpen]);

  const copyEmail = () => {
    navigator.clipboard.writeText(siteMeta.emailPlaceholder);
    setCopiedEmail(true);
    setTimeout(() => {
      setCopiedEmail(false);
      onClose();
    }, 1200);
  };

  const commands: CommandItem[] = useMemo(() => [
    // Navigation
    {
      id: 'nav-home',
      title: 'Home',
      subtitle: 'Executive overview, terminal, telemetry & infrastructure models',
      category: 'Navigation',
      icon: <Compass className="w-4 h-4 text-blue-400" />,
      action: () => { navigate('/'); onClose(); },
      keywords: ['start', 'main', 'landing', 'root'],
      navKey: 'home',
    },
    {
      id: 'nav-about',
      title: 'About Mohd Asif',
      subtitle: 'Professional background, IT philosophy, education, and language proficiencies',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-purple-400" />,
      action: () => { navigate('/about'); onClose(); },
      keywords: ['about', 'bio', 'education', 'background', 'profile'],
      navKey: 'about',
    },
    {
      id: 'nav-journey',
      title: 'Professional Journey & Incident RCA',
      subtitle: 'Enterprise career timeline across Prose Technologies and Excel IT Services',
      category: 'Navigation',
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      action: () => { navigate('/journey'); onClose(); },
      keywords: ['journey', 'career', 'experience', 'timeline', 'employment', 'rca', 'incidents'],
      navKey: 'journey',
    },
    {
      id: 'nav-skills',
      title: 'Technical Skills & Ecosystem',
      subtitle: 'Categorized IT infrastructure matrices, architecture diagrams & tools',
      category: 'Navigation',
      icon: <Cpu className="w-4 h-4 text-cyan-400" />,
      action: () => { navigate('/skills'); onClose(); },
      keywords: ['skills', 'technologies', 'tools', 'active directory', 'windows', 'm365', 'powershell', 'diagrams'],
      navKey: 'skills',
    },
    {
      id: 'nav-projects',
      title: 'Applied Technical Runbooks & Simulations',
      subtitle: 'Simulated enterprise troubleshooting runbooks and root cause analysis (RCA)',
      category: 'Navigation',
      icon: <Layers className="w-4 h-4 text-teal-400" />,
      action: () => { navigate('/projects'); onClose(); },
      keywords: ['projects', 'runbooks', 'simulations', 'rca', 'scenarios', 'powershell'],
      navKey: 'projects',
    },
    {
      id: 'nav-achievements',
      title: 'Achievements & Certifications',
      subtitle: 'Verified credentials, operational milestones and technical recognitions',
      category: 'Navigation',
      icon: <Award className="w-4 h-4 text-amber-400" />,
      action: () => { navigate('/achievements'); onClose(); },
      keywords: ['achievements', 'certifications', 'awards', 'milestones', 'credentials'],
      navKey: 'achievements',
    },
    {
      id: 'nav-blog',
      title: 'Engineering Knowledge Hub',
      subtitle: 'Technical runbooks, deep-dives, SOPs and copyable PowerShell scripts',
      category: 'Navigation',
      icon: <BookOpen className="w-4 h-4 text-indigo-400" />,
      action: () => { navigate('/blog'); onClose(); },
      keywords: ['blog', 'articles', 'guides', 'runbooks', 'posts', 'tutorials', 'knowledge'],
      navKey: 'blog',
    },
    {
      id: 'nav-resume',
      title: 'Verified Resume',
      subtitle: 'Executive summary, download options and operational achievements',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-sky-400" />,
      action: () => { navigate('/resume'); onClose(); },
      keywords: ['cv', 'curriculum', 'pdf', 'profile'],
      navKey: 'resume',
    },
    {
      id: 'nav-contact',
      title: 'Contact & Secure Outreach',
      subtitle: 'Direct professional channels, PGP public key and meeting protocol',
      category: 'Navigation',
      icon: <Mail className="w-4 h-4 text-rose-400" />,
      action: () => { navigate('/contact'); onClose(); },
      keywords: ['email', 'linkedin', 'location', 'message', 'inquiry'],
      navKey: 'contact',
    },

    // Actions
    {
      id: 'action-theme',
      title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      subtitle: `Toggle the portfolio visual theme to ${theme === 'dark' ? 'Clean Enterprise Light' : 'High-Contrast Navy Dark'}`,
      category: 'Actions',
      icon: theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />,
      action: () => { toggleTheme(); onClose(); },
      keywords: ['theme', 'dark', 'light', 'mode', 'color'],
    },
    {
      id: 'action-copy-email',
      title: copiedEmail ? 'Email Copied to Clipboard!' : `Copy Email (${siteMeta.emailPlaceholder})`,
      subtitle: 'Copy direct professional email address without launching mail client',
      category: 'Actions',
      icon: copiedEmail ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-blue-400" />,
      action: copyEmail,
      keywords: ['copy', 'email', 'contact', 'address'],
    },
    {
      id: 'action-download-resume',
      title: 'Download Executive Resume (PDF)',
      subtitle: 'Download the verified senior IT infrastructure engineering resume',
      category: 'Actions',
      icon: <FileText className="w-4 h-4 text-cyan-400" />,
      action: () => {
        window.open('/resume', '_blank');
        onClose();
      },
      keywords: ['download', 'resume', 'pdf', 'print'],
    },
    {
      id: 'action-terminal',
      title: 'Open Interactive PowerShell Terminal',
      subtitle: 'Launch and scroll to the simulated enterprise administrative console',
      category: 'Actions',
      icon: <Terminal className="w-4 h-4 text-amber-400" />,
      action: () => {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById('powershell-terminal-section');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            const input = document.querySelector<HTMLInputElement>('.terminal-input');
            input?.focus();
          }
        }, 150);
        onClose();
      },
      keywords: ['terminal', 'cli', 'powershell', 'console', 'commands', 'audit'],
    },

    // Architecture Diagrams
    {
      id: 'diag-hybrid-ad',
      title: 'Architecture: Hybrid Active Directory & Entra Connect',
      subtitle: 'Multi-site forest synchronization, Kerberos auth and writeback topology',
      category: 'Architecture',
      icon: <Network className="w-4 h-4 text-blue-400" />,
      action: () => {
        navigate('/skills');
        setTimeout(() => {
          const el = document.getElementById('architecture-diagrams-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        onClose();
      },
      keywords: ['active directory', 'hybrid', 'entra', 'kerberos', 'architecture', 'forest'],
    },
    {
      id: 'diag-m365-security',
      title: 'Architecture: M365 Zero-Trust Security Perimeter',
      subtitle: 'Conditional Access, Defender for Endpoint & Exchange Online Protection',
      category: 'Architecture',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      action: () => {
        navigate('/skills');
        setTimeout(() => {
          const el = document.getElementById('architecture-diagrams-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        onClose();
      },
      keywords: ['m365', 'zero trust', 'defender', 'conditional access', 'exchange'],
    },

    // Case Studies
    {
      id: 'cs-kerberos',
      title: 'Incident RCA: Multi-Domain Kerberos Clock Skew',
      subtitle: 'Domain authentication failure across 140+ workstations after NTP drift',
      category: 'Case Studies',
      icon: <Layers className="w-4 h-4 text-rose-400" />,
      action: () => {
        navigate('/journey');
        setTimeout(() => {
          const el = document.getElementById('incident-case-studies-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        onClose();
      },
      keywords: ['kerberos', 'clock skew', 'ntp', 'domain controller', 'event 5722'],
    },
    {
      id: 'cs-dhcp',
      title: 'Incident RCA: Factory Floor DHCP Scope Exhaustion',
      subtitle: 'Rogue AP leak causing critical CMM machine connectivity dropouts',
      category: 'Case Studies',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      action: () => {
        navigate('/journey');
        setTimeout(() => {
          const el = document.getElementById('incident-case-studies-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        onClose();
      },
      keywords: ['dhcp', 'exhaustion', 'cmm', 'factory', 'rogue ap', 'mac reservation'],
    },
  ], [navigate, onClose, theme, toggleTheme, copiedEmail]);

  // Base available commands (respects disabled navigation tabs from CMS)
  const availableCommands = useMemo(() => {
    if (!activeNavKeys) return commands;
    return commands.filter((cmd) => {
      if (cmd.category === 'Navigation' && cmd.navKey) {
        if (cmd.navKey === 'journey') {
          return activeNavKeys.has('journey') || activeNavKeys.has('experience');
        }
        if (cmd.navKey === 'skills') {
          return activeNavKeys.has('skills');
        }
        if (cmd.navKey === 'projects') {
          return activeNavKeys.has('projects');
        }
        if (cmd.navKey === 'about') {
          return activeNavKeys.has('about') || activeNavKeys.has('education');
        }
        if (cmd.navKey === 'achievements') {
          return activeNavKeys.has('achievements') || activeNavKeys.has('certifications');
        }
        return activeNavKeys.has(cmd.navKey);
      }
      return true;
    });
  }, [commands, activeNavKeys]);

  // Filter commands by category and search query
  const filteredCommands = useMemo(() => {
    let list = availableCommands;
    if (selectedCategory !== 'All') {
      list = list.filter((cmd) => cmd.category === selectedCategory);
    }

    if (!query.trim()) return list;
    const q = query.toLowerCase().trim();
    return list.filter((cmd) => {
      const matchTitle = cmd.title.toLowerCase().includes(q);
      const matchSubtitle = cmd.subtitle?.toLowerCase().includes(q) ?? false;
      const matchCategory = cmd.category.toLowerCase().includes(q);
      const matchKeywords = cmd.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false;
      return matchTitle || matchSubtitle || matchCategory || matchKeywords;
    });
  }, [availableCommands, query, selectedCategory]);

  // Handle keyboard navigation, focus trap, and shortcuts inside palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      // Focus trap within modal
      if (e.key === 'Tab') {
        if (modalRef.current) {
          const focusable = modalRef.current.querySelectorAll<HTMLElement>(
            'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length > 0) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey) {
              if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
              }
            } else {
              if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
            return;
          }
        }
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
      } else if (e.key === 'Enter') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Reset selected index and scroll position when query or category changes
  useEffect(() => {
    setSelectedIndex(0);
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [query, selectedCategory]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      if (selectedIndex === 0) {
        listRef.current.scrollTop = 0;
      } else {
        const activeEl = listRef.current.querySelector('[data-active="true"]');
        if (activeEl && typeof activeEl.scrollIntoView === 'function') {
          activeEl.scrollIntoView({ block: 'nearest' });
        }
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const modalElement = (
    <div
      className={`cmd-palette-backdrop animate-fade-in ${theme === 'light' ? 'light-mode light' : 'dark-mode dark'}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Executive Command Palette"
    >
      <div
        ref={modalRef}
        className={`cmd-palette-modal ${theme === 'light' ? 'light-mode' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="cmd-search-header">
          <Search className="w-5 h-5 text-blue-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="cmd-results-list"
            aria-activedescendant={filteredCommands[selectedIndex] ? `cmd-item-${filteredCommands[selectedIndex].id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, runbooks, architecture diagrams, or jump to page..."
            className="cmd-search-input"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cmd-search-clear"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="cmd-kbd-badge">
              ESC
            </kbd>
          )}
        </div>

        {/* Category Quick Filter Chips */}
        <div className="cmd-cat-filter-bar" role="tablist" aria-label="Command Category Filters">
          {(['All', 'Navigation', 'Actions', 'Architecture', 'Case Studies'] as const).map((cat) => {
            const count = cat === 'All'
              ? availableCommands.length
              : availableCommands.filter((c) => c.category === cat).length;
            const isCatActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isCatActive}
                className={`cmd-cat-chip ${isCatActive ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                <span>{cat}</span>
                <span className="cmd-chip-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div
          id="cmd-results-list"
          ref={listRef}
          role="listbox"
          aria-label="Commands and Resources"
          className="cmd-results-list"
        >
          {filteredCommands.length === 0 ? (
            <div className="cmd-empty-state">
              <Search className="cmd-empty-icon stroke-1" />
              <p className="text-sm font-medium text-slate-300">No matching enterprise resources found</p>
              <p className="text-xs text-slate-500 mt-1">Try querying "AD", "Kerberos", "PowerShell", "Theme", or "Resume"</p>
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              const catClass = cmd.category === 'Navigation' ? 'nav' : cmd.category === 'Actions' ? 'act' : cmd.category === 'Architecture' ? 'arch' : 'case';
              return (
                <div
                  key={cmd.id}
                  id={`cmd-item-${cmd.id}`}
                  role="option"
                  aria-selected={isSelected}
                  data-active={isSelected}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`cmd-item-row ${isSelected ? 'selected' : ''}`}
                >
                  <div className="cmd-item-icon">
                    {cmd.icon}
                  </div>
                  <div className="cmd-item-info">
                    <div className="cmd-item-title-row">
                      <span className="cmd-item-title">
                        {cmd.title}
                      </span>
                      <span className={`cmd-item-cat-tag ${catClass}`}>
                        {cmd.category}
                      </span>
                    </div>
                    {cmd.subtitle && (
                      <p className="cmd-item-sub">
                        {cmd.subtitle}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <ArrowRight className="cmd-item-arrow w-4 h-4 text-blue-400 shrink-0 self-center hidden sm:block animate-pulse" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="cmd-footer-shortcuts">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">↓</kbd>
              <span className="ml-1 text-slate-400">Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">↵</kbd>
              <span className="ml-1 text-slate-400">Execute</span>
            </span>
          </div>
          <span className="text-slate-400 hidden sm:inline">Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalElement, document.body) : modalElement;
};
