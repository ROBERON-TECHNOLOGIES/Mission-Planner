import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../services/api'
import moduleImage from '../assets/build2.jpg'

const STATUS_LABELS = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed ✓',
  skipped: 'Skipped',
  locked: 'Locked',
}

export default function ModulePage() {
  const { journeySlug, moduleSlug } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [progressData, setProgressData] = useState({ progress: null, lessons: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadModule() {
      try {
        const moduleResult = await apiRequest(`/journeys/${encodeURIComponent(journeySlug)}/modules/${encodeURIComponent(moduleSlug)}`)
        setData(moduleResult)
        if (user && moduleResult.module?._id) {
          const savedProgress = await apiRequest(`/me/modules/${encodeURIComponent(moduleResult.module._id)}/progress`)
          setProgressData(savedProgress)
        }
      } catch (err) {
        setError(err.message || 'Unable to load this module.')
      } finally {
        setLoading(false)
      }
    }

    loadModule()
  }, [journeySlug, moduleSlug, user])

  const lessonProgress = useMemo(
    () => new Map(progressData.lessons.map((item) => [item.lessonId, item])),
    [progressData.lessons],
  )
  const moduleLocked = location.state?.moduleState === 'locked'
  const completionPercent = progressData.progress?.progressPercent ?? (
    data?.lessons?.length
      ? Math.round((data.lessons.filter((lesson) => lessonProgress.get(lesson._id)?.status === 'completed').length / data.lessons.length) * 100)
      : 0
  )

  if (loading) return <div className="page page--module"><section className="page__hero"><p className="eyebrow">Loading module</p><h1>Getting the lessons ready...</h1></section></div>
  if (error) return <div className="page page--module"><section className="page__hero"><p className="eyebrow">Module</p><h1>We couldn't load this module.</h1><p>{error}</p></section></div>

  const { module, lessons = [] } = data

  return (
    <div className="page page--module">
      <section className="page__hero" aria-labelledby="module-title">
        <p className="eyebrow"><Link to={`/learning/${journeySlug}/path`} className="module-breadcrumb">Your path</Link> / You are here / {module.type === 'core' ? 'Core' : 'Elective'}</p>
        <h1 id="module-title">{module.title}</h1>
        <p>{module.description}</p>
        <div className="module-summary">
          <span>{lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span>
          <span>{completionPercent}% complete</span>
          <span>{module.type === 'core' ? 'Core module' : 'Elective module'}</span>
        </div>
        <div className="module-progress" aria-label={`${completionPercent}% module progress`}><span style={{ width: `${completionPercent}%` }} /></div>
      </section>

      <div className="module-visual">
        <img src={moduleImage} alt="A drone being assembled on a workbench" loading="lazy" />
        <span className="module-visual__caption">A module is a series of small steps toward a working build.</span>
      </div>

      {moduleLocked ? <p className="module-access-note">{location.state?.moduleReason || 'Complete the previous step first.'}</p> : null}

      <section className="page-section" aria-labelledby="lesson-list-title">
        <div className="section-heading"><div><p className="eyebrow">Inside this module</p><h2 id="lesson-list-title">Take it one lesson at a time.</h2></div><p>Short steps, clear progress, no pretending you learned something just because you opened it.</p></div>
        <div className="lesson-list">
          {lessons.length ? lessons.map((lesson, index) => {
            const status = moduleLocked ? 'locked' : lessonProgress.get(lesson._id)?.status || 'not_started'
            return (
              <article className={`lesson-list-item lesson-list-item--${status}`} key={lesson._id}>
                <span className="lesson-list-item__number">{String(index + 1).padStart(2, '0')}</span>
                <div className="lesson-list-item__body"><span className="content-card__label">{lesson.type} / {lesson.estimatedMinutes || '?'} min</span><h3>{lesson.title}</h3><p>{lesson.description}</p></div>
                {status === 'locked' ? <span className="lesson-list-item__status">Locked</span> : <Link to={`/learning/${journeySlug}/modules/${moduleSlug}/lessons/${lesson._id}`} className="text-link">{status === 'completed' ? 'Review lesson' : status === 'in_progress' ? 'Continue' : 'Start lesson'} -&gt;</Link>}
                <span className="lesson-list-item__status">{STATUS_LABELS[status]}</span>
              </article>
            )
          }) : <div className="empty-state"><h3>Lessons are still being prepared.</h3><p>This module is draft content for now. No lesson has been published yet.</p></div>}
        </div>
      </section>

      {data.projects?.length ? <section className="page-section module-projects" aria-labelledby="module-projects-title"><div className="section-heading"><div><p className="eyebrow">Practical work</p><h2 id="module-projects-title">Make the idea tangible.</h2></div><p>Projects are optional ways to practice. Use your own setup or whatever materials you already have.</p></div><div className="content-grid">{data.projects.map((project) => <article className="content-card" key={project._id}><span className="content-card__label">PROJECT</span><h3>{project.title}</h3><p>{project.description}</p>{project.hardwareOptional ? <span className="content-card__meta">Hardware optional</span> : null}</article>)}</div></section> : null}
    </div>
  )
}
