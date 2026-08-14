import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import frameImg from '../assets/frame.png'
import pdbImg from '../assets/pdb.png'
import escImg from '../assets/esc.png'
import motorImg from '../assets/motor.png'
import gpsImg from '../assets/gps.png'

gsap.registerPlugin(ScrollTrigger)

/* ── Motor mount positions ──
   Derived from the frame.png arm-tip pad centers.
   Frame image occupies 100 % of the stage, so these
   percentages map directly to the stage container.    */
const MOTORS = [
  { id: 'fl', x: '14%', y: '13.6%' },
  { id: 'fr', x: '86%', y: '13.6%' },
  { id: 'bl', x: '14%', y: '86.4%' },
  { id: 'br', x: '86%', y: '86.4%' },
]

const ESCS = [
  { id: 'fl', x: '27%', y: '27%', rotation: -135 },
  { id: 'fr', x: '73%', y: '27%', rotation: -45 },
  { id: 'bl', x: '28%', y: '73%', rotation: 135 },
  { id: 'br', x: '73%', y: '73%', rotation: 45 },
]

function Propeller() {
  return (
    <svg className="drone-prop" viewBox="0 0 100 100" aria-hidden>
      <g className="drone-prop__blades">
        <ellipse cx="50" cy="22" rx="10" ry="28" />
        <ellipse cx="50" cy="78" rx="10" ry="28" />
        <ellipse cx="22" cy="50" rx="28" ry="10" />
        <ellipse cx="78" cy="50" rx="28" ry="10" />
      </g>
      <circle className="drone-prop__hub" cx="50" cy="50" r="8" />
    </svg>
  )
}

export default function DroneAssembly() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      const stage = stageRef.current
      if (!section || !stage) return

      const frame = stage.querySelector('[data-part="frame"]')
      const esc = gsap.utils.toArray(stage.querySelectorAll('[data-part="esc"]'))
      const pdb = stage.querySelector('[data-part="pdb"]')
      const motors = gsap.utils.toArray(stage.querySelectorAll('[data-part="motor"]'))
      const gps = stage.querySelector('[data-part="gps"]')
      const props = gsap.utils.toArray(stage.querySelectorAll('[data-part="prop"]'))
      const slogan = stage.querySelector('[data-part="slogan"]')
      const allParts = [frame, ...esc, pdb, gps, ...motors, ...props]

      // All pieces stay anchored to their real mounting coordinates.
      // The animation only uses small offsets before settling into place.
      gsap.set(allParts, { autoAlpha: 0 })
      gsap.set(frame, { scale: 0.88, y: 26 })
      gsap.set(esc, { scale: 0.72, y: -34 })
      gsap.set(pdb, { scale: 0.72, y: -42 })
      gsap.set(motors, { scale: 0.62, y: -34 })
      gsap.set(gps, { scale: 0.62, y: -30 })
      gsap.set(props, { scale: 0.28, y: -26, rotate: -35 })
      if (slogan) gsap.set(slogan, { autoAlpha: 1, y: 0, scale: 1 })

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(allParts, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
        })
        if (slogan) gsap.set(slogan, { autoAlpha: 0 })
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=300%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          onUpdate: (self) => {
            const progress = self.progress
            stage.classList.toggle('is-spinning', progress > 0.82)
            if (slogan) {
              gsap.set(slogan, {
                autoAlpha: Math.max(0, 1 - progress / 0.42),
                y: progress * -10,
                scale: 1 - progress * 0.04,
              })
            }
          },
        },
      })

      /* ── Animation sequence ── */
      tl.to({}, { duration: 0.3 })
        .to(frame, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1.1,
          ease: 'power3.out',
        })
        .to(esc, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
        }, '-=0.18')
        .to(pdb, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: 'power3.out',
        }, '-=0.2')
        .to(motors, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: 'back.out(1.35)',
        }, '-=0.12')
        .to(gps, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: 'power3.out',
        }, '-=0.18')
        .to(props, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotate: 0,
          duration: 0.8,
          stagger: 0.07,
          ease: 'back.out(1.45)',
        }, '-=0.16')
        .to({}, { duration: 1 })

    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className="drone-assembly"
      aria-label="Interactive drone assembly animation"
    >
      <div className="drone-assembly__viewport">
        <div ref={stageRef} className="drone-assembly__stage">
          <div className="drone-assembly__glow" aria-hidden />
          <div className="drone-assembly__canvas">
            <div data-part="slogan" className="drone-assembly__slogan">
              Unlearn Boring
            </div>

            <div className="drone-slot drone-slot--frame">
              <img data-part="frame" src={frameImg} alt="" />
            </div>

            {ESCS.map((esc) => (
              <div
                key={`esc-${esc.id}`}
                className="drone-slot drone-slot--esc"
                style={{ left: esc.x, top: esc.y, '--esc-rotation': `${esc.rotation}deg` }}
              >
                <img data-part="esc" src={escImg} alt="" />
              </div>
            ))}

            <div className="drone-slot drone-slot--pdb">
              <img data-part="pdb" src={pdbImg} alt="" />
            </div>

            {MOTORS.map((motor) => (
              <div
                key={motor.id}
                className="drone-slot drone-slot--motor"
                style={{ left: motor.x, top: motor.y }}
              >
                <img data-part="motor" src={motorImg} alt="" />
              </div>
            ))}

            <div className="drone-slot drone-slot--gps">
              <img data-part="gps" src={gpsImg} alt="" />
            </div>

            {MOTORS.map((motor) => (
              <div
                key={`prop-${motor.id}`}
                className={`drone-slot drone-slot--prop drone-slot--prop-${motor.id}`}
                style={{ left: motor.x, top: motor.y }}
                aria-hidden
              >
                <div data-part="prop" className="drone-prop-anim">
                  <Propeller />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
