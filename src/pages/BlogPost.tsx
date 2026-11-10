import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Calendar, CheckCircle2, Clock, Copy, Check, Terminal, Network } from 'lucide-react'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { blogPosts, siteMeta } from '../data/site'

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const [copiedCode, setCopiedCode] = useState(false)
  const post = blogPosts.find((p) => p.slug === slug)

  if (!post) {
    return (
      <Container size="narrow" className="not-found-section">
        <SEO title="Article Not Found" canonicalPath="/blog" />
        <span className="eyebrow">404 · NOT FOUND</span>
        <h1>Article Not Found</h1>
        <p>The technical note you requested does not exist or has been relocated.</p>
        <Link to="/blog" className="button button-primary">
          <ArrowLeft size={16} /> Back to All Articles
        </Link>
      </Container>
    )
  }

  const nextPosts = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2)

  return (
    <>
      <SEO
        title={post.title}
        description={post.summary}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        articlePublishedTime={post.date}
        schemaData={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          author: {
            '@type': 'Person',
            name: siteMeta.brand,
            jobTitle: siteMeta.role,
            url: siteMeta.domain,
          },
          publisher: {
            '@type': 'Person',
            name: siteMeta.brand,
          },
          datePublished: post.date,
          mainEntityOfPage: `https://mohdasif.co.in/blog/${post.slug}`,
        }}
      />

      <article className="blog-post-page" aria-label={post.title}>
        <div className="article-header-band">
          <Container size="narrow">
            <Link to="/blog" className="back-link">
              <ArrowLeft size={15} />
              <span>Back to all technical notes</span>
            </Link>

            <div className="article-meta-row">
              <span className="blog-category-pill">{post.category}</span>
              <span className="meta-item">
                <Calendar size={13} />
                <span>{post.date}</span>
              </span>
              <span className="meta-item">
                <Clock size={13} />
                <span>{post.readTime}</span>
              </span>
            </div>

            <h1 className="article-main-title">{post.title}</h1>

            <p className="article-summary-lead">{post.summary}</p>

            <div className="author-micro-badge">
              <div className="micro-avatar">MA</div>
              <div>
                <strong>Mohd Asif</strong>
                <span>Senior IT Support Engineer &amp; Infrastructure Specialist</span>
              </div>
            </div>
          </Container>
        </div>

        <section className="article-body-section">
          <Container size="narrow">
            {/* Key Takeaways Box */}
            <div className="takeaways-box" aria-label="Executive Takeaways">
              <div className="takeaways-header">
                <CheckCircle2 size={18} className="text-cyan" />
                <span>Executive &amp; Practical Takeaways</span>
              </div>
              <ul>
                {post.keyTakeaways.map((takeaway, idx) => (
                  <li key={idx}>{takeaway}</li>
                ))}
              </ul>
            </div>

            {/* Architecture Flow Diagram */}
            {post.diagramInfo && (
              <div className="p-4 sm:p-5 rounded-xl bg-slate-900/80 border border-slate-800 my-6 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase font-semibold">
                  <Network size={16} />
                  <span>Architecture &amp; Protocol Pipeline Flow</span>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800/80 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
                  {post.diagramInfo}
                </div>
              </div>
            )}

            {/* Prose Content */}
            <div className="article-prose">
              {post.content.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </div>

            {/* Practical Enterprise Code Snippet */}
            {post.codeSnippet && (
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#070b14] my-8 shadow-xl">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs font-mono text-slate-300">
                  <div className="flex items-center gap-2">
                    <Terminal size={15} className="text-blue-400" />
                    <span className="font-semibold text-slate-200">{post.codeSnippet.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(post.codeSnippet!.code);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors text-[11px]"
                    aria-label="Copy code snippet"
                  >
                    {copiedCode ? (
                      <>
                        <Check size={13} className="text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy Script</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed bg-[#050912]">
                  <code>{post.codeSnippet.code}</code>
                </pre>
              </div>
            )}

            {/* Author Footer Card */}
            <div className="article-author-card">
              <div className="author-avatar-box">MA</div>
              <div className="author-info">
                <h3>Written by Mohd Asif</h3>
                <p className="author-title">{siteMeta.role}</p>
                <p className="author-text">
                  IT professional with 6+ years specializing in enterprise workstations, hybrid Active Directory,
                  Microsoft 365, and pragmatic engineering.
                </p>
                <div className="author-social-links">
                  <Link to="/about" className="text-link">
                    <span>Full Profile</span>
                    <ArrowUpRight size={14} />
                  </Link>
                  <Link to="/contact" className="text-link">
                    <span>Inquire / Discuss</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Related Next Articles */}
            <div className="next-articles-section">
              <h3 className="next-heading">Related Technical Runbooks</h3>
              <div className="next-grid">
                {nextPosts.map((next) => (
                  <Link to={`/blog/${next.slug}`} key={next.slug} className="next-card">
                    <span className="next-cat">{next.category}</span>
                    <h4>{next.title}</h4>
                    <span className="next-read">{next.readTime}</span>
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </section>
      </article>
    </>
  )
}
