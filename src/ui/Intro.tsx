import { profile } from '../data/profile'
import { isTouch, useStore } from '../store'
import { initAudio, yeehaw } from '../audio'

export function Intro() {
  const phase = useStore((s) => s.phase)
  const setPhase = useStore((s) => s.setPhase)
  const setPlain = useStore((s) => s.setPlain)
  if (phase === 'play') return null
  const start = () => {
    initAudio()
    yeehaw()
    setPhase('play')
  }
  return (
    <div className="intro" onClick={phase === 'intro' ? start : undefined}>
      <div className="poster" onClick={(e) => e.stopPropagation()}>
        <div className="wanted">WANTED</div>
        <img className="photo" src={profile.photo} alt={profile.name} />
        <h1>{profile.name}</h1>
        <p className="role">{profile.title}</p>
        <p className="sub">
          {profile.tagline} · {profile.location}
        </p>
        <div className="reward">REWARD: one very good engineer</div>
        {phase === 'loading' ? (
          <div className="loading">Saddling the horse</div>
        ) : (
          <button className="btn" onClick={start}>
            🐎 Saddle up
          </button>
        )}
        {isTouch ? (
          <div className="controls">
            <span>🕹 drag the joystick to ride</span>
            <span>🐎 gallop · ⤴ jump buttons</span>
          </div>
        ) : (
          <div className="controls">
            <span>
              <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ride
            </span>
            <span>
              <kbd>Shift</kbd> gallop
            </span>
            <span>
              <kbd>Space</kbd> jump
            </span>
          </div>
        )}
        <button className="link" onClick={() => setPlain(true)}>
          Just show me the plain version
        </button>
      </div>
    </div>
  )
}
