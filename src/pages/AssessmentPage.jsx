import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api'
import learnerImage from '../assets/self.jpg'

export default function AssessmentPage() {
  const { journeySlug } = useParams()
  const navigate = useNavigate()

  const [assessment, setAssessment] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const answeredCount = assessment
    ? assessment.questions.filter((question) => answers[question.id]).length
    : 0

  useEffect(() => {
    async function loadAssessment() {
      try {
        const journeyResult = await apiRequest(
          `/journeys/${encodeURIComponent(journeySlug)}`
        )
        const journeyId = journeyResult.journey?._id

        if (!journeyId) {
          throw new Error('Journey ID was not returned by the API.')
        }

        const data = await apiRequest(
          `/assessments?journeyId=${encodeURIComponent(journeyId)}`
        )

        setAssessment(data.assessments?.[0] || null)
      } catch (err) {
        setError(err.message || 'Unable to load assessment.')
      } finally {
        setLoading(false)
      }
    }

    loadAssessment()
  }, [journeySlug])

  function selectAnswer(questionId, optionId) {
    setAnswers((current) => ({
      ...current,
      [questionId]: optionId,
    }))
  }

  async function submitAssessment(event) {
    event.preventDefault()

    if (!assessment) return

    const unanswered = assessment.questions.some(
      (question) => !answers[question.id]
    )

    if (unanswered) {
      setError('Answer every question before continuing.')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      const result = await apiRequest(
        `/assessments/${assessment._id}/submit`,
        {
          method: 'POST',
          body: JSON.stringify({
            answers,
          }),
        }
      )

      navigate(`/learning/${journeySlug}/path`, {
        state: {
          assessmentResult: result,
        },
      })
    } catch (err) {
      setError(err.message || 'Unable to submit assessment.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <section className="page__hero">
          <p className="eyebrow">Finding your starting point</p>
          <h1>Loading assessment...</h1>
        </section>
      </div>
    )
  }

  if (error && !assessment) {
    return (
      <div className="page">
        <section className="page__hero">
          <p className="eyebrow">Assessment</p>
          <h1>We couldn't load this.</h1>
          <p>{error}</p>
        </section>
      </div>
    )
  }

  if (!assessment) {
    return (
      <div className="page">
        <section className="page__hero">
          <p className="eyebrow">Assessment</p>
          <h1>No assessment available yet.</h1>
          <p>
            This journey doesn't have a published assessment yet.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="page">
      <section className="page__hero">
        <p className="eyebrow">
          Find your starting point
        </p>

        <h1>{assessment.title}</h1>

        <p>{assessment.description}</p>
      </section>

      <section className="assessment-visual" aria-label="A hands-on learning environment">
        <img src={learnerImage} alt="A learner checking a drone in a workshop" loading="lazy" />
        <div>
          <p className="eyebrow">Start with what you know</p>
          <p>No prerequisites. This quick check-in helps the journey meet you where you are.</p>
        </div>
      </section>

      <form className="assessment-form" onSubmit={submitAssessment}>
        <div className="assessment-form__intro">
          <div>
            <p className="eyebrow">A quick check-in</p>
            <h2>Tell us what already feels familiar.</h2>
          </div>
          <span>Question {answeredCount} of {assessment.questions.length} answered</span>
        </div>
        <div className="assessment-progress" aria-label={`${answeredCount} of ${assessment.questions.length} questions answered`}>
          <span style={{ width: `${assessment.questions.length ? (answeredCount / assessment.questions.length) * 100 : 0}%` }} />
        </div>
        {assessment.questions.map((question, index) => (
          <fieldset
            className="assessment-question"
            key={question.id}
          >
            <legend>
              <span className="assessment-question__number">Question {index + 1} of {assessment.questions.length}</span>
              <span>{question.question}</span>
            </legend>

            <div className="assessment-options">
              {question.options.map((option) => (
                <label
                  className={`assessment-option ${
                    answers[question.id] === option.id
                      ? 'assessment-option--selected'
                      : ''
                  }`}
                  key={option.id}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() =>
                      selectAnswer(question.id, option.id)
                    }
                  />

                  <span>{option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {error && (
          <p className="form-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="home-hero__btn home-hero__btn--primary"
          disabled={submitting}
        >
          {submitting
            ? 'Building your path...'
            : 'Build my learning path →'}
        </button>
      </form>
    </div>
  )
}
