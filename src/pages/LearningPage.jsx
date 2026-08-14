import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import Reveal from '../components/Reveal'
import kitImage from '../assets/kit.png'
import buildImage from '../assets/build.jpg'
import labImage from '../assets/lab.jpg'
import fpvImage from '../assets/fpv.jpg'
import stlImage from '../assets/stl.jpg'

const fallbackModules = [
  { _id: 'frame', title: 'Frames & Flight', description: 'Understand the structure, motors, weight, and geometry that make a drone stable.', type: 'core' },
  { _id: 'power', title: 'Power & Electronics', description: 'Follow power from battery to board and learn what each electronic layer actually does.', type: 'core' },
  { _id: 'control', title: 'Flight Control', description: 'Turn sensors and software into controlled movement, tuning, and repeatable flight.', type: 'core' },
  { _id: 'vision', title: 'Computer Vision', description: 'Teach machines to see and react using cameras, perception, and practical experiments.', type: 'elective' },
  { _id: 'robotics', title: 'Autonomous Robotics', description: 'Move beyond remote control into navigation, planning, and intelligent systems.', type: 'elective' },
  { _id: 'design', title: 'Design & Fabrication', description: 'Prototype parts, test ideas, and make the machine fit the problem.', type: 'elective' },
]

export default function LearningPage() {
  const [journey, setJourney] = useState(null)
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadJourney() {
      try {
        const [journeyResult, modulesResult] = await Promise.all([
          apiRequest('/journeys/drone-engineering'),
          apiRequest('/journeys/drone-engineering/modules'),
        ])
        setJourney(journeyResult.journey)
        setModules(modulesResult.modules || [])
      } catch (err) {
        setError(err.message || 'Unable to load the live journey.')
      } finally {
        setLoading(false)
      }
    }
    loadJourney()
  }, [])

  const data = modules.length ? modules : fallbackModules
  const coreModules = data.filter((module) => module.type === 'core')
  const electiveModules = data.filter((module) => module.type === 'elective')

  return (
    <main className="mm-page mm-learning-page">
      <section className="mm-page-hero mm-page-hero--learning">
        <span className="mm-shape mm-shape--circle mm-shape--circle-green" aria-hidden />
        <span className="mm-shape mm-shape--cross mm-shape--cross-page" aria-hidden>×</span>
        <Reveal>
          <p className="mm-kicker">Learning / engineering journey</p>
          <h1>{journey?.title || 'Learn to build.'}<br /><em>Build to understand.</em></h1>
          <p className="mm-page-hero__lede">
            {journey?.description || 'Project-based learning for drones, robotics, electronics, programming, and everything that makes a machine actually work.'}
          </p>
          <div className="mm-actions">
            <Link to="/learning/drone-engineering/assessment" className="mm-button mm-button--dark">Find my path <span>→</span></Link>
            <a href="#journey" className="mm-button mm-button--ghost">See the journey <span>↓</span></a>
          </div>
        </Reveal>
        <Reveal className="mm-page-hero__image" delay={100}>
          <img src={kitImage} alt="Drone kit and components" />
        </Reveal>
      </section>

      {error ? <div className="mm-inline-note">Live curriculum unavailable right now — showing the project structure so you can still explore.</div> : null}

      <section id="journey" className="mm-learning-intro mm-container">
        <Reveal className="mm-learning-intro__copy">
          <p className="mm-kicker">The idea</p>
          <h2>You don't need another 40-hour video course.</h2>
          <p>Start with a real machine. Learn only what the machine demands. Keep the useful bits and leave the filler behind.</p>
        </Reveal>
        <Reveal className="mm-learning-intro__visual" delay={100}>
          <img src={buildImage} alt="A learner working with a large drone" loading="lazy" />
          <span className="mm-image-caption">Learning in practice / not just theory</span>
        </Reveal>
      </section>

      <section className="mm-module-section mm-container">
        <Reveal className="mm-section-head">
          <p className="mm-kicker">Core journey</p>
          <h2>From parts to flight.</h2>
          <p>Three foundations give you enough understanding to stop following recipes.</p>
        </Reveal>
        <div className="mm-module-grid">
          {coreModules.map((module, index) => (
            <Reveal as="article" className="mm-module-card" delay={index * 80} key={module._id}>
              <span className="mm-module-number">0{index + 1}</span>
              <div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </div>
              <span className="mm-round-arrow">↗</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mm-learning-strip">
        <div className="mm-container mm-learning-strip__inner">
          <Reveal>
            <p className="mm-kicker">See it. Touch it. Test it.</p>
            <h2>Learning gets better<br /><em>when the work gets real.</em></h2>
          </Reveal>
          <div className="mm-learning-strip__images">
            <Reveal delay={60}><img src={labImage} alt="Builders working together" loading="lazy" /></Reveal>
            <Reveal delay={120}><img src={fpvImage} alt="FPV workbench" loading="lazy" /></Reveal>
          </div>
        </div>
      </section>

      <section className="mm-module-section mm-container">
        <Reveal className="mm-section-head">
          <p className="mm-kicker">Choose your rabbit hole</p>
          <h2>Go deeper when you're ready.</h2>
        </Reveal>
        <div className="mm-module-grid mm-module-grid--three">
          {electiveModules.map((module, index) => (
            <Reveal as="article" className="mm-module-card mm-module-card--soft" delay={index * 70} key={module._id}>
              <span className="mm-module-number">0{index + 1}</span>
              <div><h3>{module.title}</h3><p>{module.description}</p></div>
              <span className="mm-round-arrow">↗</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mm-learning-path">
        <div className="mm-container">
          <Reveal>
            <p className="mm-kicker">Your starting point</p>
            <h2>Already know Python?<br /><em>Skip it.</em></h2>
            <p>New to electronics? Start there. Your route should reflect what you know today, not what a generic syllabus assumes.</p>
            <Link to="/learning/drone-engineering/assessment" className="mm-button mm-button--dark">Find my path <span>→</span></Link>
          </Reveal>
          <Reveal className="mm-learning-path__image" delay={100}>
            <img src={stlImage} alt="Drone design visualization" loading="lazy" />
          </Reveal>
        </div>
      </section>
    </main>
  )
}
