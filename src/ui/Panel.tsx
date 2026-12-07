import { ageFrom, places, profile, type PlaceId, type Project } from '../data/profile'
import { useStore } from '../store'

function Tags({ items, hit }: { items: string[]; hit?: string[] }) {
  return (
    <div className="tags">
      {items.map((t) => (
        <span key={t} className={`tag ${hit?.includes(t) ? 'hit' : ''}`}>
          {hit?.includes(t) ? '✓ ' : ''}
          {t}
        </span>
      ))}
    </div>
  )
}

function About() {
  return (
    <>
      <p className="eyebrow">Pull up a stool, partner.</p>
      <h2>{profile.name}</h2>
      <div className="photo-row">
        <img src={profile.photo} alt={profile.name} />
        <div>
          <p style={{ marginTop: 0 }}>{profile.bio[0]}</p>
          <p>{profile.bio[1]}</p>
        </div>
      </div>
      <p>{profile.bio[2]}</p>
      <div className="stats">
        {profile.stats.map((s) => (
          <div className="stat" key={s.label}>
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className="facts">
        {profile.facts.map((f) => (
          <div key={f.label}>
            <b>{f.label}</b>
            {f.value}
          </div>
        ))}
        <div>
          <b>Age</b>
          {ageFrom(profile.birthday)} · born 27 March 1997
        </div>
      </div>
    </>
  )
}

function Experience() {
  return (
    <>
      <p className="eyebrow">Every badge I have worn.</p>
      <h2>Experience</h2>
      {profile.experience.map((j) => (
        <div className="job" key={j.company}>
          <h4>
            {j.role} · {j.company}
          </h4>
          <div className="meta">
            {j.period} · {j.location}
          </div>
          <ul>
            {j.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <Tags items={j.stack} />
        </div>
      ))}
    </>
  )
}

function Education() {
  const e = profile.education
  return (
    <>
      <p className="eyebrow">Where I learned my letters.</p>
      <h2>{e.degree}</h2>
      <div className="meta" style={{ fontSize: 13, color: 'var(--ink-2)' }}>
        {e.school} · {e.period}
      </div>
      <ul>
        {e.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </>
  )
}

function Skills() {
  const hit = useStore((s) => s.skillsHit)
  const groups = Array.from(new Set(profile.skills.map((s) => s.group)))
  return (
    <>
      <p className="eyebrow">Gallop through the bottles to shoot them.</p>
      <h2>
        Skills — {hit.length}/{profile.skills.length}
      </h2>
      {groups.map((g) => (
        <div key={g}>
          <h3>{g}</h3>
          <Tags items={profile.skills.filter((s) => s.group === g).map((s) => s.name)} hit={hit} />
        </div>
      ))}
      {hit.length === profile.skills.length && (
        <p style={{ marginTop: 16 }}>
          🏆 <b>Sharpshooter.</b> You shot every bottle. Now go read the wanted posters.
        </p>
      )}
    </>
  )
}

function Awards() {
  return (
    <>
      <p className="eyebrow">What's in the vault.</p>
      <h2>Awards</h2>
      {profile.awards.map((a) => (
        <div className="award" key={a.title}>
          <b>🏅 {a.title}</b>
          {a.org} · {a.date}
          <br />
          <small>{a.note}</small>
        </div>
      ))}
      <h3>Certificates</h3>
      {profile.certifications.map((c) => (
        <div className="cert" key={c.title}>
          <div>
            {c.title} <span>· {c.org}</span>
          </div>
          <span>{c.date}</span>
        </div>
      ))}
    </>
  )
}

function Campfire() {
  return (
    <>
      <p className="eyebrow">Tales from the trail.</p>
      <h2>What folks say</h2>
      {profile.recommendations.map((r) => (
        <div key={r.name}>
          <p className="quote">“{r.text}”</p>
          <div className="who">
            — {r.name}, {r.relation}
          </div>
        </div>
      ))}
      <a className="btn small" href={profile.links.linkedin} target="_blank" rel="noreferrer">
        Read them on LinkedIn ↗
      </a>
    </>
  )
}

function Contact() {
  const l = profile.links
  return (
    <>
      <p className="eyebrow">Send a wire. I answer fast.</p>
      <h2>Contact</h2>
      <p>{profile.availability}. Lahore time, but my inbox is open round the clock.</p>
      <ul className="contact-list">
        <li>
          <a href={`mailto:${l.email}`}>
            ✉️ {l.email} <span>email</span>
          </a>
        </li>
        <li>
          <a href={l.linkedin} target="_blank" rel="noreferrer">
            💼 /in/hamzatanveer010 <span>LinkedIn</span>
          </a>
        </li>
        <li>
          <a href={l.github} target="_blank" rel="noreferrer">
            🐙 /ht-eml <span>GitHub</span>
          </a>
        </li>
        <li>
          <a href={l.whatsapp} target="_blank" rel="noreferrer">
            📱 {l.phone} <span>WhatsApp</span>
          </a>
        </li>
        <li>
          <a href={l.instagram} target="_blank" rel="noreferrer">
            📷 @hamzatanvveer <span>Instagram</span>
          </a>
        </li>
      </ul>
    </>
  )
}

function ProjectView({ p }: { p: Project }) {
  return (
    <>
      <p className="eyebrow">
        Wanted — {p.wanted.toLowerCase()} · {p.year}
      </p>
      <h2>{p.title}</h2>
      <p>{p.summary}</p>
      <ul>
        {p.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <Tags items={p.stack} />
      {p.images && (
        <div className="gallery">
          {p.images.map((src, i) => (
            <img key={src} src={src} alt="" className={i === 0 ? 'wide' : ''} loading="lazy" />
          ))}
        </div>
      )}
      {p.links && (
        <div className="links">
          {p.links.map((l) => (
            <a key={l.url} className="btn small" href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </>
  )
}

export function Panel() {
  const zone = useStore((s) => s.zone)
  const dismissed = useStore((s) => s.dismissed)
  const dismiss = useStore((s) => s.dismiss)
  const phase = useStore((s) => s.phase)
  if (phase !== 'play' || !zone || dismissed === zone) return null

  let body: React.ReactNode = null
  if (zone.startsWith('project:')) {
    const p = profile.projects.find((p) => `project:${p.slug}` === zone)
    body = p ? <ProjectView p={p} /> : null
  } else {
    const id = zone as PlaceId
    body = { about: <About />, experience: <Experience />, education: <Education />, skills: <Skills />, awards: <Awards />, campfire: <Campfire />, contact: <Contact />, start: null, projects: null }[id]
  }
  if (!body) return null
  return (
    <div className="panel" key={zone}>
      <button className="close" onClick={dismiss} title="Close (Esc)">
        ✕
      </button>
      {body}
      <hr className="rule" />
      <p style={{ fontSize: 12, color: 'var(--ink-2)', margin: 0 }}>
        📍 {zone.startsWith('project:') ? places.projects.name : places[zone as PlaceId]?.name} · ride away to close
      </p>
    </div>
  )
}
