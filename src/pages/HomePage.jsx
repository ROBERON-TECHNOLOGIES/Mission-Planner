import { Link } from 'react-router-dom'
import DroneAssembly from '../components/DroneAssembly'
import HorizontalRail from '../components/HorizontalRail'
import Reveal from '../components/Reveal'
import droneFlight from '../assets/drone-flight-CnEcXvA4.jpg'
import communityImage from '../assets/community-Acq8PKG-.jpg'
import droneKit from '../assets/drone-kit-DMS6hp7q.jpg'
import buildImage from '../assets/build.jpg'
import buildImageTwo from '../assets/build2.jpg'
import workshopImage from '../assets/lab.jpg'


const workshops = [
  { index: '01', title: 'Upcoming workshops', meta: 'Build together. In person.', image: workshopImage },
  { index: '02', title: 'College + industrial', meta: 'Workshops / Programs', image: communityImage },
  { index: '03', title: 'School + faculty', meta: 'Learning / Events', image: droneKit },
]

export default function HomePage() {
  return (
    <main className="mm-home mm-home--composition">
      {/* The animation is intentionally the first thing after navigation. */}
      <section
        className="mm-home__assembly mm-home__assembly--first"
        aria-label="Drone assembly animation"
      >
        <DroneAssembly />
      </section>

      {/* HERO — one large statement with small supporting geometry. */}
      <section className="mm-composition mm-hero-composition">
        <span className="mm-composition__shape mm-composition__shape--olive" aria-hidden />
        <span className="mm-composition__shape mm-composition__shape--cross" aria-hidden>×</span>
        <div className="mm-composition__hero-label">ROBOTICS / EDUCATION / IMPACT</div>
        <Reveal className="mm-hero-composition__title">
          <h1>UNLEARN<br /><em>BORING.</em></h1>
        </Reveal>
        <Reveal className="mm-hero-composition__note" delay={80}>
          <span className="mm-index">01</span>
          <p>Build something<br />that moves.</p>
          <Link to="/build" className="mm-round-link" aria-label="Start building">↗</Link>
        </Reveal>
        <div className="mm-hero-composition__line" aria-hidden />
      </section>

      {/* TRUSTED / ECOSYSTEM STRIP — uneven capsules inspired by the reference composition. */}
      <section className="mm-trust-strip" aria-label="Missing Manual ecosystem">
        <div className="mm-trust-strip__label">BUILT AROUND</div>
        <div className="mm-trust-strip__rail">
          <div className="mm-trust-pill mm-trust-pill--wide"><span>UNIVERSITY</span><strong>NETWORK</strong></div>
          <div className="mm-trust-pill mm-trust-pill--soft"><span>ROBOTICS</span><strong>LABS</strong></div>
          <div className="mm-trust-pill mm-trust-pill--angled"><span>INDUSTRY</span><strong>PARTNERS</strong></div>
          <div className="mm-trust-pill mm-trust-pill--cut"><span>MAKER</span><strong>COMMUNITIES</strong></div>
          <div className="mm-trust-pill mm-trust-pill--round"><span>TECH</span><strong>PROGRAMS</strong></div>
        </div>
      </section>

      {/* MANIFESTO + CAPABILITIES — deliberately one composition, not four cards. */}
      <section className="mm-composition mm-build-composition mm-container">
        <div className="mm-build-composition__intro">
          <p className="mm-kicker">The manifesto</p>
          <h2>You don't need<br />another <em>course.</em></h2>
          <p>You need something to build.</p>
        </div>

        <div className="mm-build-composition__visual" aria-label="What Missing Manual builds">
          <div className="mm-build-block mm-build-block--drone">
            <span className="mm-build-block__index">01</span>
            <span>Drones</span>
            <small>assemble → fly</small>
          </div>
          <div className="mm-build-block mm-build-block--robot">
            <img src={droneKit} alt="Robotics build" loading="lazy" />
            <span>Robots</span>
          </div>
          <div className="mm-build-block mm-build-block--systems">
            <span className="mm-build-block__symbol">+</span>
            <span>Smart systems</span>
            <small>Embedded · AI + CV · ROS · Automation</small>
          </div>
          <span className="mm-composition__shape mm-composition__shape--dot" aria-hidden />
          <span className="mm-composition__shape mm-composition__shape--diamond" aria-hidden />
        </div>
      </section>

      {/* LEARN — two gateways share one composition and one brand. */}
      <section className="mm-composition mm-learn-composition mm-container">
        <div className="mm-learn-composition__head">
          <div>
            <p className="mm-kicker">Learn</p>
            <h2>Build your<br /><em>way in.</em></h2>
          </div>
          <p>Choose the path that fits you.</p>
        </div>

        <div className="mm-gateway-composition">
          <Reveal as="article" className="mm-gateway-panel mm-gateway-panel--kids">
            <span className="mm-index">01 / KIDS</span>
            <div>
              <h3>Learn by<br /><em>playing.</em></h3>
              <p>Make, experiment, and discover how things move, sense, and think.</p>
              <small>Discover → Make → Experiment → Build → Share</small>
            </div>
            <Link to="/learning" className="mm-round-link">↗</Link>
          </Reveal>

          <Reveal as="article" className="mm-gateway-panel mm-gateway-panel--adults" delay={100}>
            <span className="mm-index">02 / ADULTS</span>
            <div>
              <h3>Build with<br /><em>purpose.</em></h3>
              <p>Practical engineering pathways for students, professionals, and serious builders.</p>
              <small>New → Upskill → Build → Specialize → Advanced</small>
            </div>
            <Link to="/learning" className="mm-round-link">↗</Link>
          </Reveal>
          <span className="mm-gateway-composition__marker" aria-hidden>×</span>
        </div>
      </section>

      {/* METHOD — compact clipped text loop. */}
      <section className="mm-method-loop" aria-label="Learning method: Learn, Build, Test, Complete, Collaborate">
        <div className="mm-method-loop__viewport">
          <div className="mm-method-loop__track">
            {[0, 1].map((copy) => (
              <div className="mm-method-loop__set" aria-hidden={copy === 1} key={copy}>
                {['LEARN', 'BUILD', 'TEST', 'COMPLETE', 'COLLABORATE'].map((step) => (
                  <span className="mm-method-loop__item" key={`${copy}-${step}`}>{step}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AMBIENT INFINITE LOOP — stays in place while the visual strip loops forever. */}
      <section className="mm-infinite-loop" aria-label="Moving build imagery">
        <div className="mm-infinite-loop__label">
          <span>FIELD NOTES</span>
          <span>BUILD / TEST / REPEAT</span>
        </div>
        <div className="mm-infinite-loop__row mm-infinite-loop__row--forward">
          <div className="mm-infinite-loop__track">
            {[droneFlight, buildImage, communityImage, droneKit, buildImageTwo, workshopImage, droneFlight, buildImage, communityImage, droneKit, buildImageTwo, workshopImage].map((image, index) => (
              <div className="mm-infinite-loop__tile" key={`forward-${index}`}>
                <img src={image} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
        <div className="mm-infinite-loop__row mm-infinite-loop__row--reverse">
          <div className="mm-infinite-loop__track">
            {[communityImage, droneKit, buildImageTwo, droneFlight, workshopImage, buildImage, communityImage, droneKit, buildImageTwo, droneFlight, workshopImage, buildImage].map((image, index) => (
              <div className="mm-infinite-loop__tile" key={`reverse-${index}`}>
                <img src={image} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED BUILD — product-style composition. */}
      <section className="mm-composition mm-feature-composition mm-container">
        <div className="mm-feature-composition__meta">
          <p className="mm-kicker">Featured build</p>
          <span className="mm-index">DRONE ASSEMBLY FUNDAMENTALS</span>
          <h2>See how the<br /><em>machine comes together.</em></h2>
          <Link to="/build" className="mm-text-link">Open the build <span>→</span></Link>
        </div>
        <div className="mm-feature-composition__image">
          <img src={droneFlight} alt="Drone in flight" loading="lazy" />
          <span className="mm-feature-composition__caption">HARDWARE → SOFTWARE → OUTCOME</span>
        </div>
        <span className="mm-composition__shape mm-composition__shape--square" aria-hidden />
      </section>

      {/* COMMUNITY — asymmetric image + activity composition. */}
      <section className="mm-composition mm-community-composition mm-container">
        <div className="mm-community-composition__image">
          <img src={communityImage} alt="Builders working together" loading="lazy" />
        </div>
        <div className="mm-community-composition__copy">
          <p className="mm-kicker">Community</p>
          <h2>Find your<br /><em>people.</em></h2>
          <p>Join people who would rather build something than scroll.</p>
          <Link to="/community" className="mm-text-link">Join the community <span>→</span></Link>
        </div>
        <div className="mm-community-composition__activity">
          <span>CHALLENGES</span>
          <span>COMPETITIONS</span>
          <span>EVENTS</span>
        </div>
        <span className="mm-composition__shape mm-composition__shape--circle" aria-hidden />
      </section>

      {/* WORKSHOPS — horizontally told, but each item remains a single composition. */}
      <section className="mm-composition mm-workshops-composition">
        <div className="mm-container">
          <div className="mm-workshops-composition__head">
            <div>
              <p className="mm-kicker">Community activity</p>
              <h2>Build together.<br /><em>In person.</em></h2>
            </div>
            <span className="mm-index">WORKSHOPS / PROGRAMS / EVENTS</span>
          </div>
        </div>
        <HorizontalRail label="Workshop stories">
          {workshops.map((item) => (
            <article className="mm-workshop-slide" key={item.title}>
              <div className="mm-workshop-slide__image"><img src={item.image} alt="" loading="lazy" /></div>
              <div className="mm-workshop-slide__copy">
                <span className="mm-index">{item.index}</span>
                <p className="mm-kicker">{item.meta}</p>
                <h3>{item.title}</h3>
                <Link to="/community" className="mm-text-link">Explore <span>→</span></Link>
              </div>
            </article>
          ))}
        </HorizontalRail>
      </section>

      {/* PROOF — deliberately offset rather than a standard split card. */}
      <section className="mm-composition mm-proof-composition mm-container">
        <div className="mm-proof-composition__copy">
          <p className="mm-kicker">Proof</p>
          <h2>Builds.<br /><em>Mentors.</em><br />Partners.</h2>
          <p>Real projects, real people, and real outcomes make the ecosystem credible.</p>
          <Link to="/build" className="mm-button mm-button--dark">See the proof <span>→</span></Link>
        </div>
        <div className="mm-proof-composition__image">
          <img src={droneFlight} alt="Drone flying outdoors" loading="lazy" />
          <span>REAL-WORLD PROOF</span>
        </div>
        <span className="mm-composition__shape mm-composition__shape--lilac" aria-hidden />
      </section>

      {/* FINAL CTA */}
      <section className="mm-composition mm-home__final mm-home__final--minimal">
        <span className="mm-composition__shape mm-composition__shape--olive mm-final-shape-a" aria-hidden />
        <span className="mm-composition__shape mm-composition__shape--cross mm-final-shape-b" aria-hidden>×</span>
        <Reveal>
          <p className="mm-kicker">Missing Manual</p>
          <h2>Stop scrolling.<br /><em>Start building.</em></h2>
          <Link to="/build" className="mm-button mm-button--dark">Start building <span>→</span></Link>
        </Reveal>
      </section>
    </main>
  )
}
