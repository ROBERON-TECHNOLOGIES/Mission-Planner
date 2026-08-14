import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="page page--dashboard">
      <section className="page__hero" aria-labelledby="dashboard-title">
        <p className="eyebrow">Your workspace</p>
        <h1 id="dashboard-title">Keep building, {user?.name?.split(' ')[0] || 'builder'}.</h1>
        <p>Your signed-in workspace will collect learning progress, projects, and community activity as those systems are implemented.</p>
      </section>
      <section className="content-grid content-grid--three" aria-label="Workspace areas">
        <article className="content-card"><h2>Learning</h2><p>Enrolled programs and progress will appear here.</p><Link to="/app/learning" className="text-link">Open learning -&gt;</Link></article>
        <article className="content-card"><h2>Projects</h2><p>Your build logs and project workspaces will appear here.</p><Link to="/app/projects" className="text-link">Open projects -&gt;</Link></article>
        <article className="content-card"><h2>Community</h2><p>Shared work and conversations will appear here.</p><Link to="/app/community" className="text-link">Open community -&gt;</Link></article>
      </section>
    </div>
  )
}
