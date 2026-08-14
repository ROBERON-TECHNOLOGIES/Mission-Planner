import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api'
import pathImage from '../assets/stl.jpg'

const STATE_LABELS = {
  recommended: 'RECOMMENDED / START HERE',
  available: 'AVAILABLE',
  skipped: 'SKIPPED',
  locked: 'LOCKED',
  completed: 'COMPLETED',
}

export default function PathPage() {
  const { journeySlug } = useParams()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadPath() {
      try {
        const journeyResult = await apiRequest(`/journeys/${encodeURIComponent(journeySlug)}`)
        const journeyId = journeyResult.journey?._id
        if (!journeyId) throw new Error('Journey ID was not returned by the API.')

        const pathResult = await apiRequest(`/me/journeys/${encodeURIComponent(journeyId)}/path`)
        setPath(pathResult)
      } catch (err) {
        setError(err.message || 'Unable to build your learning path.')
      } finally {
        setLoading(false)
      }
    }

    loadPath()
  }, [journeySlug])

  if (loading) {
    return <div className="page page--path"><section className="page__hero"><p className="eyebrow">Your starting point</p><h1>Building your path...</h1><p>Matching the journey to what you already know.</p></section></div>
  }

  if (error) {
    return <div className="page page--path"><section className="page__hero"><p className="eyebrow">Your starting point</p><h1>We couldn't build this yet.</h1><p>{error}</p><Link to={`/learning/${journeySlug}/assessment`} className="text-link">Return to assessment -&gt;</Link></section></div>
  }

  return (
    <div className="page page--path">
      <section className="page__hero" aria-labelledby="path-title">
        <p className="eyebrow">Your personalized path</p>
        <h1 id="path-title">Start where it makes sense.</h1>
        <p>{path.journey.title} has a route for what you know already and what you are ready to build next.</p>
      </section>

      <section className="path-visual" aria-label="A technical view of a drone build">
        <img src={pathImage} alt="A technical exploded view of a drone" loading="lazy" />
        <div>
          <p className="eyebrow">Your route, made visible</p>
          <p>Move through the essentials, then choose the deeper work that fits your goals.</p>
        </div>
      </section>

      <section className="page-section" aria-labelledby="path-modules-title">
        <div className="section-heading">
          <div><p className="eyebrow">Drone Engineering / path</p><h2 id="path-modules-title">Your next useful step.</h2></div>
          <p>Nothing is permanently skipped because of a guess. This path is based on your current assessment and progress.</p>
        </div>

        <div className="path-grid">
          {path.modules.map(({ module, state, reason }) => (
            <Link
              className={`path-module-link path-module-link--${state}`}
              key={module._id}
              to={`/learning/${journeySlug}/modules/${module.slug}`}
              state={{ moduleState: state, moduleReason: reason }}
            >
            <article className={`path-module path-module--${state}`}>
              <span className="content-card__label">{STATE_LABELS[state] || state.toUpperCase()}</span>
              <h3>{module.title}</h3>
              <p>{reason}</p>
              {module.description ? <span className="content-card__meta">{module.description}</span> : null}
              <span className="path-module__action">{state === 'recommended' ? 'Start module -&gt;' : state === 'locked' ? 'Complete this first' : 'Open module -&gt;'}</span>
            </article>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
