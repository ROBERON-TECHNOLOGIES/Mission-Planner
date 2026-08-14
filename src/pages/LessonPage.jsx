import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LessonContent from '../components/LessonContent'
import { getAdjacentLessons } from '../content/lessonNavigation'
import { apiRequest } from '../services/api'

export default function LessonPage() {
  const { journeySlug, moduleSlug, lessonId } = useParams()
  const { user } = useAuth()
  const [lesson, setLesson] = useState(null)
  const [module, setModule] = useState(null)
  const [lessons, setLessons] = useState([])
  const [progress, setProgress] = useState(null)
  const [moduleProgress, setModuleProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadLesson() {
      try {
        const [lessonResult, moduleResult] = await Promise.all([
          apiRequest(`/lessons/${encodeURIComponent(lessonId)}`),
          apiRequest(`/journeys/${encodeURIComponent(journeySlug)}/modules/${encodeURIComponent(moduleSlug)}`),
        ])
        setLesson(lessonResult.lesson)
        setModule(moduleResult.module)
        setLessons(moduleResult.lessons || [])

        if (user && lessonResult.lesson?._id) {
          const saved = await apiRequest(`/me/modules/${encodeURIComponent(moduleResult.module._id)}/progress`)
          setModuleProgress(saved.progress)
          setProgress(saved.lessons?.find((item) => item.lessonId === lessonResult.lesson._id) || null)
        }
      } catch (err) {
        setError(err.message || 'Unable to load this lesson.')
      } finally {
        setLoading(false)
      }
    }

    loadLesson()
  }, [journeySlug, moduleSlug, lessonId, user])

  useEffect(() => {
    if (!user || !lesson || progress?.status === 'completed') return
    let cancelled = false
    apiRequest(`/me/lessons/${encodeURIComponent(lesson._id)}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'in_progress', progressPercent: 0 }),
    }).then((result) => {
      if (!cancelled) {
        setProgress(result.result?.lessonProgress || null)
        setModuleProgress(result.result?.moduleProgress || null)
      }
    }).catch(() => {})
    return () => { cancelled = true }
  }, [user, lesson, progress?.status])

  const { index: currentIndex, previous: previousLesson, next: nextLesson } = getAdjacentLessons(lessons, lessonId)
  const completionPercent = moduleProgress?.progressPercent ?? (progress?.status === 'completed' ? 100 : 0)

  async function completeLesson() {
    if (!user) {
      setFeedback('Log in to save your progress and complete this lesson.')
      return
    }
    try {
      setSaving(true)
      setFeedback('')
      const result = await apiRequest(`/me/lessons/${encodeURIComponent(lesson._id)}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed', progressPercent: 100 }),
      })
      setProgress(result.result?.lessonProgress || null)
      setModuleProgress(result.result?.moduleProgress || null)
      setFeedback(result.result?.moduleCompleted ? 'Lesson complete. You completed this module.' : 'Lesson complete. The next step is ready when you are.')
    } catch (err) {
      setFeedback(err.message || 'Unable to save your progress.')
    } finally {
      setSaving(false)
    }
  }

  const lessonPosition = useMemo(() => currentIndex >= 0 ? `Lesson ${currentIndex + 1} of ${lessons.length}` : 'Lesson', [currentIndex, lessons.length])

  if (loading) return <div className="page page--lesson"><section className="page__hero"><p className="eyebrow">Opening lesson</p><h1>Getting the work ready...</h1></section></div>
  if (error || !lesson || !module) return <div className="page page--lesson"><section className="page__hero"><p className="eyebrow">Lesson</p><h1>We couldn't open this lesson.</h1><p>{error || 'This lesson is not available.'}</p><Link to={`/learning/${journeySlug}/modules/${moduleSlug}`} className="text-link">Back to module -&gt;</Link></section></div>

  return (
    <div className="page page--lesson">
      <section className="page__hero lesson-hero" aria-labelledby="lesson-title">
        <p className="eyebrow"><Link to={`/learning/${journeySlug}/path`} className="module-breadcrumb">Your path</Link> / <Link to={`/learning/${journeySlug}/modules/${moduleSlug}`} className="module-breadcrumb">{module.title}</Link></p>
        <h1 id="lesson-title">{lesson.title}</h1>
        <p>{lesson.description}</p>
        <div className="module-summary"><span>{lessonPosition}</span><span>{lesson.type}</span><span>{lesson.estimatedMinutes || '?'} min</span><span>{completionPercent}% module progress</span></div>
      </section>

      <article className="lesson-content" aria-label="Lesson content">
        <LessonContent content={lesson.content} />
      </article>

      <div className="lesson-actions">
        {previousLesson ? <Link to={`/learning/${journeySlug}/modules/${moduleSlug}/lessons/${previousLesson._id}`} className="text-link">&lt;- Previous lesson</Link> : <span />}
        {progress?.status === 'completed' && nextLesson ? <Link to={`/learning/${journeySlug}/modules/${moduleSlug}/lessons/${nextLesson._id}`} className="home-hero__btn home-hero__btn--primary">Next lesson -&gt;</Link> : <button type="button" className="home-hero__btn home-hero__btn--primary" onClick={completeLesson} disabled={saving}>{saving ? 'Saving...' : 'Mark as complete -&gt;'}</button>}
      </div>
      {feedback ? <p className="lesson-feedback" role="status">{feedback}</p> : null}
    </div>
  )
}
