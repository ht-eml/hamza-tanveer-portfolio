import { useRef, useState } from 'react'
import { input } from '../store'

export function Joystick() {
  const pad = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [gallop, setGallop] = useState(false)
  const R = 46

  const update = (e: React.PointerEvent) => {
    const el = pad.current
    if (!el) return
    const r = el.getBoundingClientRect()
    let dx = e.clientX - (r.left + r.width / 2)
    let dy = e.clientY - (r.top + r.height / 2)
    const len = Math.hypot(dx, dy)
    if (len > R) {
      dx = (dx / len) * R
      dy = (dy / len) * R
    }
    setKnob({ x: dx, y: dy })
    input.joy.x = dx / R
    input.joy.y = dy / R
  }
  const release = () => {
    setKnob({ x: 0, y: 0 })
    input.joy.x = 0
    input.joy.y = 0
  }

  return (
    <>
      <div
        ref={pad}
        className="joy"
        onPointerDown={(e) => {
          ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
          update(e)
        }}
        onPointerMove={(e) => e.buttons && update(e)}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div className="knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <div className="touch-btns">
        <button
          className="touch-btn"
          onPointerDown={() => {
            input.jump = true
          }}
        >
          JUMP
        </button>
        <button
          className={`touch-btn ${gallop ? 'on' : ''}`}
          onPointerDown={() => {
            setGallop(true)
            input.gallop = true
          }}
          onPointerUp={() => {
            setGallop(false)
            input.gallop = false
          }}
          onPointerCancel={() => {
            setGallop(false)
            input.gallop = false
          }}
        >
          GALLOP
        </button>
      </div>
    </>
  )
}
