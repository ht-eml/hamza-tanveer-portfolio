// ─────────────────────────────────────────────────────────────
//  ALL CONTENT LIVES HERE. Edit this file to change the site.
//  Sources: GitHub (ht-eml), LinkedIn (hamzatanveer010), old portfolio.
// ─────────────────────────────────────────────────────────────
import { asset } from '../paths'

export type Project = {
  slug: string
  title: string
  wanted: string          // the "crime" line on the wanted poster
  reward: string          // reward line
  year: string
  stack: string[]
  summary: string
  bullets: string[]
  links?: { label: string; url: string }[]
  images?: string[]
}

export type Job = {
  company: string
  role: string
  period: string
  location: string
  bullets: string[]
  stack: string[]
}

export const profile = {
  name: 'Hamza Tanveer',
  firstName: 'Hamza',
  handle: 'ht-eml',
  title: 'Tech Lead · Senior Software Engineer',
  tagline: 'Full-stack · Cloud · FinTech',
  location: 'Lahore, Pakistan',
  company: 'AmeriCloud Solutions',
  birthday: '1997-03-27',
  photo: asset('/img/hamza.jpg'),
  availability: 'Open to interesting problems',

  bio: [
    "Howdy. I'm Hamza — a tech lead and software engineer with 5+ years of designing and shipping scalable web products.",
    'I grew up on Ruby on Rails, moved into Node.js, NestJS and React, and now spend my days architecting cloud-native systems on AWS for FinTech and SaaS products — and leading the engineers who build them.',
    'Off the clock you will find me behind a camera 📷 or in front of a game 🎮.',
  ],

  facts: [
    { label: 'Based in', value: 'Lahore, Pakistan' },
    { label: 'Currently', value: 'Tech Lead @ AmeriCloud Solutions' },
    { label: 'Experience', value: '5+ years' },
    { label: 'Degree', value: 'BS Computer Science, COMSATS' },
    { label: 'Favourite stack', value: 'Rails · Node/Nest · React · AWS' },
    { label: 'Weekend', value: 'Photography & gaming' },
  ],

  links: {
    github: 'https://github.com/ht-eml',
    linkedin: 'https://www.linkedin.com/in/hamzatanveer010',
    instagram: 'https://instagram.com/hamzatanvveer',
    facebook: 'https://www.facebook.com/Daffy010',
    email: 'humzatanveer010@gmail.com',
    phone: '+92 326 3444490',
    whatsapp: 'https://wa.me/923263444490',
  },

  stats: [
    { label: 'Years shipping', value: '5+' },
    { label: 'LinkedIn followers', value: '3K' },
    { label: 'Connections', value: '500+' },
    { label: 'Recommendations', value: '6' },
  ],

  experience: [
    {
      company: 'AmeriCloud Solutions',
      role: 'Technical Lead · Senior Software Engineer',
      period: '2024 — Present',
      location: 'Lahore · Chicago-based clients',
      bullets: [
        'Lead engineering for Donatefy and B2B SaaS products built for US clients.',
        'Own architecture, code reviews, hiring and mentoring for the Lahore engineering team.',
        'Design event-driven, cloud-native backends on AWS (Lambda, ECS, SQS, S3) with Docker.',
        'Ship FinTech-grade features: KYC/AML flows, payment processing microservices, fraud detection and logging pipelines.',
      ],
      stack: ['Node.js', 'NestJS', 'React', 'TypeScript', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker'],
    },
    {
      company: 'Emerald Labs',
      role: 'Senior Software Engineer',
      period: '2021 — 2024',
      location: 'Lahore',
      bullets: [
        'Led web development, implementation and deployment of client web applications and databases.',
        'Wrote clean, extensible backends for web and native apps in Ruby on Rails, React and Node.js.',
        'Managed GitHub and Jira boards and project planning best practices.',
        'Deployed and operated applications on AWS and Heroku; mentored junior developers.',
      ],
      stack: ['Ruby on Rails', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Heroku'],
    },
    {
      company: 'AlgoRepublic',
      role: 'Software Engineer',
      period: 'Aug 2020 — 2021',
      location: 'Lahore',
      bullets: [
        'Built numerous web applications for healthcare startups.',
        'Created three applications from scratch and juggled up to seven projects at a time.',
        'Built the NavMe backend: Rails APIs, Active Storage, Action Cable and a full admin panel.',
        'Consulted clients on the most appropriate software solutions.',
      ],
      stack: ['Ruby on Rails', 'PostgreSQL', 'Redis', 'Devise JWT', 'Heroku'],
    },
  ] as Job[],

  education: {
    school: 'COMSATS University Islamabad, Lahore Campus',
    degree: 'Bachelor of Science in Computer Science',
    period: '2016 — 2020',
    highlights: [
      '1st position in Final Year Projects across the whole campus (Feb 2020).',
      'Showcased the final year project at DICE 2020.',
      'Chief Finance Officer, IET COMSATS Lahore chapter (event management).',
      'Courses: OOP, Data Structures, Databases, Computer Architecture, Data Mining, Digital Image Processing.',
    ],
  },

  // Each skill becomes a bottle on the shootin' range. Ride through them.
  skills: [
    { name: 'Ruby on Rails', group: 'Backend' },
    { name: 'Node.js', group: 'Backend' },
    { name: 'NestJS', group: 'Backend' },
    { name: 'React', group: 'Frontend' },
    { name: 'TypeScript', group: 'Language' },
    { name: 'JavaScript', group: 'Language' },
    { name: 'Ruby', group: 'Language' },
    { name: 'Python', group: 'Language' },
    { name: 'PostgreSQL', group: 'Database' },
    { name: 'MongoDB', group: 'Database' },
    { name: 'MySQL', group: 'Database' },
    { name: 'Prisma', group: 'Database' },
    { name: 'AWS Lambda', group: 'Cloud' },
    { name: 'AWS ECS', group: 'Cloud' },
    { name: 'SQS / S3', group: 'Cloud' },
    { name: 'Docker', group: 'Cloud' },
    { name: 'TensorFlow', group: 'ML' },
    { name: 'Keras', group: 'ML' },
    { name: 'Git & Jira', group: 'Tools' },
    { name: 'Swagger', group: 'Tools' },
  ],

  projects: [
    {
      slug: 'pothole',
      title: 'Pothole Detection',
      wanted: 'For hunting potholes with AI',
      reward: '1st place FYP · 4 ★',
      year: '2020',
      stack: ['Android', 'TensorFlow Lite', 'MobileNet SSD v2', 'LSTM', 'Ruby on Rails'],
      summary:
        'An Android app that spots potholes two ways — through the camera with a quantized MobileNet SSD model, and through the accelerometer with an LSTM — then pins every pothole on a map served by a Rails backend.',
      bullets: [
        'Self-collected and hand-labelled dataset from Lahore roads (Valencia, Allama Iqbal Town, College Road).',
        'Vision model: 81% mAP. Sensor model: 96% test accuracy.',
        'Rails admin server plots detected potholes on Google Maps.',
        'Won 1st position among all final year projects at COMSATS Lahore; showcased at DICE 2020.',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/ht-eml/pothole-detection' }],
      images: ['/img/projects/pothole-laptop.jpg', '/img/projects/pothole-p1.jpg', '/img/projects/pothole-p2.jpg', '/img/projects/pothole-p3.jpg'].map(asset),
    },
    {
      slug: 'donatefy',
      title: 'Donatefy',
      wanted: 'For leading a Chicago giving platform',
      reward: 'Tech Lead',
      year: '2024 — now',
      stack: ['Node.js', 'React', 'MongoDB', 'AWS', 'Azure', 'Docker'],
      summary:
        'A Chicago-based giving platform expanding its engineering to Lahore. I lead the Lahore team — architecture, hiring, delivery and the hard conversations in between.',
      bullets: [
        'Built and grew the on-site engineering team: MERN engineers, DevOps, QA automation and product design.',
        'Set the technical direction and review standards for the product.',
        'Works directly with US stakeholders on roadmap and delivery.',
      ],
    },
    {
      slug: 'fintech',
      title: 'FinTech Systems',
      wanted: 'For moving money safely',
      reward: 'Classified',
      year: '2022 — now',
      stack: ['NestJS', 'AWS Lambda', 'SQS', 'PostgreSQL', 'Event-driven'],
      summary:
        'Secure, cloud-based systems for financial workflows: KYC/AML onboarding, payment processing microservices and fraud detection with full audit logging.',
      bullets: [
        'Event-driven architecture on AWS Lambda + SQS for resilient, replayable payment flows.',
        'KYC/AML verification pipelines with strict data handling.',
        'Fraud detection models wired into logging and alerting pipelines.',
      ],
    },
    {
      slug: 'navme',
      title: 'NavMe',
      wanted: 'For building a backend in record time',
      reward: 'Shipped at AlgoRepublic',
      year: '2020',
      stack: ['Ruby on Rails', 'Action Cable', 'Active Storage', 'Devise JWT', 'Redis', 'FCM'],
      summary:
        'Complete Rails backend for a native navigation app: REST APIs, realtime channels, push notifications, geocoding and a full admin panel.',
      bullets: [
        'JWT auth with Devise, approval workflows, geocoder and Firebase Cloud Messaging.',
        'Admin panel for full CRUD over every record.',
        'Realtime updates over Action Cable backed by Redis.',
      ],
    },
    {
      slug: 'stripe-terminal',
      title: 'Stripe Terminal · Flutter',
      wanted: 'For taming card readers',
      reward: 'Tap to Pay',
      year: '2024',
      stack: ['Flutter', 'Dart', 'Stripe Terminal SDK', 'Android', 'iOS'],
      summary:
        'A Flutter plugin to discover Stripe card readers, connect to them and collect payment methods — including Tap to Pay — with a stream-based Dart API.',
      bullets: ['Mirrors the native Android and iOS Terminal SDKs.', 'Streams instead of callbacks for listeners.'],
      links: [{ label: 'GitHub', url: 'https://github.com/ht-eml/mek-terminal-flutter' }],
    },
    {
      slug: 'lstm',
      title: 'LSTM Sensors',
      wanted: 'For teaching phones to feel bumps',
      reward: 'Jupyter notebook',
      year: '2023',
      stack: ['Python', 'Keras', 'LSTM', 'Pandas'],
      summary:
        'Train an LSTM on raw accelerometer (x, y, z) CSV data — the sensor half of the pothole detector, packaged so any CSV time-series can be trained the same way.',
      bullets: ['Recurrent model on windowed accelerometer streams.', 'Reusable notebook for any CSV sensor data.'],
      links: [{ label: 'GitHub', url: 'https://github.com/ht-eml/LSTM-Sensors' }],
    },
    {
      slug: 'robot',
      title: 'Robot Axis',
      wanted: 'For keeping a robot on the table',
      reward: 'Rails toy',
      year: '2021',
      stack: ['Ruby on Rails'],
      summary:
        'A small Rails app where a robot moves around a table, turns to face north, south, east or west, and warns you before it falls off the edge.',
      bullets: ['Classic toy-robot kata, done as a web app.'],
      links: [{ label: 'GitHub', url: 'https://github.com/ht-eml/robot' }],
    },
    {
      slug: 'this-site',
      title: 'This Website',
      wanted: 'For being more fun than a PDF résumé',
      reward: 'You are riding it',
      year: '2026',
      stack: ['React', 'Three.js', 'React Three Fiber', 'Rapier physics', 'Vite', 'TypeScript'],
      summary:
        'A frontend-only 3D portfolio. Everything you see — the horse, the town, the bottles — is procedural geometry, no 3D files. Physics by Rapier, hoofbeats synthesised in the browser.',
      bullets: ['No backend, no tracking, no 3D model downloads.', 'Try knocking over the barrels by the saloon.'],
      links: [{ label: 'GitHub', url: 'https://github.com/ht-eml' }],
    },
  ] as Project[],

  awards: [
    { title: '1st Position — Final Year Projects', org: 'COMSATS University Islamabad, Lahore Campus', date: 'Feb 2020', note: 'Pothole Detection Using Android Application' },
    { title: 'Showcased at DICE 2020', org: 'DICE Foundation', date: '2020', note: 'National innovation exhibition' },
    { title: 'Chief Finance Officer', org: 'IET COMSATS Lahore chapter', date: '2018 — 2020', note: 'Event management & finance' },
  ],

  certifications: [
    { title: 'Problem Solving', org: 'HackerRank', date: 'Jun 2023' },
    { title: 'Ruby', org: 'TestDome', date: 'Jan 2021' },
    { title: 'SQL', org: 'TestDome', date: 'Sep 2020' },
    { title: 'DA0101EN: Analyzing Data with Python', org: 'IBM', date: 'Jun 2020' },
  ],

  // Paraphrased from LinkedIn recommendations.
  recommendations: [
    { name: 'Muhammad Samiullah', relation: 'Emerald Labs', text: 'A standout from day one — Rails, React and Node delivered to a consistently high standard, with clear communication and sharp problem-solving.' },
    { name: 'Maria Naseer', relation: 'Emerald Labs', text: 'Praised by managers for work quality and an innovative approach to complex problems. Went beyond his role to mentor juniors, and kept team morale high.' },
    { name: '+ 4 more', relation: 'on LinkedIn', text: 'Six people have recommended Hamza on LinkedIn.' },
  ],
}

export const places = {
  start: { name: 'Trailhead', hint: 'Ride north into town' },
  about: { name: 'The Saloon', hint: 'About me' },
  experience: { name: "Sheriff's Office", hint: 'Experience' },
  awards: { name: 'The Bank', hint: 'Awards & certificates' },
  contact: { name: 'Telegraph Office', hint: 'Contact' },
  education: { name: 'School House', hint: 'Education' },
  projects: { name: 'Wanted Board', hint: 'Projects' },
  skills: { name: "Shootin' Range", hint: 'Skills — ride through the bottles' },
  campfire: { name: 'Campfire', hint: 'What people say' },
} as const

export type PlaceId = keyof typeof places

export function ageFrom(birthday: string) {
  const b = new Date(birthday)
  const n = new Date()
  let a = n.getFullYear() - b.getFullYear()
  const m = n.getMonth() - b.getMonth()
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--
  return a
}
