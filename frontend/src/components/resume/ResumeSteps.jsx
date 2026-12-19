import React from 'react'
import { Field, TextArea, EntryCard, AddButton } from './FormFields'

/* ---------- empty entry creators ---------- */

let counter = 0
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

export const newExperience = () => ({ id: uid(), company: '', role: '', duration: '', description: '' })
export const newProject = () => ({ id: uid(), name: '', techStack: '', github: '', liveLink: '', description: '' })
export const newEducation = () => ({ id: uid(), college: '', degree: '', branch: '', cgpa: '', year: '' })
export const newCertification = () => ({ id: uid(), name: '', issuer: '', year: '', link: '' })
export const newActivity = () => ({ id: uid(), title: '', org: '', duration: '', description: '' })

export const emptyResume = () => ({
    personal: { fullName: '', headline: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '' },
    summary: '',
    skills: '',
    experience: [newExperience()],
    projects: [newProject()],
    education: [newEducation()],
    certifications: [newCertification()],
    achievements: '',
    activities: [newActivity()],
    languages: '',
    interests: '',
})

/* ---------- steps config ---------- */

export const STEPS = [
    { key: 'personal', title: 'Personal Information', subtitle: 'Your basic contact details' },
    { key: 'summary', title: 'Professional Summary', subtitle: 'A quick intro about yourself' },
    { key: 'skills', title: 'Skills', subtitle: 'Your technical skills' },
    { key: 'experience', title: 'Work Experience', subtitle: 'Jobs & internships. Fresher? Leave it empty to skip' },
    { key: 'projects', title: 'Projects', subtitle: 'Projects you have built' },
    { key: 'education', title: 'Education', subtitle: 'Your academic background' },
    { key: 'certifications', title: 'Certifications', subtitle: 'Courses & certificates (optional)' },
    { key: 'achievements', title: 'Achievements', subtitle: 'Awards, hackathons, rankings (optional)' },
    { key: 'activities', title: 'Leadership & Activities', subtitle: 'Clubs, events, volunteering, positions held (optional)' },
    { key: 'more', title: 'Languages & Interests', subtitle: 'A few personal details (optional)' },
]

/* ---------- helpers for list steps ---------- */

const useListHandlers = (data, setData, key, creator) => {
    const list = data[key]

    const update = (id, field, value) =>
        setData({ ...data, [key]: list.map((it) => (it.id === id ? { ...it, [field]: value } : it)) })

    const remove = (id) => setData({ ...data, [key]: list.filter((it) => it.id !== id) })

    const add = () => setData({ ...data, [key]: [...list, creator()] })

    return { list, update, remove, add }
}

/* ---------- step bodies ---------- */

const PersonalStep = ({ data, setData }) => {
    const p = data.personal
    const set = (field) => (value) => setData({ ...data, personal: { ...p, [field]: value } })

    return (
        <div className='space-y-4'>
            <Field label='Full name' value={p.fullName} onChange={set('fullName')} placeholder='Rahul Sharma' />
            <Field label='Professional title' value={p.headline || ''} onChange={set('headline')} placeholder='Full Stack Developer | MERN' />
            <Field label='Email' type='email' value={p.email} onChange={set('email')} placeholder='rahul@email.com' />
            <Field label='Phone' type='tel' value={p.phone} onChange={set('phone')} placeholder='+91 9876543210' />
            <Field label='Location' value={p.location} onChange={set('location')} placeholder='Jhansi, UP' />
            <Field label='LinkedIn URL' value={p.linkedin} onChange={set('linkedin')} placeholder='linkedin.com/in/rahul' />
            <Field label='GitHub URL' value={p.github} onChange={set('github')} placeholder='github.com/rahul' />
            <Field label='Portfolio / Website' value={p.portfolio || ''} onChange={set('portfolio')} placeholder='rahul.dev' />
        </div>
    )
}

const SummaryStep = ({ data, setData }) => (
    <TextArea
        label='Professional summary'
        rows={5}
        value={data.summary}
        onChange={(v) => setData({ ...data, summary: v })}
        placeholder='Backend Developer with 2+ years of experience building scalable Node.js and MongoDB applications...'
        hint='Leave empty to skip this section.'
    />
)

const SkillsStep = ({ data, setData }) => (
    <TextArea
        label='Skills (comma separated)'
        rows={4}
        value={data.skills}
        onChange={(v) => setData({ ...data, skills: v })}
        placeholder='JavaScript, TypeScript, React, Node.js, Express, MongoDB, Redis, Docker, AWS, Git'
        hint='Separate each skill with a comma.'
    />
)

const ExperienceStep = ({ data, setData }) => {
    const { list, update, remove, add } = useListHandlers(data, setData, 'experience', newExperience)

    return (
        <div className='space-y-4'>
            {list.map((e) => (
                <EntryCard key={e.id} onRemove={() => remove(e.id)}>
                    <Field label='Company' value={e.company} onChange={(v) => update(e.id, 'company', v)} placeholder='ABC Technologies' />
                    <Field label='Role' value={e.role} onChange={(v) => update(e.id, 'role', v)} placeholder='Backend Developer' />
                    <Field label='Duration' value={e.duration} onChange={(v) => update(e.id, 'duration', v)} placeholder='Jan 2023 – Dec 2024' />
                    <TextArea
                        label='Description'
                        rows={3}
                        value={e.description}
                        onChange={(v) => update(e.id, 'description', v)}
                        placeholder={'• Built REST APIs\n• Improved performance by 40%'}
                    />
                </EntryCard>
            ))}
            <AddButton label='Add Experience' onClick={add} />
        </div>
    )
}

const ProjectsStep = ({ data, setData }) => {
    const { list, update, remove, add } = useListHandlers(data, setData, 'projects', newProject)

    return (
        <div className='space-y-4'>
            {list.map((p) => (
                <EntryCard key={p.id} onRemove={() => remove(p.id)}>
                    <Field label='Project name' value={p.name} onChange={(v) => update(p.id, 'name', v)} placeholder='InterviewOS' />
                    <Field label='Tech stack' value={p.techStack} onChange={(v) => update(p.id, 'techStack', v)} placeholder='React, Node.js, MongoDB' />
                    <Field label='GitHub link' value={p.github} onChange={(v) => update(p.id, 'github', v)} placeholder='github.com/rahul/interviewos' />
                    <Field label='Live demo link' value={p.liveLink || ''} onChange={(v) => update(p.id, 'liveLink', v)} placeholder='interviewos.vercel.app' />
                    <TextArea
                        label='Description'
                        rows={3}
                        value={p.description}
                        onChange={(v) => update(p.id, 'description', v)}
                        placeholder='AI-powered interview preparation platform with mock interviews and resume builder.'
                    />
                </EntryCard>
            ))}
            <AddButton label='Add Project' onClick={add} />
        </div>
    )
}

const EducationStep = ({ data, setData }) => {
    const { list, update, remove, add } = useListHandlers(data, setData, 'education', newEducation)

    return (
        <div className='space-y-4'>
            {list.map((ed) => (
                <EntryCard key={ed.id} onRemove={() => remove(ed.id)}>
                    <Field label='College / University' value={ed.college} onChange={(v) => update(ed.id, 'college', v)} placeholder='SR Group of Institutions' />
                    <Field label='Degree' value={ed.degree} onChange={(v) => update(ed.id, 'degree', v)} placeholder='B.Tech' />
                    <Field label='Branch' value={ed.branch} onChange={(v) => update(ed.id, 'branch', v)} placeholder='Computer Science' />
                    <Field label='CGPA' value={ed.cgpa} onChange={(v) => update(ed.id, 'cgpa', v)} placeholder='8.5' />
                    <Field label='Year' value={ed.year} onChange={(v) => update(ed.id, 'year', v)} placeholder='2021 – 2025' />
                </EntryCard>
            ))}
            <AddButton label='Add Education' onClick={add} />
        </div>
    )
}

const CertificationsStep = ({ data, setData }) => {
    const { list, update, remove, add } = useListHandlers(data, setData, 'certifications', newCertification)

    return (
        <div className='space-y-4'>
            {list.map((c) => (
                <EntryCard key={c.id} onRemove={() => remove(c.id)}>
                    <Field label='Certificate name' value={c.name} onChange={(v) => update(c.id, 'name', v)} placeholder='Full Stack Web Development' />
                    <Field label='Issued by' value={c.issuer} onChange={(v) => update(c.id, 'issuer', v)} placeholder='Coursera / NPTEL / Udemy' />
                    <Field label='Year' value={c.year} onChange={(v) => update(c.id, 'year', v)} placeholder='2025' />
                    <Field label='Certificate link (optional)' value={c.link} onChange={(v) => update(c.id, 'link', v)} placeholder='coursera.org/verify/ABC123' />
                </EntryCard>
            ))}
            <AddButton label='Add Certification' onClick={add} />
        </div>
    )
}

const AchievementsStep = ({ data, setData }) => (
    <TextArea
        label='Achievements (one per line)'
        rows={6}
        value={data.achievements || ''}
        onChange={(v) => setData({ ...data, achievements: v })}
        placeholder={'• Winner, College Hackathon 2025 (team of 4)\n• Solved 300+ problems on LeetCode\n• Ranked in top 5% in NPTEL Java exam'}
        hint='Write each achievement on a new line. Leave empty to skip this section.'
    />
)

const ActivitiesStep = ({ data, setData }) => {
    const { list, update, remove, add } = useListHandlers(data, setData, 'activities', newActivity)

    return (
        <div className='space-y-4'>
            {list.map((a) => (
                <EntryCard key={a.id} onRemove={() => remove(a.id)}>
                    <Field label='Position / Activity' value={a.title} onChange={(v) => update(a.id, 'title', v)} placeholder='Technical Head' />
                    <Field label='Club / Organisation' value={a.org} onChange={(v) => update(a.id, 'org', v)} placeholder='Coding Club, RITM' />
                    <Field label='Duration' value={a.duration} onChange={(v) => update(a.id, 'duration', v)} placeholder='2024 – Present' />
                    <TextArea
                        label='Description'
                        rows={3}
                        value={a.description}
                        onChange={(v) => update(a.id, 'description', v)}
                        placeholder={'• Organised a 2-day hackathon with 150+ participants\n• Led a team of 8 volunteers'}
                    />
                </EntryCard>
            ))}
            <AddButton label='Add Activity' onClick={add} />
        </div>
    )
}

const MoreStep = ({ data, setData }) => (
    <div className='space-y-4'>
        <Field
            label='Languages'
            value={data.languages || ''}
            onChange={(v) => setData({ ...data, languages: v })}
            placeholder='English (Fluent), Hindi (Native)'
        />
        <Field
            label='Interests / Hobbies'
            value={data.interests || ''}
            onChange={(v) => setData({ ...data, interests: v })}
            placeholder='Open-source, Chess, Public speaking'
        />
    </div>
)

const BODIES = {
    personal: PersonalStep,
    summary: SummaryStep,
    skills: SkillsStep,
    experience: ExperienceStep,
    projects: ProjectsStep,
    education: EducationStep,
    certifications: CertificationsStep,
    achievements: AchievementsStep,
    activities: ActivitiesStep,
    more: MoreStep,
}

export const StepBody = ({ stepKey, data, setData }) => {
    const Body = BODIES[stepKey]
    return <Body data={data} setData={setData} />
}
