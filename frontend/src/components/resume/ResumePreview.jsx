
import React, { useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiDownload } from 'react-icons/fi'
import { useCoins } from '../../../apis/user.api.js'

/* ------------------------------------------------------------------ */
/*  helpers                                                            */
/* ------------------------------------------------------------------ */

const toUrl = (v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`)
const stripProtocol = (v) => v.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

const toLines = (text = '') =>
    text
        .split('\n')
        .map((l) => l.replace(/^\s*[•\-*·▪]\s*/, '').trim())
        .filter(Boolean)

const toSkillList = (text = '') =>
    text
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean)

const has = (...vals) => vals.some((v) => v && String(v).trim())

/* ------------------------------------------------------------------ */
/*  paper + print styles                                               */
/* ------------------------------------------------------------------ */

const PAPER_WIDTH = 794

const css = `
.rb-paper {
  width: ${PAPER_WIDTH}px;
  min-height: 1123px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 48px 54px;
  background: #fff;
  color: #111;
  font-family: "Times New Roman", Times, "Liberation Serif", serif;
  font-size: 13.5px;
  line-height: 1.38;
  box-shadow: 0 12px 40px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.08);
}
.rb-name { text-align:center; font-size: 27px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; line-height: 1.15; }
.rb-headline { text-align:center; font-size: 14px; font-style: italic; margin-top: 4px; color:#222; }
.rb-contact { text-align:center; font-size: 12.5px; margin-top: 6px; color:#222; }
.rb-contact a, .rb-contact span { white-space: nowrap; }
.rb-contact .sep { margin: 0 7px; color:#777; }
.rb-rule { border: 0; border-top: 1.5px solid #111; margin: 10px 0 0; }
.rb-h { font-size: 13.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin: 15px 0 5px; padding-bottom: 2px; border-bottom: 1px solid #555; break-after: avoid; }
.rb-row { display:flex; justify-content:space-between; gap: 12px; align-items: baseline; }
.rb-entry { margin-bottom: 8px; break-inside: avoid; }
.rb-title { font-weight: 700; }
.rb-muted { color:#333; font-style: italic; }
.rb-date { white-space: nowrap; font-size: 12.5px; }
.rb-ul { margin: 2px 0 0; padding-left: 18px; list-style: disc; }
.rb-ul li { margin: 1px 0; }
.rb-link { color:#111; text-decoration: none; }
.rb-p { margin: 0; text-align: left; }

@page { size: A4; margin: 0; }

@media print {
  html, body { background: #fff !important; }
  .rb-noprint { display: none !important; }
  .rb-stage { padding: 0 !important; background: #fff !important; }
  .rb-scale-wrap { width: auto !important; height: auto !important; }
  .rb-scale-inner { transform: none !important; width: 100% !important; }
  .rb-paper {
    zoom: 1 !important;
    width: 100% !important;
    min-height: 0 !important;
    box-shadow: none !important;
    margin: 0 !important;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }
}
`

/* ------------------------------------------------------------------ */
/*  Paper                                                              */
/* ------------------------------------------------------------------ */

const Paper = ({ data }) => {
    const p = data.personal
    const skills = toSkillList(data.skills)

    const contact = [
        p.email && { text: p.email, href: `mailto:${p.email}` },
        p.phone && { text: p.phone },
        p.location && { text: p.location },
        p.linkedin && { text: stripProtocol(p.linkedin), href: toUrl(p.linkedin) },
        p.github && { text: stripProtocol(p.github), href: toUrl(p.github) },
        p.portfolio && { text: stripProtocol(p.portfolio), href: toUrl(p.portfolio) },
    ].filter(Boolean)

    const experience = data.experience.filter((e) => has(e.company, e.role, e.duration, e.description))
    const projects = data.projects.filter((x) => has(x.name, x.techStack, x.github, x.liveLink, x.description))
    const education = data.education.filter((e) => has(e.college, e.degree, e.branch, e.cgpa, e.year))
    const certifications = (data.certifications || []).filter((c) => has(c.name, c.issuer, c.year, c.link))
    const activities = (data.activities || []).filter((a) => has(a.title, a.org, a.duration, a.description))
    const achievements = toLines(data.achievements || '')
    const languages = toSkillList(data.languages || '')
    const interests = toSkillList(data.interests || '')

    return (
        <div className='rb-paper' id='resume-paper'>

            <div className='rb-name'>{p.fullName?.trim() || 'Your Name'}</div>

            {has(p.headline) && <div className='rb-headline'>{p.headline.trim()}</div>}

            {contact.length > 0 && (
                <div className='rb-contact'>
                    {contact.map((c, i) => (
                        <React.Fragment key={i}>
                            {i > 0 && <span className='sep'>|</span>}
                            {c.href ? (
                                <a className='rb-link' href={c.href}>{c.text}</a>
                            ) : (
                                <span>{c.text}</span>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            )}

            <hr className='rb-rule' />

            {has(data.summary) && (
                <>
                    <div className='rb-h'>Professional Summary</div>
                    <p className='rb-p'>{data.summary.trim()}</p>
                </>
            )}

            {skills.length > 0 && (
                <>
                    <div className='rb-h'>Skills</div>
                    <p className='rb-p'>{skills.join(', ')}</p>
                </>
            )}

            {experience.length > 0 && (
                <>
                    <div className='rb-h'>Work Experience</div>
                    {experience.map((e) => (
                        <div className='rb-entry' key={e.id}>
                            <div className='rb-row'>
                                <div>
                                    <span className='rb-title'>{e.role}</span>
                                    {has(e.role, e.company) && e.role && e.company ? ' — ' : ''}
                                    <span>{e.company}</span>
                                </div>
                                <div className='rb-date'>{e.duration}</div>
                            </div>
                            {toLines(e.description).length > 0 && (
                                <ul className='rb-ul'>
                                    {toLines(e.description).map((l, i) => <li key={i}>{l}</li>)}
                                </ul>
                            )}
                        </div>
                    ))}
                </>
            )}

            {projects.length > 0 && (
                <>
                    <div className='rb-h'>Projects</div>
                    {projects.map((x) => (
                        <div className='rb-entry' key={x.id}>
                            <div className='rb-row'>
                                <div>
                                    <span className='rb-title'>{x.name}</span>
                                    {x.techStack && <span className='rb-muted'>{x.name ? ' | ' : ''}{x.techStack}</span>}
                                </div>
                                {(x.github || x.liveLink) && (
                                    <div className='rb-date'>
                                        {x.github && (
                                            <a className='rb-link' href={toUrl(x.github)}>{stripProtocol(x.github)}</a>
                                        )}
                                        {x.github && x.liveLink ? ' | ' : ''}
                                        {x.liveLink && (
                                            <a className='rb-link' href={toUrl(x.liveLink)}>{stripProtocol(x.liveLink)}</a>
                                        )}
                                    </div>
                                )}
                            </div>
                            {toLines(x.description).length > 0 && (
                                <ul className='rb-ul'>
                                    {toLines(x.description).map((l, i) => <li key={i}>{l}</li>)}
                                </ul>
                            )}
                        </div>
                    ))}
                </>
            )}

            {education.length > 0 && (
                <>
                    <div className='rb-h'>Education</div>
                    {education.map((e) => {
                        const degree = [e.degree, e.branch].filter((v) => v?.trim()).join(' in ')
                        const detail = [degree, e.cgpa?.trim() && `CGPA: ${e.cgpa.trim()}`].filter(Boolean).join(' | ')
                        return (
                            <div className='rb-entry' key={e.id}>
                                <div className='rb-row'>
                                    <div className='rb-title'>{e.college}</div>
                                    <div className='rb-date'>{e.year}</div>
                                </div>
                                {detail && <div>{detail}</div>}
                            </div>
                        )
                    })}
                </>
            )}

            {certifications.length > 0 && (
                <>
                    <div className='rb-h'>Certifications</div>
                    {certifications.map((c) => (
                        <div className='rb-entry' key={c.id}>
                            <div className='rb-row'>
                                <div>
                                    <span className='rb-title'>{c.name}</span>
                                    {c.issuer && <span className='rb-muted'>{c.name ? ' | ' : ''}{c.issuer}</span>}
                                    {c.link && (
                                        <>
                                            {' | '}
                                            <a className='rb-link' href={toUrl(c.link)}>{stripProtocol(c.link)}</a>
                                        </>
                                    )}
                                </div>
                                <div className='rb-date'>{c.year}</div>
                            </div>
                        </div>
                    ))}
                </>
            )}

            {achievements.length > 0 && (
                <>
                    <div className='rb-h'>Achievements</div>
                    <ul className='rb-ul'>
                        {achievements.map((l, i) => <li key={i}>{l}</li>)}
                    </ul>
                </>
            )}

            {activities.length > 0 && (
                <>
                    <div className='rb-h'>Leadership &amp; Activities</div>
                    {activities.map((a) => (
                        <div className='rb-entry' key={a.id}>
                            <div className='rb-row'>
                                <div>
                                    <span className='rb-title'>{a.title}</span>
                                    {has(a.title, a.org) && a.title && a.org ? ' — ' : ''}
                                    <span>{a.org}</span>
                                </div>
                                <div className='rb-date'>{a.duration}</div>
                            </div>
                            {toLines(a.description).length > 0 && (
                                <ul className='rb-ul'>
                                    {toLines(a.description).map((l, i) => <li key={i}>{l}</li>)}
                                </ul>
                            )}
                        </div>
                    ))}
                </>
            )}

            {languages.length > 0 && (
                <>
                    <div className='rb-h'>Languages</div>
                    <p className='rb-p'>{languages.join(', ')}</p>
                </>
            )}

            {interests.length > 0 && (
                <>
                    <div className='rb-h'>Interests</div>
                    <p className='rb-p'>{interests.join(', ')}</p>
                </>
            )}
        </div>
    )
}

/* ------------------------------------------------------------------ */
/*  Preview page                                                       */
/* ------------------------------------------------------------------ */

const ResumePreview = ({ data, onBack, onCoinUpdate }) => {

    const [scale, setScale] = useState(1)
    const [paperHeight, setPaperHeight] = useState(1123)
    const [downloading, setDownloading] = useState(false)
    const [error, setError] = useState('')
    const stageRef = useRef(null)
    const paperRef = useRef(null)

    // Paper hamesha screen ki width me fit ho (mobile par chhota dikhe, cut na ho)
    useEffect(() => {
        const stage = stageRef.current
        const paper = paperRef.current
        if (!stage || !paper) return

        const fit = () => {
            const available = stage.clientWidth - 24
            setScale(Math.min(1, Math.max(0.2, available / PAPER_WIDTH)))
            setPaperHeight(paper.offsetHeight)
        }

        fit()

        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null
        ro?.observe(stage)
        ro?.observe(paper)
        window.addEventListener('resize', fit)

        return () => {
            ro?.disconnect()
            window.removeEventListener('resize', fit)
        }
    }, [])

    // 5 coins deduct karke PDF download
    const handleDownload = async () => {
        if (downloading) return

        try {
            setDownloading(true)
            setError('')

            const coinResponse = await useCoins({
                coins: 5,
                action: 'resume-builder-pdf-download'
            })

            if (!coinResponse?.success) {
                throw new Error(
                    coinResponse?.message || '5 coins could not be deducted. Please try again.'
                )
            }

            // Parent component me updated balance bhejo
            onCoinUpdate?.(coinResponse.interviewCoin)

            const prevTitle = document.title
            const name = data.personal.fullName?.trim() || 'Resume'
            document.title = `${name} - Resume`

            window.addEventListener(
                'afterprint',
                () => { document.title = prevTitle },
                { once: true }
            )

            window.print()

        } catch (err) {
            console.error('PDF download error:', err)
            setError(
                err?.response?.data?.message ||
                err?.message ||
                'Something went wrong. Please try again.'
            )
        } finally {
            setDownloading(false)
        }
    }

    return (
        <div className='min-h-screen bg-[#F8F9FA]'>
            <style>{css}</style>

            {/* toolbar */}
            <div className='rb-noprint sticky top-0 z-20 border-b border-black/8 bg-white/85 backdrop-blur-xl'>
                <div className='mx-auto flex max-w-4xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3'>
                    <div className='min-w-0'>
                        <h1 className='truncate text-base font-bold text-[#0A0A0A]'>Resume Preview</h1>
                        <p className='truncate text-[11px] text-black/45'>
                            Review your resume before downloading
                        </p>
                    </div>

                    <div className='flex items-center gap-2 sm:shrink-0'>
                        <button
                            onClick={onBack}
                            className='flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-black/12 bg-white px-3 text-xs font-medium text-black/70 transition-colors hover:bg-black/5 sm:flex-none'
                        >
                            <FiArrowLeft size={13} />
                            <span><span className='hidden sm:inline'>Back to </span>Edit</span>
                        </button>

                        <button
                            onClick={handleDownload}
                            disabled={downloading}
                            className='flex h-9 flex-[2] items-center justify-center gap-1.5 rounded-lg bg-black px-3.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none'
                        >
                            <FiDownload size={13} />
                            <span>
                                {downloading ? 'Processing...' : 'Download PDF · 5 Coins'}
                            </span>
                        </button>
                    </div>
                </div>

                {error && (
                    <p className='mx-auto max-w-4xl px-4 pb-3 text-xs font-medium text-red-600'>
                        {error}
                    </p>
                )}
            </div>

            {/* paper */}
            <div ref={stageRef} className='rb-stage overflow-x-hidden px-3 py-6 sm:py-8'>
                <div
                    className='rb-scale-wrap mx-auto'
                    style={{ width: PAPER_WIDTH * scale, height: paperHeight * scale }}
                >
                    <div
                        className='rb-scale-inner'
                        style={{
                            width: PAPER_WIDTH,
                            transform: `scale(${scale})`,
                            transformOrigin: 'top left'
                        }}
                    >
                        <div ref={paperRef}>
                            <Paper data={data} />
                        </div>
                    </div>
                </div>
                <p className='rb-noprint mx-auto mt-5 max-w-md text-center text-[11px] text-black/40'>
                    Clicking Download PDF opens the print window. Choose <b>Save as PDF</b> as the destination
                    and turn off Headers and footers.
                </p>
            </div>
        </div>
    )
}

export default ResumePreview
