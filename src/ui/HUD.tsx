import { useState } from 'react'
import { isTouch, teleports, useStore } from '../store'
import { places, profile, type PlaceId } from '../data/profile'
import { Joystick } from './Joystick'

function zoneName(zone: string | null) {
  if (!zone) return null
  if (zone.startsWith('project:')) {
    const p = profile.projects.find((p) => `project:${p.slug}` === zone)
    return p ? `Wanted: ${p.title}` : 'Wanted board'
  }
  return places[zone as PlaceId]?.name ?? zone
}

export function HUD() {
  const phase = useStore((s) => s.phase)
  const zone = useStore((s) => s.zone)
  const dismissed = useStore((s) => s.dismissed)
  const reopen = useStore((s) => s.reopen)
  const muted = useStore((s) => s.muted)
  const toggleMute = useStore((s) => s.toggleMute)
  const setPlain = useStore((s) => s.setPlain)
  const requestTeleport = useStore((s) => s.requestTeleport)
  const skillsHit = useStore((s) => s.skillsHit)
  const barrels = useStore((s) => s.barrelsKnocked)
  const [menu, setMenu] = useState(false)
  if (phase !== 'play') return null

  const name = zoneName(zone)
  return (
    <div className="ui">
      <div className="hud-top">
        <div className="chip">
          🤠 {profile.name}
          <small>{name ? `📍 ${name}` : places.start.hint}</small>
        </div>
        <div className="hud-right">
          <div className="menu">
            <button className="hud-btn" onClick={() => setMenu((m) => !m)}>
              🗺 Places
            </button>
            {menu && (
              <div className="menu-list" onMouseLeave={() => setMenu(false)}>
                {(Object.keys(places) as PlaceId[]).map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      requestTeleport(teleports[id])
                      setMenu(false)
                    }}
                  >
                    {places[id].name} <span>{places[id].hint}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="hud-btn" onClick={toggleMute} title="Sound (M)">
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="hud-btn" onClick={() => setPlain(true)} title="Plain text version">
            📜 Plain
          </button>
        </div>
      </div>

      {zone === 'skills' && (
        <div className="counter">
          🍾 {skillsHit.length} / {profile.skills.length} skills shot
          <small>gallop through the bottles</small>
        </div>
      )}
      {zone !== 'skills' && barrels > 0 && barrels < 4 && zone === 'about' && (
        <div className="counter">
          🛢 {barrels} barrel{barrels > 1 ? 's' : ''} down
        </div>
      )}

      {zone && dismissed === zone && (
        <div className="toast">
          <b>📍 {name}</b>
          <button className="btn small" onClick={reopen}>
            Open (E)
          </button>
        </div>
      )}

      {isTouch ? (
        <Joystick />
      ) : (
        <div className="hud-bottom">
          <span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> ride
          </span>
          <span>
            <kbd>Shift</kbd> gallop
          </span>
          <span>
            <kbd>Space</kbd> jump
          </span>
          <span>
            <kbd>R</kbd> reset
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </div>
      )}
    </div>
  )
}
