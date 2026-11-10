import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function SimplePage({ title, description }: { title: string; description: string }) {
  return (
    <section className="simple-page section-wrap">
      <span className="eyebrow">MOHD ASIF · PERSONAL PORTFOLIO</span>
      <h1>{title}<span>.</span></h1>
      <p>{description}</p>
      <div className="coming-card">
        <span className="coming-mark">MA</span>
        <div><strong>Content workspace</strong><small>This page is scaffolded. Its verified content will be added in a later development task.</small></div>
        <ArrowUpRight size={19} />
      </div>
      <Link className="text-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
    </section>
  )
}
