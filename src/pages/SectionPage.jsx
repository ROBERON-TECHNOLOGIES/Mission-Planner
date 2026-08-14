import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import Reveal from '../components/Reveal'
import kitImage from '../assets/kit.png'
import assembledImage from '../assets/assembled.png'
import buildImage from '../assets/build2.jpg'
import workshopImage from '../assets/build.jpg'
import droneKitImage from '../assets/drone-kit-DMS6hp7q.jpg'
import communityImage from '../assets/community-Acq8PKG-.jpg'
import communityImage2 from '../assets/community-Acq8PKG- (1).jpg'
import labImage from '../assets/lab.jpg'
import aboutImage1 from '../assets/about us/image1.jpg'
import aboutImage2 from '../assets/about us/image2.jpg'
import aboutImage3 from '../assets/about us/image3.jpg'
import aboutImage4 from '../assets/about us/image4.jpg'
import selfImage from '../assets/self.jpg'
import droneFlightImage from '../assets/drone-flight-CnEcXvA4.jpg'

function BuildPage() {
  const products = [
    [kitImage, 'Complete build kit', 'Start with the whole system and learn why every part exists.', '$149'],
    [assembledImage, 'Ready-to-fly build', 'A finished reference machine for understanding the destination.', '$599'],
    [droneKitImage, 'Parts & tools', 'The practical pieces for your next experiment.', 'Build your own'],
  ]

  const projects = [
    { index: '01', title: 'Drone Builds', meta: 'Hardware / Flight', image: droneFlightImage, note: 'From assembly to flight.' },
    { index: '02', title: 'Hands-on Systems', meta: 'Build / Test', image: buildImage, note: 'Build, test, iterate.' },
    { index: '03', title: 'Experimental Builds', meta: 'Prototype / Iterate', image: workshopImage, note: 'Turn ideas into working things.' },
  ]

  return (
    <main className="mm-page">
      <section className="mm-page-hero mm-page-hero--build">
        <Reveal>
          <p className="mm-kicker">Build / hardware</p>
          <h1>Put the parts<br /><em>in your hands.</em></h1>
          <p className="mm-page-hero__lede">Project-ready kits, components, and build references for people who want to understand what they're making.</p>
          <Link to="/learning" className="mm-button mm-button--dark">Learn before you build <span>→</span></Link>
        </Reveal>
        <Reveal className="mm-page-hero__image mm-page-hero__image--large" delay={100}>
          <img src={kitImage} alt="Drone kit with components and tools" />
        </Reveal>
      </section>

      <section className="mm-container mm-feature-banner">
        <Reveal className="mm-feature-banner__image"><img src={buildImage} alt="Hands-on drone electronics work" /></Reveal>
        <Reveal className="mm-feature-banner__copy" delay={80}>
          <p className="mm-kicker">Build philosophy</p>
          <h2>Don't buy a box.<br /><em>Buy a project.</em></h2>
          <p>Every component should give you a reason to learn something. Assemble it, break it, understand it, improve it.</p>
          <Link to="/learning" className="mm-text-link">See the learning path <span>→</span></Link>
        </Reveal>
      </section>

      <section className="mm-composition mm-projects-composition mm-build-projects">
        <div className="mm-container">
          <div className="mm-projects-composition__head">
            <div>
              <p className="mm-kicker">Build / projects</p>
              <h2>Real builds.<br /><em>Not just lessons.</em></h2>
            </div>
            <span className="mm-index">PROJECTS / 03</span>
          </div>
        </div>
        <HorizontalRail label="Project stories">
          {projects.map((project) => (
            <article className="mm-story-slide" key={project.title}>
              <div className="mm-story-slide__image">
                <img src={project.image} alt={project.title} loading="lazy" />
              </div>
              <div className="mm-story-slide__copy">
                <span className="mm-index">{project.index} / {project.meta}</span>
                <h3>{project.title}</h3>
                <p>{project.note}</p>
                <Link to="/build" className="mm-round-link" aria-label={`Open ${project.title}`}>↗</Link>
              </div>
            </article>
          ))}
        </HorizontalRail>
      </section>

      <section className="mm-container mm-products">
        <Reveal className="mm-section-head">
          <p className="mm-kicker">The shelf</p>
          <h2>Start where it makes sense.</h2>
        </Reveal>
        <div className="mm-card-grid mm-card-grid--three">
          {products.map(([image, title, copy, price], index) => (
            <Reveal as="article" className="mm-product-card" delay={index * 80} key={title}>
              <div className="mm-product-card__image"><img src={image} alt="" loading="lazy" /></div>
              <div className="mm-product-card__body">
                <p className="mm-mini">0{index + 1} / BUILD</p>
                <h3>{title}</h3>
                <p>{copy}</p>
                <div className="mm-card-bottom"><strong>{price}</strong><span className="mm-round-arrow">↗</span></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mm-build-gallery mm-container">
        <Reveal><img className="mm-build-gallery__large" src={workshopImage} alt="Learner working on a drone" loading="lazy" /></Reveal>
        <Reveal delay={80}><img src={droneKitImage} alt="Drone parts laid out for a build" loading="lazy" /></Reveal>
        <Reveal delay={140}><img src={assembledImage} alt="Completed drone" loading="lazy" /></Reveal>
      </section>
    </main>
  )
}

function CommunityPage() {
  const moments = [
    [communityImage2, 'Share the breakthrough', 'A first flight, a fixed wobble, a board that finally powers up.'],
    [labImage, 'Build beside people', 'The fastest way to get unstuck is often another person looking at the same thing.'],
    [aboutImage3, 'Make room for beginners', 'Nobody starts knowing what every wire does. That is the point.'],
  ]

  return (
    <main className="mm-page">
      <section className="mm-page-hero mm-page-hero--community">
        <Reveal>
          <p className="mm-kicker">Community / builders</p>
          <h1>Make progress<br /><em>together.</em></h1>
          <p className="mm-page-hero__lede">A room for half-finished projects, stubborn bugs, useful questions, and the people who keep showing up.</p>
          <a href="#community" className="mm-button mm-button--dark">See the room <span>↓</span></a>
        </Reveal>
        <Reveal className="mm-page-hero__image" delay={100}><img src={communityImage} alt="Builders working together" /></Reveal>
      </section>

      <section id="community" className="mm-container mm-community-intro">
        <Reveal className="mm-community-intro__copy">
          <p className="mm-kicker">The room matters</p>
          <h2>Build alone.<br /><em>Learn together.</em></h2>
          <p>Show your work, ask the embarrassing question, compare the wiring, and celebrate the tiny win. Community is part of the curriculum.</p>
        </Reveal>
        <Reveal className="mm-community-intro__image" delay={100}><img src={communityImage2} alt="Students collaborating on robotics" /></Reveal>
      </section>

      <section className="mm-container mm-moment-grid">
        {moments.map(([image, title, copy], index) => (
          <Reveal as="article" className="mm-moment" delay={index * 80} key={title}>
            <div><img src={image} alt="" loading="lazy" /></div>
            <p className="mm-mini">0{index + 1}</p>
            <h3>{title}</h3>
            <p>{copy}</p>
          </Reveal>
        ))}
      </section>

      <section className="mm-community-banner">
        <div className="mm-container">
          <Reveal>
            <p className="mm-kicker">Project showcase</p>
            <h2>Show the work.<br /><em>Help someone start.</em></h2>
            <Link to="/contact" className="mm-button mm-button--dark">Join the conversation <span>→</span></Link>
          </Reveal>
          <Reveal className="mm-community-banner__image" delay={100}><img src={aboutImage1} alt="Hands-on robotics workshop" /></Reveal>
        </div>
      </section>
    </main>
  )
}

function AboutPage() {
  return (
    <main className="mm-page">
      <section className="mm-page-hero mm-page-hero--about">
        <Reveal>
          <p className="mm-kicker">About / Missing Manual</p>
          <h1>Less passive.<br /><em>More capable.</em></h1>
          <p className="mm-page-hero__lede">Missing Manual is built around a simple idea: engineering becomes exciting when you can touch the thing you're learning about.</p>
        </Reveal>
        <Reveal className="mm-page-hero__image mm-page-hero__image--about" delay={100}><img src={aboutImage2} alt="Builders working together on a drone" /></Reveal>
      </section>

      <section className="mm-container mm-about-story">
        <Reveal className="mm-about-story__copy">
          <p className="mm-kicker">Why it exists</p>
          <h2>We wanted an escape from <em>boring.</em></h2>
          <p>Not another library of content. Not another dashboard full of progress bars. A place where learning has consequences: a machine moves, a circuit works, a design fails, and you understand why.</p>
        </Reveal>
        <Reveal className="mm-about-story__image" delay={100}><img src={selfImage} alt="A learner working on a technical build" /></Reveal>
      </section>

      <section className="mm-container mm-about-collage">
        <Reveal><img src={aboutImage1} alt="Hands-on robotics activity" /></Reveal>
        <Reveal delay={80}><img src={aboutImage3} alt="Students collaborating on robotics" /></Reveal>
        <Reveal delay={140}><img src={aboutImage4} alt="A builder working at a bench" /></Reveal>
      </section>

      <section className="mm-about-values">
        <div className="mm-container">
          <Reveal className="mm-section-head">
            <p className="mm-kicker">What we believe</p>
            <h2>Make the work<br /><em>the teacher.</em></h2>
          </Reveal>
          <div className="mm-value-grid">
            {[
              ['01', 'Curiosity over credentials', 'You do not need permission to start learning.'],
              ['02', 'Useful mistakes', 'A failed test is often a better teacher than a perfect tutorial.'],
              ['03', 'Real objects', 'Machines make abstract ideas impossible to ignore.'],
              ['04', 'People matter', 'Good builders help other builders move forward.'],
            ].map(([num, title, copy], index) => (
              <Reveal as="article" className="mm-value" delay={index * 60} key={num}>
                <span>{num}</span><h3>{title}</h3><p>{copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', phone: '', message: '' })
  const [status, setStatus] = useState('')

  const submitContact = async (event) => {
    event.preventDefault()
    setStatus('')
    try {
      const result = await apiRequest('/contact', { method: 'POST', body: JSON.stringify(form) })
      setStatus(result.message)
      setForm({ name: '', email: '', subject: '', phone: '', message: '' })
    } catch (error) {
      setStatus(error.message)
    }
  }

  return (
    <main className="mm-page mm-contact-page">
      <section className="mm-page-hero mm-page-hero--contact">
        <Reveal>
          <p className="mm-kicker">Contact</p>
          <h1>Have a missing<br /><em>piece?</em></h1>
          <p className="mm-page-hero__lede">Tell us what you are building, where you are stuck, or what you want to build next.</p>
        </Reveal>
        <Reveal className="mm-contact-card" delay={100}>
          <form onSubmit={submitContact}>
            <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>Subject<input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
            <label>Message<textarea required rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            <button className="mm-button mm-button--dark" type="submit">Send message <span>→</span></button>
            {status ? <p className="mm-form-status">{status}</p> : null}
          </form>
        </Reveal>
      </section>
    </main>
  )
}

export default function SectionPage({ title }) {
  if (title === 'Build') return <BuildPage />
  if (title === 'Community') return <CommunityPage />
  if (title === 'About') return <AboutPage />
  return <ContactPage />
}
