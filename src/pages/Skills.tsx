import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckSquare, Cloud, Cpu, Info, Laptop, Layers, Mail, Network, Server, Terminal, Users } from 'lucide-react'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { TechEcosystem } from '../components/TechEcosystem'
import { ArchitectureDiagrams } from '../components/ArchitectureDiagrams'
import { skillCategories as defaultSkillCategories } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Skills() {
  const content = usePublicContent()
  const categories = content.skills && content.skills.length > 0 ? content.skills : defaultSkillCategories
  const [activeFilter, setActiveFilter] = useState<string>('all')

  const iconMap: Record<string, typeof Laptop> = {
    Laptop,
    Server,
    Users,
    Cloud,
    Mail,
    Network,
    Cpu,
    CheckSquare,
    Terminal,
  }

  const filterTabs = [
    { id: 'all', label: 'All 9 Categories' },
    { id: 'systems', label: 'IT Support & Windows' },
    { id: 'cloud', label: 'Cloud & Identity (M365)' },
    { id: 'infra', label: 'Networking & Infrastructure' },
    { id: 'automation', label: 'ITSM & Automation' },
  ]

  const matchesFilter = (catIndex: number): boolean => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'systems' && (catIndex === 0 || catIndex === 1 || catIndex === 2)) return true
    if (activeFilter === 'cloud' && (catIndex === 3 || catIndex === 4)) return true
    if (activeFilter === 'infra' && (catIndex === 5 || catIndex === 6)) return true
    if (activeFilter === 'automation' && (catIndex === 7 || catIndex === 8)) return true
    return false
  }

  return (
    <>
      <SEO
        title="Technical Skills"
        description="Comprehensive technical skill taxonomy of Mohd Asif across 9 enterprise domains: IT Support, Windows Administration, Active Directory, Microsoft 365, Exchange Online, Networking, Infrastructure, ITSM, and Automation."
        canonicalPath="/skills"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> TECHNICAL CAPABILITIES
          </span>
          <h1 className="page-title">
            Technical Skills<span>.</span>
          </h1>
          <p className="page-lead">
            An honest, categorized inventory of enterprise technologies, platforms, and diagnostic workflows honed over 5+ years of IT operations.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Skills Inventory">
        <Container size="default">
          {/* Methodology Banner */}
          <div className="skills-methodology-note">
            <div className="methodology-icon">
              <Info size={20} className="text-cyan" />
            </div>
            <div>
              <strong>Honest Proficiency Representation</strong>
              <p>
                In alignment with professional integrity standards, skills are evaluated by verified operational depth
                (<em>Core Expertise, Proficient, Hands-on Practice, Working Knowledge</em>) rather than arbitrary percentage bars.
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="skills-filter-bar" role="tablist" aria-label="Skill Category Filters">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeFilter === tab.id}
                className={`filter-pill-btn ${activeFilter === tab.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Categories Grid */}
          <div className="skills-category-grid">
            {categories.map((category, catIdx) => {
              if (!matchesFilter(catIdx)) return null
              const Icon = iconMap[category.iconName] || Laptop

              return (
                <article className="skill-cat-card" key={category.title}>
                  <div className="cat-card-header">
                    <div className="cat-icon-box">
                      <Icon size={22} />
                    </div>
                    <div>
                      <span className="cat-index">DOMAIN 0{catIdx + 1}</span>
                      <h2 className="cat-title">{category.title}</h2>
                    </div>
                  </div>

                  <p className="cat-desc">{category.description}</p>

                  <div className="skill-item-list">
                    {category.skills.map((skill) => (
                      <div className="skill-item-row" key={skill.name}>
                        <div className="skill-row-top">
                          <strong className="skill-name">{skill.name}</strong>
                          <span
                            className={`level-pill level-${skill.level
                              .toLowerCase()
                              .replace(/\s+/g, '-')}`}
                          >
                            {skill.level}
                          </span>
                        </div>
                        <p className="skill-detail">{skill.detail}</p>
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>

          {/* Proficiency Legend */}
          <div className="proficiency-legend-card">
            <h4>Proficiency Classification Standard</h4>
            <div className="legend-grid">
              <div className="legend-item">
                <span className="level-pill level-core-expertise">Core Expertise</span>
                <p>Routine daily operational mastery; capable of designing, securing, and troubleshooting complex incidents.</p>
              </div>
              <div className="legend-item">
                <span className="level-pill level-proficient">Proficient</span>
                <p>Strong configuration and maintenance capability; regularly executing changes and solving issues.</p>
              </div>
              <div className="legend-item">
                <span className="level-pill level-hands-on-practice">Hands-on Practice</span>
                <p>Direct lab, staging, or operational implementation experience with solid theoretical understanding.</p>
              </div>
              <div className="legend-item">
                <span className="level-pill level-working-knowledge">Working Knowledge</span>
                <p>Conceptual and programmatic comprehension; actively expanding through focused development.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Infrastructure Architecture Blueprints */}
      <section className="content-section" aria-label="Enterprise Infrastructure Architecture Blueprints" id="architecture-diagrams-section">
        <Container size="default">
          <ArchitectureDiagrams />
        </Container>
      </section>

      {/* Enterprise Technology Ecosystem */}
      <section className="content-section surface-band" aria-label="Enterprise Technology Ecosystem">
        <Container size="default">
          <TechEcosystem />
        </Container>
      </section>

      {/* Applied Technical Runbooks Section Callout */}
      <section className="content-section" aria-label="Applied Technical Runbooks Callout" id="runbooks">
        <Container size="default">
          <div className="card" style={{ padding: '2rem', background: 'var(--surface2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Layers size={14} className="text-cyan" /> APPLIED METHODOLOGY
              </span>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>Applied Technical Runbooks &amp; Simulation Scenarios</h3>
              <p style={{ margin: 0, color: 'var(--muted)', maxWidth: '640px', fontSize: '0.875rem' }}>
                Explore 4 detailed Tier-2/Tier-3 root cause analysis (RCA) runbooks covering Active Directory Kerberos drift, DHCP scope exhaustion, M365 auth hardening, and BitLocker key escrow recovery.
              </p>
            </div>
            <Link to="/projects" className="button button-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>View Applied Runbooks</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </Container>
      </section>
    </>
  )
}
