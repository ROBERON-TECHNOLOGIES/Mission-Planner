import { useRef } from 'react'

export default function HorizontalRail({ children, label = 'Scroll cards' }) {
  const railRef = useRef(null)

  const move = (direction) => {
    railRef.current?.scrollBy({
      left: direction * Math.min(window.innerWidth * 0.82, 980),
      behavior: 'smooth',
    })
  }

  return (
    <div className="mm-rail-shell">
      <div className="mm-rail-controls" aria-label={label}>
        <button type="button" onClick={() => move(-1)} aria-label="Previous slide">←</button>
        <button type="button" onClick={() => move(1)} aria-label="Next slide">→</button>
      </div>
      <div className="mm-rail" ref={railRef}>
        {children}
      </div>
    </div>
  )
}
