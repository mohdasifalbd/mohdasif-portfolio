import { useState } from 'react'
import { ArrowUpRight, BookOpen, Calendar, Clock, Filter } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { blogPosts } from '../data/site'

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const categories = ['all', 'Windows Infrastructure', 'Cloud & Security', 'Networking', 'Software Engineering']

  const filteredPosts =
    selectedCategory === 'all'
      ? blogPosts
      : blogPosts.filter((post) => post.category === selectedCategory)

  return (
    <>
      <SEO
        title="Technical Notes & Blog"
        description="Practical diagnostic runbooks, infrastructure guides, and architectural notes authored by Mohd Asif from 6+ years in IT operations."
        canonicalPath="/blog"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> TECHNICAL KNOWLEDGE BASE
          </span>
          <h1 className="page-title">
            Technical Notes<span>.</span>
          </h1>
          <p className="page-lead">
            Practical reflections, troubleshooting workflows, and architectural runbooks drawn from enterprise IT and systems administration.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Article Listing">
        <Container size="default">
          {/* Category Filter Pills */}
          <div className="blog-filter-bar">
            <div className="filter-label">
              <Filter size={15} />
              <span>Category Filter:</span>
            </div>
            <div className="filter-pill-group">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === 'all' ? 'All Articles' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Posts Grid */}
          <div className="blog-posts-grid">
            {filteredPosts.map((post) => (
              <article className="blog-card" key={post.slug}>
                <div className="blog-card-meta">
                  <span className="blog-category-pill">{post.category}</span>
                  <div className="meta-time-group">
                    <span className="meta-item">
                      <Calendar size={13} />
                      <span>{post.date}</span>
                    </span>
                    <span className="meta-item">
                      <Clock size={13} />
                      <span>{post.readTime}</span>
                    </span>
                  </div>
                </div>

                <h2 className="blog-title">
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="blog-summary">{post.summary}</p>

                <div className="blog-takeaways-preview">
                  <strong>Key Takeaway:</strong>
                  <span>{post.keyTakeaways[0]}</span>
                </div>

                <div className="blog-card-footer">
                  <Link to={`/blog/${post.slug}`} className="read-article-btn">
                    <span>Read Article</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Knowledge Philosophy Callout */}
          <div className="blog-footer-note">
            <BookOpen size={24} className="text-cyan" />
            <div>
              <h4>Practitioner-Focused Writing</h4>
              <p>
                Every article is written from real troubleshooting experiences in production enterprise environments.
                No generic filler, no recycled documentation — only practical diagnostic steps and architectural patterns.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
