import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import './App.css'
import { buildResume, buildSite, isEmail, safeUrl, slug, visibleSections } from './site'
import { ChipInput, Field, Icon, ListEditor, Logo, Modal, PreviewFrame, imageToDataUrl, useHistory } from './ui'
import { DEFAULT_SETTINGS, EMPTY_PORTFOLIO, FONTS, SECTION_LABELS, TEMPLATES, uid } from './types'
import type { Certification, Education, Experience, FontKey, Portfolio, Project, SectionKey, Settings, TemplateName, ThemePref } from './types'

const DATA_KEY = 'foliospark:portfolio:v2'
const SETTINGS_KEY = 'foliospark:settings:v2'
const UI_THEME_KEY = 'foliospark:ui-theme'

const STEPS = [
  { id: 'profile', label: 'Profile' }, { id: 'skills', label: 'Skills' }, { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' }, { id: 'education', label: 'Education' }, { id: 'credentials', label: 'Credentials' },
  { id: 'design', label: 'Design' }, { id: 'publish', label: 'Publish' },
] as const
type StepId = typeof STEPS[number]['id']

const TEMPLATE_INFO: Record<TemplateName, string> = {
  Minimal: 'Quiet, typographic, monochrome portrait.', Modern: 'Balanced cards and soft gradients.',
  Creative: 'Bold uppercase type with playful motion.', Professional: 'Structured layout for recruiters.',
  Developer: 'Monospace, terminal-inspired, dark by default.',
  Editorial: 'Serif headlines and a portrait-first layout.', Centered: 'Centered introduction and circular portrait.',
  Classic: 'Traditional typography with a framed portrait.',
}
const PALETTES = [['#6d4aff', '#14c8e8'], ['#2563eb', '#22d3ee'], ['#e11d74', '#ffb347'], ['#059669', '#a3e635'], ['#0f172a', '#38bdf8'], ['#e05b43', '#f2b84b']]

const SKILL_GROUPS: Record<string, string[]> = {
  Tech: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'Git', 'AWS', 'Docker', 'REST APIs', 'Machine Learning'],
  Design: ['UI Design', 'UX Research', 'Figma', 'Prototyping', 'Branding', 'Typography', 'Illustration', 'Photoshop', 'Motion Design', 'Design Systems'],
  Marketing: ['SEO', 'Content Strategy', 'Social Media', 'Email Marketing', 'Copywriting', 'Google Analytics', 'Paid Ads', 'Brand Strategy', 'Market Research'],
  Business: ['Project Management', 'Product Management', 'Agile', 'Budgeting', 'Strategy', 'Negotiation', 'Excel', 'Operations', 'Sales', 'Stakeholder Management'],
  Finance: ['Accounting', 'Financial Modeling', 'Auditing', 'Taxation', 'Risk Analysis', 'Forecasting', 'QuickBooks', 'Bookkeeping'],
  Creative: ['Photography', 'Video Editing', 'Storytelling', 'Writing', 'Music Production', 'Animation', 'Public Speaking', 'Podcasting', 'Film Direction'],
  Healthcare: ['Patient Care', 'Clinical Research', 'First Aid', 'Nursing', 'Medical Records', 'Public Health', 'Pharmacology', 'Diagnostics'],
  Education: ['Curriculum Design', 'Lesson Planning', 'Mentoring', 'Classroom Management', 'Tutoring', 'E-learning', 'Assessment'],
  Engineering: ['CAD', 'AutoCAD', 'SolidWorks', 'Circuit Design', 'Quality Control', 'Lean Manufacturing', 'Site Supervision', 'Robotics'],
  Legal: ['Legal Research', 'Contract Drafting', 'Compliance', 'Negotiation', 'Case Management', 'Intellectual Property'],
  'Soft skills': ['Communication', 'Leadership', 'Teamwork', 'Problem Solving', 'Time Management', 'Adaptability', 'Critical Thinking', 'Creativity', 'Customer Service'],
  Languages: ['English', 'Spanish', 'French', 'German', 'Hindi', 'Mandarin', 'Arabic', 'Portuguese', 'Japanese'],
}

const str = (v: unknown, max = 5000) => (typeof v === 'string' ? v.slice(0, max) : '')
const arr = <T,>(v: unknown, f: (x: Record<string, unknown>) => T): T[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, 50).map((x) => f(x as Record<string, unknown>)) : [])

function normalizePortfolio(raw: unknown): Portfolio {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>
  const p = r.personal ?? {}, s = r.social ?? {}
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.slice(0, 120)).slice(0, 60) : [])
  return {
    personal: { name: str(p.name, 80), title: str(p.title, 100), bio: str(p.bio, 600), location: str(p.location, 80), email: str(p.email, 120), phone: str(p.phone, 30), profileImage: str(p.profileImage, 3_000_000), resume: str(p.resume, 300), availability: str(p.availability, 80) },
    social: { github: str(s.github, 300), linkedin: str(s.linkedin, 300), twitter: str(s.twitter, 300), website: str(s.website, 300) },
    skills: strs(r.skills), achievements: strs(r.achievements),
    experience: arr(r.experience, (x): Experience => ({ id: uid(), company: str(x.company, 100), role: str(x.role, 100), startDate: str(x.startDate, 30), endDate: str(x.endDate, 30), description: str(x.description, 1000) })),
    education: arr(r.education, (x): Education => ({ id: uid(), institution: str(x.institution, 120), degree: str(x.degree, 120), startDate: str(x.startDate, 30), endDate: str(x.endDate, 30) })),
    projects: arr(r.projects, (x): Project => ({ id: uid(), name: str(x.name, 100), description: str(x.description, 600), technologies: strs(x.technologies), image: str(x.image, 3_000_000), github: str(x.github, 300), live: str(x.live, 300) })),
    certifications: arr(r.certifications, (x): Certification => ({ id: uid(), name: str(x.name, 120), issuer: str(x.issuer, 100), year: str(x.year, 10) })),
  }
}
function normalizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>
  const color = (v: unknown, d: string) => (typeof v === 'string' && /^#[\da-f]{6}$/i.test(v) ? v : d)
  return {
    template: TEMPLATES.includes(r.template) ? r.template : DEFAULT_SETTINGS.template,
    primary: color(r.primary, DEFAULT_SETTINGS.primary), accent: color(r.accent, DEFAULT_SETTINGS.accent),
    font: typeof r.font === 'string' && r.font in FONTS ? (r.font as FontKey) : DEFAULT_SETTINGS.font,
    theme: ['light', 'dark', 'system'].includes(r.theme) ? r.theme : DEFAULT_SETTINGS.theme,
    hidden: Array.isArray(r.hidden) ? r.hidden.filter((k: string) => k in SECTION_LABELS) : [],
  }
}
function load<T>(key: string, fn: (raw: unknown) => T): T {
  try { return fn(JSON.parse(localStorage.getItem(key) || 'null')) } catch { return fn(null) }
}

function readiness(d: Portfolio) {
  const p = d.personal
  return [
    { ok: !!p.name.trim(), text: 'Add your name' }, { ok: !!p.title.trim(), text: 'Add a professional title' },
    { ok: p.bio.trim().length >= 40, text: 'Write an introduction (40+ characters)' }, { ok: isEmail(p.email), text: 'Add a valid contact email' },
    { ok: !!p.profileImage, text: 'Upload a profile photo' }, { ok: d.skills.length >= 3, text: 'List at least 3 skills' },
    { ok: d.projects.some((x) => x.name && x.description), text: 'Add a project with a description' },
    { ok: d.experience.some((x) => x.role) || d.education.some((x) => x.degree), text: 'Add experience or education' },
    { ok: Object.values(d.social).some((v) => safeUrl(v)), text: 'Link a social profile' },
  ]
}

function download(content: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const urlError = (v: string) => (v.trim() && !safeUrl(v) ? 'Enter a valid link, e.g. https://example.com' : undefined)

export default function App() {
  const history = useHistory<Portfolio>(() => load(DATA_KEY, normalizePortfolio))
  const data = history.value
  const setData = history.set
  const [settings, setSettings] = useState<Settings>(() => load(SETTINGS_KEY, normalizeSettings))
  const [uiTheme, setUiTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem(UI_THEME_KEY) as 'light' | 'dark') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const [step, setStep] = useState<StepId>('profile')
  const [pane, setPane] = useState<'edit' | 'preview'>('edit')
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>(() => (window.innerWidth < 700 ? 'mobile' : 'desktop'))
  const [skillGroup, setSkillGroup] = useState('Tech')
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null)
  const [saved, setSaved] = useState<'saved' | 'error'>('saved')
  const [confirmReset, setConfirmReset] = useState(false)
  const [srcDoc, setSrcDoc] = useState(() => buildSite(data, settings))
  const importRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  const notify = (text: string, error = false) => setToast({ text, error })
  const patchPersonal = (patch: Partial<Portfolio['personal']>) => setData((d) => ({ ...d, personal: { ...d.personal, ...patch } }))
  const patchSocial = (patch: Partial<Portfolio['social']>) => setData((d) => ({ ...d, social: { ...d.social, ...patch } }))
  const patch = (p: Partial<Portfolio>) => setData((d) => ({ ...d, ...p }))
  const patchSettings = (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p }))

  useEffect(() => { document.documentElement.dataset.ui = uiTheme; localStorage.setItem(UI_THEME_KEY, uiTheme) }, [uiTheme])
  useEffect(() => {
    type ModelContext = {
      registerTool: (tool: object, options?: { signal: AbortSignal }) => Promise<void>
      waitForToolsUntil?: (toolsReady: Promise<unknown>) => void
    }
    const context = (document as Document & { modelContext?: ModelContext }).modelContext
    if (!context?.registerTool) return
    const controller = new AbortController()
    try {
      const registration = Promise.resolve(context.registerTool({
      name: 'select_portfolio_template',
      description: 'Select a portfolio template and open its design settings.',
      inputSchema: { type: 'object', properties: { template: { type: 'string', enum: TEMPLATES } }, required: ['template'] },
      execute: async ({ template }: { template: string }) => {
        if (!TEMPLATES.includes(template as TemplateName)) return 'Unknown template.'
        setSettings((current) => ({ ...current, template: template as TemplateName }))
        setStep('design')
        document.getElementById('builder')?.scrollIntoView()
        return `Selected ${template}.`
      },
      }, { signal: controller.signal }))
      context.waitForToolsUntil?.(registration)
      void registration.catch((error: unknown) => console.error('WebMCP tool registration failed', error))
    } catch (error) {
      console.error('WebMCP tool registration failed', error)
    }
    return () => controller.abort()
  }, [])
  useEffect(() => {
    const onScroll = () => { const h = document.documentElement; setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); setScrolled(h.scrollTop > 8) }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); setSaved('saved') } catch { setSaved('error') }
    }, 400)
    return () => clearTimeout(t)
  }, [data, settings])
  useEffect(() => { const t = setTimeout(() => setSrcDoc(buildSite(data, settings)), 250); return () => clearTimeout(t) }, [data, settings])
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t) } }, [toast])
  useEffect(() => {
    document.title = data.personal.name ? `${data.personal.name} | FolioSpark portfolio and resume builder` : 'FolioSpark | Portfolio and resume builder'
  }, [data.personal.name])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmReset(false)
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      const inField = (e.target as HTMLElement)?.matches?.('input,textarea')
      if (k === 's') { e.preventDefault(); exportHtml() }
      else if (k === 'z' && !inField) { e.preventDefault(); if (e.shiftKey) history.redo(); else history.undo() }
      else if (k === 'y' && !inField) { e.preventDefault(); history.redo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const checks = useMemo(() => readiness(data), [data])
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100)
  const sections = visibleSections(data, settings)

  const upload = (apply: (url: string) => void, max: number) => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    try { apply(await imageToDataUrl(file, max)); notify('Image added') } catch (err) { notify(err instanceof Error ? err.message : 'Could not read image', true) }
  }

  const exportHtml = () => {
    if (!data.personal.name.trim()) { notify('Add your name before exporting', true); setStep('profile'); return }
    download(buildSite(data, settings), `${slug(data.personal.name)}.html`, 'text/html'); notify('Portfolio downloaded: upload it to any static host')
  }
  const copyHtml = async () => { try { await navigator.clipboard.writeText(buildSite(data, settings)); notify('HTML copied to clipboard') } catch { notify('Clipboard unavailable in this browser', true) } }
  const printDocument = (html: string) => {
    const f = document.createElement('iframe')
    f.setAttribute('sandbox', 'allow-same-origin allow-modals'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px'
    f.srcdoc = html
    f.onload = () => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 60000) }
    document.body.appendChild(f); notify('Choose “Save as PDF” in the print dialog')
  }
  const exportPdf = () => printDocument(buildSite(data, settings))
  const exportResume = () => {
    if (!data.personal.name.trim()) { notify('Add your name before exporting', true); setStep('profile'); return }
    printDocument(buildResume(data, settings))
  }
  const exportJson = () => { download(JSON.stringify({ data, settings }, null, 2), `${slug(data.personal.name)}-backup.json`, 'application/json'); notify('Backup saved') }
  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('too large')
      const parsed = JSON.parse(await file.text())
      setData(() => normalizePortfolio(parsed.data ?? parsed), true)
      if (parsed.settings) setSettings(normalizeSettings(parsed.settings))
      notify('Backup restored')
    } catch { notify('That file is not a valid FolioSpark backup', true) }
  }
  const reset = () => { setData(() => EMPTY_PORTFOLIO, true); setSettings(DEFAULT_SETTINGS); setConfirmReset(false); setStep('profile'); notify('Started a fresh portfolio. Undo is available.') }
  const openPreviewTab = () => { const w = window.open(URL.createObjectURL(new Blob([buildSite(data, settings)], { type: 'text/html' })), '_blank', 'noopener'); if (!w) notify('Allow pop-ups to open the full preview', true) }

  const p = data.personal
  const stepIndex = STEPS.findIndex((s) => s.id === step)

  return <div className="app">
    <div className="progress" style={{ transform: `scaleX(${progress})` }} />
    <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
      <a className="brand" href="#top"><Logo size={34} />FolioSpark</a>
      <nav aria-label="Primary">
        <a className="nav-link" href="#features">Features</a><a className="nav-link" href="#how">How it works</a><a className="nav-link" href="#builder">Builder</a>
        <button className="icon" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!history.canUndo} onClick={history.undo}>↶</button>
        <button className="icon" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!history.canRedo} onClick={history.redo}>↷</button>
        <button className="icon" aria-label="Toggle app theme" onClick={() => setUiTheme(uiTheme === 'dark' ? 'light' : 'dark')}>{uiTheme === 'dark' ? '☀' : '☾'}</button>
        <a className="btn small primary" href="#builder">Start building</a>
      </nav>
    </header>

    <main>
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">A free portfolio and resume builder</p>
        <h1>FolioSpark <span className="mark">portfolio &amp; CV builder<svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden><path d="M3 9c40-7 80-8 120-4s90 5 174-2" /></svg></span></h1>
        <p className="lede">Add your details, choose a look, and create a portfolio website and a matching resume or CV. No account, no monthly fee, and nothing leaves your computer.</p>
        <div className="hero-cta"><a className="btn primary" href="#builder">Start building</a><a className="btn ghost" href="#templates">Browse the templates</a></div>
      </div>
      <div className="hero-visual" aria-hidden>
        <div className="mock"><div className="mock-bar"><i /><i /><i /><span /></div><div className="mock-body"><div className="mock-top"><div className="mock-avatar" /><div><div className="mock-line w60" /><div className="mock-line w40" /></div></div><div className="mock-line w80" /><div className="mock-chips"><i /><i /><i /><i /></div><div className="mock-cards"><i /><i /><i /></div></div></div>
        <p className="note">Autosaves as you type.<br />Close the tab, come back later.</p>
      </div>
    </section>

    <section className="how" id="how">
      <div className="section-head"><p className="eyebrow">How it works</p><h2>Three steps, about the time it takes to drink a coffee</h2></div>
      <ol className="how-grid">
        {[['Tell us about you', 'Your name, a short intro, skills, projects and where you have worked. Skip anything that does not apply.'], ['Pick a look', 'Choose a template, your own colors and fonts, and a switch for every section.'], ['Share your work', 'Download your portfolio website and save a matching resume or CV as a PDF.']].map(([t, d], i) =>
          <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
    </section>

    <section className="features" id="features">
      <div className="section-head"><p className="eyebrow">What you get</p><h2>The boring parts, already handled</h2></div>
      <div className="feature-grid">
        {[['layout', 'Looks right on a phone', 'Recruiters open links on their phones. Every template is tested down to narrow screens, and you can check it live while you edit.'],
          ['search', 'Found by search engines', 'Title, description, share cards and structured data are written for you from your profile.'],
          ['lock', 'Your data stays with you', 'Photos and text are stored in your own browser. There is no server and nothing to log in to.'],
          ['file', 'Website and resume', 'Download your portfolio as HTML, save your resume or CV as a PDF, and keep a JSON backup.'],
          ['check', 'Tells you what is missing', 'A short checklist points out the gaps, such as no email or no project, before you publish.'],
          ['moon', 'Light and dark', 'Your visitors can switch themes, or the page can follow their device setting.']].map(([i, t, d]) =>
          <article key={t}><span><Icon name={i} /></span><h3>{t}</h3><p>{d}</p></article>)}
      </div>
    </section>

    <section className="gallery" id="templates">
      <div className="section-head"><p className="eyebrow">Templates</p><h2>Pick a starting point that sounds like you.</h2></div>
      <div className="gallery-grid">
        {TEMPLATES.map((t) => <button key={t} className={`thumb thumb-${t.toLowerCase()} ${settings.template === t ? 'on' : ''}`} onClick={() => { patchSettings({ template: t }); document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' }); setStep('design'); notify(`${t} template selected`) }}>
          <span className="thumb-art" aria-hidden><i /><i /><i /><i /></span><b>{t}</b><small>{TEMPLATE_INFO[t]}</small>
        </button>)}
      </div>
    </section>

    <section className="builder" id="builder">
      <div className="builder-head">
        <div className="section-head"><p className="eyebrow">Builder</p><h2>Build your portfolio</h2></div>
        <div className="save-state" role="status">{saved === 'saved' ? '● Saved on this device' : '⚠ Storage full: export a backup'}</div>
      </div>
      <div className="pane-tabs" role="tablist"><button role="tab" aria-selected={pane === 'edit'} className={pane === 'edit' ? 'on' : ''} onClick={() => setPane('edit')}>Edit</button><button role="tab" aria-selected={pane === 'preview'} className={pane === 'preview' ? 'on' : ''} onClick={() => setPane('preview')}>Preview</button></div>

      <div className="builder-grid">
        <div className={`editor ${pane === 'preview' ? 'hide-m' : ''}`}>
          <div className="steps" role="tablist" aria-label="Sections">
            {STEPS.map((s, i) => <button key={s.id} role="tab" aria-selected={step === s.id} className={step === s.id ? 'on' : ''} onClick={() => setStep(s.id)}><span>{i + 1}</span>{s.label}</button>)}
          </div>
          <div className="meter" aria-label={`Portfolio ${score}% complete`}><div style={{ width: `${score}%` }} /><span>{score}% complete</span></div>

          <div className="panel" key={step}>
            {step === 'profile' && <>
              <div className="photo-row">
                <div className="photo">{p.profileImage ? <img src={p.profileImage} alt="Profile" /> : <span>{(p.name || '?')[0]}</span>}</div>
                <div className="photo-actions">
                  <label className="btn ghost small">Upload photo<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={upload((url) => patchPersonal({ profileImage: url }), 700)} /></label>
                  {p.profileImage && <button className="btn ghost small" onClick={() => patchPersonal({ profileImage: '' })}>Remove</button>}
                  <small className="hint">Resized automatically. Square or portrait works best.</small>
                </div>
              </div>
              <Field label="Full name" required value={p.name} max={80} onChange={(v) => patchPersonal({ name: v })} placeholder="Your full name" />
              <Field label="Professional title" value={p.title} max={100} onChange={(v) => patchPersonal({ title: v })} placeholder="e.g. Frontend Developer" />
              <Field label="Introduction" multiline max={600} value={p.bio} onChange={(v) => patchPersonal({ bio: v })} placeholder="Who you are, what you do and what you’re looking for." hint="2–3 sentences read best." />
              <div className="two"><Field label="Location" value={p.location} onChange={(v) => patchPersonal({ location: v })} placeholder="City, Country" /><Field label="Availability badge" value={p.availability} onChange={(v) => patchPersonal({ availability: v })} placeholder="Open to new roles" /></div>
              <div className="two"><Field label="Email" type="email" value={p.email} onChange={(v) => patchPersonal({ email: v })} error={p.email && !isEmail(p.email) ? 'Enter a valid email address' : undefined} hint="Enables the contact form." /><Field label="Phone" type="tel" value={p.phone} onChange={(v) => patchPersonal({ phone: v })} /></div>
              <Field label="Résumé link" value={p.resume} onChange={(v) => patchPersonal({ resume: v })} error={urlError(p.resume)} hint="Link to a PDF in Drive, Dropbox or your own site." />
              <h3>Social links</h3>
              <div className="two">{(['github', 'linkedin', 'twitter', 'website'] as const).map((k) => <Field key={k} label={k === 'twitter' ? 'X / Twitter' : k[0].toUpperCase() + k.slice(1)} value={data.social[k]} onChange={(v) => patchSocial({ [k]: v })} error={urlError(data.social[k])} placeholder="https://" />)}</div>
            </>}

            {step === 'skills' && <>
              <p className="help">Press Enter or comma to add. Paste a comma-separated list to add many at once.</p>
              <ChipInput items={data.skills} onChange={(v) => patch({ skills: v })} placeholder="Type a skill and press Enter" />
              <div className="groups" role="tablist" aria-label="Skill categories">{Object.keys(SKILL_GROUPS).map((g) => <button key={g} role="tab" aria-selected={skillGroup === g} className={skillGroup === g ? 'on' : ''} onClick={() => setSkillGroup(g)}>{g}</button>)}</div>
              <div className="quick">{SKILL_GROUPS[skillGroup].filter((s) => !data.skills.some((k) => k.toLowerCase() === s.toLowerCase())).map((s) => <button key={s} className="tag" onClick={() => patch({ skills: [...data.skills, s] })}>+ {s}</button>)}</div>
            </>}

            {step === 'projects' && <ListEditor<Project> items={data.projects} onChange={(v) => patch({ projects: v })} noun="project" title={(i) => i.name}
              blank={() => ({ id: uid(), name: '', description: '', technologies: [], image: '', github: '', live: '' })}
              render={(i, u) => <>
                <Field label="Project name" value={i.name} max={100} onChange={(v) => u({ name: v })} />
                <Field label="Description" multiline max={600} value={i.description} onChange={(v) => u({ description: v })} hint="What problem did it solve and what was your role?" />
                <div className="field"><span className="field-label">Technologies</span><ChipInput items={i.technologies} onChange={(v) => u({ technologies: v })} placeholder="Tool, language or method" suggestions={data.skills} /></div>
                <div className="two"><Field label="Live URL" value={i.live} onChange={(v) => u({ live: v })} error={urlError(i.live)} placeholder="https://" /><Field label="Source URL" value={i.github} onChange={(v) => u({ github: v })} error={urlError(i.github)} placeholder="https://" /></div>
                <div className="photo-row"><div className="photo wide">{i.image ? <img src={i.image} alt="" /> : <span>🖼</span>}</div>
                  <div className="photo-actions"><label className="btn ghost small">Upload screenshot<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={upload((url) => u({ image: url }), 1000)} /></label>{i.image && <button className="btn ghost small" onClick={() => u({ image: '' })}>Remove</button>}</div></div>
              </>} />}

            {step === 'experience' && <ListEditor<Experience> items={data.experience} onChange={(v) => patch({ experience: v })} noun="role" title={(i) => [i.role, i.company].filter(Boolean).join(' · ')}
              blank={() => ({ id: uid(), company: '', role: '', startDate: '', endDate: '', description: '' })}
              render={(i, u) => <>
                <div className="two"><Field label="Role" value={i.role} onChange={(v) => u({ role: v })} /><Field label="Company" value={i.company} onChange={(v) => u({ company: v })} /></div>
                <div className="two"><Field label="Start" value={i.startDate} onChange={(v) => u({ startDate: v })} placeholder="Jan 2022" /><Field label="End" value={i.endDate} onChange={(v) => u({ endDate: v })} placeholder="Present" /></div>
                <Field label="What you did" multiline max={1000} value={i.description} onChange={(v) => u({ description: v })} hint="Lead with outcomes and numbers." />
              </>} />}

            {step === 'education' && <ListEditor<Education> items={data.education} onChange={(v) => patch({ education: v })} noun="education entry" title={(i) => [i.degree, i.institution].filter(Boolean).join(' · ')}
              blank={() => ({ id: uid(), institution: '', degree: '', startDate: '', endDate: '' })}
              render={(i, u) => <>
                <Field label="Degree / program" value={i.degree} onChange={(v) => u({ degree: v })} /><Field label="Institution" value={i.institution} onChange={(v) => u({ institution: v })} />
                <div className="two"><Field label="Start" value={i.startDate} onChange={(v) => u({ startDate: v })} /><Field label="End" value={i.endDate} onChange={(v) => u({ endDate: v })} /></div>
              </>} />}

            {step === 'credentials' && <>
              <h3>Certifications</h3>
              <ListEditor<Certification> items={data.certifications} onChange={(v) => patch({ certifications: v })} noun="certification" title={(i) => i.name}
                blank={() => ({ id: uid(), name: '', issuer: '', year: '' })}
                render={(i, u) => <><Field label="Name" value={i.name} onChange={(v) => u({ name: v })} /><div className="two"><Field label="Issuer" value={i.issuer} onChange={(v) => u({ issuer: v })} /><Field label="Year" value={i.year} max={10} onChange={(v) => u({ year: v })} /></div></>} />
              <h3>Achievements</h3>
              <ChipInput items={data.achievements} onChange={(v) => patch({ achievements: v })} placeholder="e.g. Speaker at a conference" suggestions={['Employee of the Year', 'Dean’s List', 'Published author', 'Scholarship recipient', 'Hackathon winner', 'Open-source contributor', 'Conference speaker', 'Team award']} />
            </>}

            {step === 'design' && <>
              <h3>Template</h3>
              <div className="templates">{TEMPLATES.map((t) => <button key={t} className={settings.template === t ? 'on' : ''} onClick={() => patchSettings({ template: t })}><b>{t}</b><small>{TEMPLATE_INFO[t]}</small></button>)}</div>
              <h3>Colors</h3>
              <div className="palettes">{PALETTES.map(([a, b]) => <button key={a} aria-label={`Palette ${a}`} className={settings.primary === a && settings.accent === b ? 'on' : ''} style={{ background: `linear-gradient(135deg,${a} 50%,${b} 50%)` }} onClick={() => patchSettings({ primary: a, accent: b })} />)}</div>
              <div className="two"><label className="field"><span className="field-label">Primary</span><input type="color" value={settings.primary} onChange={(e) => patchSettings({ primary: e.target.value })} /></label><label className="field"><span className="field-label">Accent</span><input type="color" value={settings.accent} onChange={(e) => patchSettings({ accent: e.target.value })} /></label></div>
              <div className="two">
                <label className="field"><span className="field-label">Typography</span><select value={settings.font} onChange={(e) => patchSettings({ font: e.target.value as FontKey })}>{Object.entries(FONTS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}</select></label>
                <label className="field"><span className="field-label">Portfolio theme</span><select value={settings.theme} onChange={(e) => patchSettings({ theme: e.target.value as ThemePref })}><option value="system">Match visitor’s device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
              </div>
              <h3>Visible sections</h3>
              <div className="toggles">{(Object.keys(SECTION_LABELS) as SectionKey[]).map((k) => <label key={k}><input type="checkbox" checked={!settings.hidden.includes(k)} onChange={(e) => patchSettings({ hidden: e.target.checked ? settings.hidden.filter((h) => h !== k) : [...settings.hidden, k] })} />{SECTION_LABELS[k]}</label>)}</div>
              <small className="hint">Sections with no content are hidden automatically. Currently shown: {sections.map((s) => SECTION_LABELS[s]).join(', ') || 'none'}.</small>
            </>}

            {step === 'publish' && <>
              <h3>Readiness · {score}%</h3>
              <ul className="checks">{checks.map((c) => <li key={c.text} className={c.ok ? 'ok' : ''}>{c.ok ? '✓' : '○'} {c.text}</li>)}</ul>
              <h3>Export</h3>
              <div className="actions">
                <button className="btn primary" onClick={exportHtml}>Download website (.html)</button>
                <button className="btn ghost" onClick={exportPdf}>Save as PDF</button>
                <button className="btn ghost" onClick={exportResume}>Resume / CV PDF</button>
                <button className="btn ghost" onClick={copyHtml}>Copy HTML</button>
                <button className="btn ghost" onClick={openPreviewTab}>Open full preview</button>
              </div>
              <p className="help"><b>How to publish:</b> upload the downloaded file as <code>index.html</code> to GitHub Pages, Netlify Drop, Vercel or any web host.</p>
              <h3>Backup</h3>
              <div className="actions"><button className="btn ghost" onClick={exportJson}>Export backup</button><button className="btn ghost" onClick={() => importRef.current?.click()}>Import backup</button><button className="btn ghost danger" onClick={() => setConfirmReset(true)}>Start over</button></div>
              <input ref={importRef} hidden type="file" accept="application/json,.json" onChange={importJson} />
            </>}
          </div>

          <div className="step-nav">
            <button className="btn ghost small" disabled={stepIndex === 0} onClick={() => setStep(STEPS[stepIndex - 1].id)}>← Back</button>
            <button className="btn primary small" disabled={stepIndex === STEPS.length - 1} onClick={() => setStep(STEPS[stepIndex + 1].id)}>Next →</button>
          </div>
        </div>

        <div className={`preview ${pane === 'edit' ? 'hide-m' : ''}`}>
          <div className="preview-bar">
            <div className="devices" role="group" aria-label="Preview size">{([['desktop', 'Desktop'], ['tablet', 'Tablet'], ['mobile', 'Phone']] as const).map(([d, label]) => <button key={d} className={device === d ? 'on' : ''} onClick={() => setDevice(d)}>{label}</button>)}</div>
            <button className="btn ghost small" onClick={openPreviewTab}>Open in new tab ↗</button>
          </div>
          <PreviewFrame srcDoc={srcDoc} device={device} url={`${slug(p.name || 'your-name')}.com`} />
          {sections.length === 0 && <p className="preview-hint">Add details on the left and watch your site appear here instantly.</p>}
        </div>
      </div>
    </section>

    <section className="faq" id="faq">
      <div className="section-head"><p className="eyebrow">Questions</p><h2>Things people usually ask</h2></div>
      <div className="faq-list">
        {[['Is it really free?', 'Yes. The builder runs entirely in your browser, so there is no server cost to pass on to you.'],
          ['Where is my information stored?', 'In your browser’s local storage, on this device only. Clear your browser data and it is gone, so export a backup if it matters.'],
          ['How do I get it online?', 'Download the HTML file, rename it to index.html and upload it to GitHub Pages, Netlify, Vercel or your own hosting.'],
          ['Can I edit the page afterwards?', 'Come back to this page, change anything and download again. You can also open the HTML file in any code editor.'],
          ['Will the contact form send email?', 'It opens your visitor’s email app with the message filled in, so there is no server to maintain and no spam inbox to manage.']].map(([q, a]) =>
          <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </section>
    </main>

    <footer className="site-footer">
      <div className="footer-brand"><a className="brand" href="#top"><Logo size={30} />FolioSpark</a><p>Create a portfolio website and matching resume or CV, with your details saved in your browser.</p></div>
      <nav aria-label="FolioSpark links"><strong>FolioSpark</strong><a href="/about.html">About us</a><a href="/contact.html">Contact</a><a href="mailto:nikhil3311n@gmail.com">Email support</a><a href="/terms.html">Terms and conditions</a><a href="/privacy.html">Privacy policy</a><a href="/cookies.html">Cookie policy</a></nav>
      <nav aria-label="External links"><strong>External</strong><a href="https://developwithnikhil.com/">Develop With Nikhil</a></nav>
      <p className="footer-credit">© {new Date().getFullYear()} Nikhil Patil - All Rights Reserved. Designed and Developed by Nikhil Patil. Contact: <a href="https://developwithnikhil.com/">developwithnikhil.com</a></p>
    </footer>

    {confirmReset && <Modal title="Start a new portfolio?" onClose={() => setConfirmReset(false)}>
      <p>This clears all your content and design settings. You can undo right after, or restore from a backup.</p>
      <div className="actions"><button className="btn ghost" onClick={() => setConfirmReset(false)}>Cancel</button><button className="btn primary" onClick={reset}>Yes, start over</button></div>
    </Modal>}
    {toast && <div className={`toast ${toast.error ? 'err' : ''}`} role="status">{toast.error ? '⚠' : '✓'} {toast.text}</div>}
  </div>
}
