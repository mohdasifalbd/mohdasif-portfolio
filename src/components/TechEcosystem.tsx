import React, { useState, useMemo } from 'react';
import {
  Layers,
  Search,
  ShieldCheck,
  Cpu,
  Clock,
  Terminal,
  Server,
  Cloud,
  Network,
  Wrench,
} from 'lucide-react';
import { techEcosystem } from '../data/site';
import type { EcosystemItem } from '../data/site';

export const TechEcosystem: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categoryIcons: Record<string, React.ReactNode> = {
    'Workstations & Operating Systems': <Cpu size={18} className="text-blue" />,
    'Directory Services & Identity': <Server size={18} className="text-emerald" />,
    'Cloud Productivity & SaaS': <Cloud size={18} className="text-cyan" />,
    'Core Networking & Infrastructure': <Network size={18} className="text-amber" />,
    'ITSM & Service Operations': <ShieldCheck size={18} className="text-indigo" />,
    'Automation, Scripting & Utilities': <Terminal size={18} className="text-rose" />,
  };

  const categories = ['All', ...techEcosystem.map((c) => c.title)];

  const filteredCategories = useMemo(() => {
    return techEcosystem
      .filter((cat) => selectedCategory === 'All' || cat.title === selectedCategory)
      .map((cat) => {
        const matchingItems = cat.items.filter((item) => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.toLowerCase().trim();
          return (
            item.name.toLowerCase().includes(q) ||
            item.practicalUsage.toLowerCase().includes(q) ||
            item.level.toLowerCase().includes(q)
          );
        });
        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, searchQuery]);

  const getLevelBadge = (level: EcosystemItem['level']) => {
    switch (level) {
      case 'Core Operational Mastery':
        return (
          <span className="ecosystem-badge-mastery">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
            Core Mastery
          </span>
        );
      case 'Proficient Administration':
        return (
          <span className="ecosystem-badge-proficient">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }} />
            Proficient Admin
          </span>
        );
      case 'Working Configuration':
        return (
          <span className="ecosystem-badge-working">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#94a3b8', display: 'inline-block' }} />
            Working Config
          </span>
        );
    }
  };

  return (
    <div className="ecosystem-container" id="tech-ecosystem-section">
      {/* Header */}
      <div className="section-head" style={{ marginBottom: 0, textAlign: 'left', alignItems: 'flex-start' }}>
        <span className="eyebrow">
          <Layers size={13} />
          <span>ENTERPRISE TECHNOLOGY MATRIX</span>
        </span>
        <h2 className="section-title">Infrastructure Technology Ecosystem<span>.</span></h2>
        <p className="section-lead" style={{ margin: 0, maxWidth: '720px' }}>
          Transparent breakdown of production competencies categorized by honest operational depth. No fabricated percentages.
        </p>
      </div>

      {/* Controls Bar: Category Pills + Search */}
      <div className="ecosystem-toolbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div className="ecosystem-filter-row">
            {categories.map((cat) => {
              const isSelected = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`ecosystem-filter-pill ${isSelected ? 'active' : ''}`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="ecosystem-search-box">
            <Search size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search technology, tool, or protocol..."
              aria-label="Search technologies"
            />
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {filteredCategories.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', background: 'var(--surface2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--line)' }}>
            <Search size={32} style={{ color: 'var(--muted)', margin: '0 auto 12px' }} />
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.875rem' }}>No technologies matching "{searchQuery}"</p>
          </div>
        ) : (
          filteredCategories.map((cat) => (
            <div key={cat.title} className="ecosystem-cat-card">
              <div className="ecosystem-cat-header">
                <div className="ecosystem-cat-icon">
                  {categoryIcons[cat.title] || <Wrench size={18} className="text-blue" />}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700, color: 'var(--fg)' }}>
                    {cat.title}
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    {cat.description}
                  </p>
                </div>
              </div>

              {/* Items Subgrid */}
              <div className="ecosystem-items-subgrid">
                {cat.items.map((item) => (
                  <div key={item.name} className="ecosystem-item-card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                        <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: 'var(--fg)' }}>
                          {item.name}
                        </h4>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                        {item.practicalUsage}
                      </p>
                    </div>

                    <div style={{ paddingTop: 10, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {getLevelBadge(item.level)}
                      <span style={{ fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} />
                        {item.yearsExperience}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
