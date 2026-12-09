export type Experience = { id: string; company: string; role: string; startDate: string; endDate: string; description: string }
export type Education = { id: string; institution: string; degree: string; startDate: string; endDate: string }
export type Project = { id: string; name: string; description: string; technologies: string[]; image: string; github: string; live: string }
export type Certification = { id: string; name: string; issuer: string; year: string }

export type Portfolio = {
  personal: { name: string; title: string; bio: string; location: string; email: string; phone: string; profileImage: string; resume: string; availability: string }
  social: { github: string; linkedin: string; twitter: string; website: string }
  skills: string[]
  experience: Experience[]
  education: Education[]
  projects: Project[]
  certifications: Certification[]
  achievements: string[]
}

export type TemplateName = 'Minimal' | 'Modern' | 'Creative' | 'Professional' | 'Developer' | 'Editorial' | 'Centered' | 'Classic'
export type ThemePref = 'light' | 'dark' | 'system'
export type FontKey = 'sans' | 'serif' | 'mono' | 'humanist'
export type SectionKey = 'skills' | 'projects' | 'experience' | 'education' | 'certifications' | 'achievements' | 'contact'

export type Settings = {
  template: TemplateName
  primary: string
  accent: string
  font: FontKey
  theme: ThemePref
  hidden: SectionKey[]
}

export const TEMPLATES: TemplateName[] = ['Minimal', 'Modern', 'Creative', 'Professional', 'Developer', 'Editorial', 'Centered', 'Classic']
export const FONTS: Record<FontKey, { label: string; stack: string; google: string }> = {
  sans: { label: 'Modern sans (Plus Jakarta Sans)', stack: "'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", google: 'Plus+Jakarta+Sans:wght@400..800' },
  serif: { label: 'Editorial serif (Fraunces)', stack: "'Fraunces',Georgia,'Times New Roman',serif", google: 'Fraunces:opsz,wght@9..144,400..800' },
  mono: { label: 'Technical mono (JetBrains Mono)', stack: "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace", google: 'JetBrains+Mono:wght@400..800' },
  humanist: { label: 'Friendly (Outfit)', stack: "'Outfit','Trebuchet MS','Segoe UI',sans-serif", google: 'Outfit:wght@400..800' },
}
export const SECTION_LABELS: Record<SectionKey, string> = {
  skills: 'Skills', projects: 'Projects', experience: 'Experience', education: 'Education',
  certifications: 'Certifications', achievements: 'Achievements', contact: 'Contact',
}

export const EMPTY_PORTFOLIO: Portfolio = {
  personal: { name: '', title: '', bio: '', location: '', email: '', phone: '', profileImage: '', resume: '', availability: '' },
  social: { github: '', linkedin: '', twitter: '', website: '' },
  skills: [], experience: [], education: [], projects: [], certifications: [], achievements: [],
}

export const DEFAULT_SETTINGS: Settings = { template: 'Modern', primary: '#6d4aff', accent: '#14c8e8', font: 'sans', theme: 'system', hidden: [] }

export const uid = () => Math.random().toString(36).slice(2, 10)
