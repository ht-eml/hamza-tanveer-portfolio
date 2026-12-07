import { profile } from '../data/profile'
import { useStore } from '../store'

/** Good old scrollable version — for screen readers, slow devices and the impatient. */
export function Plain() {
  const setPlain = useStore((s) => s.setPlain)
  const l = profile.links
  return (
    <div className="plain">
      <div className="plain-inner">
        <div className="topbar">
          <button className="btn small" onClick={() => setPlain(false)}>
            🐎 Back to the ride
          </button>
        </div>
        <header>
          <img src={profile.photo} alt={profile.name} />
          <div>
            <h1>{profile.name}</h1>
            <p style={{ margin: '4px 0' }}>
              {profile.title} · {profile.tagline}
            </p>
            <p style={{ margin: 0 }}>
              {profile.location} · <a href={`mailto:${l.email}`}>{l.email}</a> · <a href={l.linkedin}>LinkedIn</a> · <a href={l.github}>GitHub</a>
            </p>
          </div>
        </header>

        <h2>About</h2>
        {profile.bio.map((b) => (
          <p key={b}>{b}</p>
        ))}

        <h2>Experience</h2>
        {profile.experience.map((j) => (
          <div className="job" key={j.company}>
            <h4 style={{ margin: 0, fontFamily: 'var(--display)' }}>
              {j.role} · {j.company}
            </h4>
            <div style={{ color: 'var(--ink-2)', fontSize: 13 }}>
              {j.period} · {j.location}
            </div>
            <ul>
              {j.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>{j.stack.join(' · ')}</div>
          </div>
        ))}

        <h2>Projects</h2>
        <div className="grid">
          {profile.projects.map((p) => (
            <div className="card" key={p.slug}>
              <h4>
                {p.title} <small style={{ color: 'var(--ink-2)' }}>· {p.year}</small>
              </h4>
              <p style={{ margin: '0 0 6px', fontSize: 14 }}>{p.summary}</p>
              <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>{p.stack.join(' · ')}</div>
              {p.links?.map((x) => (
                <div key={x.url} style={{ marginTop: 6 }}>
                  <a href={x.url}>{x.label} ↗</a>
                </div>
              ))}
            </div>
          ))}
        </div>

        <h2>Skills</h2>
        <p>{profile.skills.map((s) => s.name).join(' · ')}</p>

        <h2>Education</h2>
        <p>
          <b>{profile.education.degree}</b> — {profile.education.school} ({profile.education.period})
        </p>
        <ul>
          {profile.education.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <h2>Awards & certificates</h2>
        <ul>
          {profile.awards.map((a) => (
            <li key={a.title}>
              <b>{a.title}</b> — {a.org}, {a.date}. {a.note}
            </li>
          ))}
          {profile.certifications.map((c) => (
            <li key={c.title}>
              {c.title} — {c.org}, {c.date}
            </li>
          ))}
        </ul>

        <h2>Recommendations</h2>
        {profile.recommendations.map((r) => (
          <p key={r.name}>
            “{r.text}” — <b>{r.name}</b>, {r.relation}
          </p>
        ))}

        <h2>Contact</h2>
        <p>
          <a href={`mailto:${l.email}`}>{l.email}</a> · <a href={l.whatsapp}>WhatsApp {l.phone}</a> · <a href={l.linkedin}>LinkedIn</a> · <a href={l.github}>GitHub</a> · <a href={l.instagram}>Instagram</a>
        </p>
      </div>
    </div>
  )
}
