import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, animate, useReducedMotion } from 'motion/react'
import {
    FiUploadCloud,
    FiArrowLeft,
    FiCheckCircle,
    FiAlertCircle,
    FiZap,
    FiTrendingUp,
    FiUser,
    FiCode,
    FiRefreshCw,
} from 'react-icons/fi'

import api from '../utils/axios'

import { useDispatch, useSelector } from 'react-redux'
import { setResume } from '../redux/resumeSlice'
import { useCoins } from '../../apis/user.api'

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

// score -> label + ring color
const getScoreMeta = (score) => {
    if (score >= 90) return { label: 'Excellent', color: '#22C55E' }
    if (score >= 75) return { label: 'Good', color: '#4ADE80' }
    if (score >= 60) return { label: 'Average', color: '#F59E0B' }
    if (score >= 40) return { label: 'Below average', color: '#F97316' }
    return { label: 'Needs work', color: '#EF4444' }
}

// chip colors (light pill on dark card, jaise reference me hai)
const CHIP = {
    good: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]',
    warn: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
    bad: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
    accent: 'bg-[#FDF2FF] text-[#A21CAF] border-[#F5D0FE]',
    plain: 'bg-white/[0.08] text-white/80 border-white/10',
}

/* ------------------------------------------------------------------ */
/*  Small components                                                   */
/* ------------------------------------------------------------------ */

const Navbar = ({ label }) => {
    const navigate = useNavigate()

    return (
        <motion.nav
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className='fixed inset-x-0 top-0 z-20 border-b border-black/8 bg-white/70 backdrop-blur-xl'
        >
            <div className='mx-auto flex h-12 max-w-7xl items-center justify-start gap-3 px-3 sm:px-5'>
                <button
                    onClick={() => navigate('/dashboard')}
                    className='flex h-7 w-7 items-center justify-center rounded-lg text-black/50 transition-colors hover:bg-black/5 hover:text-black'
                    title='Back to Dashboard'
                >
                    <FiArrowLeft size={16} />
                </button>

                <div onClick={() => navigate('/dashboard')} className='flex cursor-pointer items-center gap-1.5'>
                    <span className='text-sm font-extrabold text-[#0A0A0A] sm:text-base'>CrackInterview</span>
                    <span className='hidden rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-black/50 sm:block'>
                        {label}
                    </span>
                </div>
            </div>
        </motion.nav>
    )
}

// Circular score ring (0-100), load par ek baar animate hota hai
const ScoreRing = ({ score, color }) => {
    const reduceMotion = useReducedMotion()
    const [shown, setShown] = useState(reduceMotion ? score : 0)

    const R = 52
    const C = 2 * Math.PI * R
    const offset = C - (Math.min(100, Math.max(0, shown)) / 100) * C

    useEffect(() => {
        if (reduceMotion) {
            setShown(score)
            return
        }
        const controls = animate(0, score, {
            duration: 1.3,
            ease: 'easeOut',
            onUpdate: (v) => setShown(Math.round(v)),
        })
        return () => controls.stop()
    }, [score, reduceMotion])

    return (
        <div className='relative h-[116px] w-[116px] shrink-0 sm:h-[132px] sm:w-[132px]'>
            <svg viewBox='0 0 120 120' className='h-full w-full -rotate-90'>
                <circle cx='60' cy='60' r={R} fill='none' stroke='rgba(255,255,255,0.1)' strokeWidth='9' />
                <circle
                    cx='60'
                    cy='60'
                    r={R}
                    fill='none'
                    stroke={color}
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeDasharray={C}
                    strokeDashoffset={offset}
                />
            </svg>

            <div className='absolute inset-0 flex items-baseline justify-center gap-0.5 pt-[38%]'>
                <span className='text-3xl font-extrabold leading-none text-white sm:text-4xl'>{shown}</span>
                <span className='text-xs text-white/40'>/100</span>
            </div>
        </div>
    )
}

// Dark card + title + chips
const Section = ({ icon, iconClass, title, items = [], chip = 'plain', className = '' }) => {
    if (!items?.length) return null

    return (
        <div className={`rounded-2xl bg-[#111214] p-4 sm:p-5 ${className}`}>
            <div className='mb-3 flex items-center gap-2'>
                <span className={iconClass}>{icon}</span>
                <h3 className='text-sm font-semibold text-white'>{title}</h3>
            </div>

            <div className='flex flex-wrap gap-2'>
                {items.map((item, i) => (
                    <span
                        key={i}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium leading-snug sm:text-xs ${CHIP[chip]}`}
                    >
                        {typeof item === 'string' ? item : JSON.stringify(item)}
                    </span>
                ))}
            </div>
        </div>
    )
}

/* ------------------------------------------------------------------ */
/*  Result view                                                        */
/* ------------------------------------------------------------------ */

const ResultView = ({ result, fallbackName, onReupload }) => {
    const score = Math.round(Number(result?.score) || 0)
    const meta = getScoreMeta(score)

    return (
        <section className='mx-auto w-full max-w-6xl px-4 pt-20 pb-14 sm:px-6'>

            {/* Header */}
            <div className='mb-5 flex items-start justify-between gap-4'>
                <div className='min-w-0'>
                    <p className='mb-1 text-[11px] font-medium uppercase tracking-wider text-black/35'>
                        Resume analysis
                    </p>
                    <h1 className='truncate text-xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-2xl'>
                        {result?.name || fallbackName || 'Your resume'}
                    </h1>
                </div>

                <button
                    onClick={onReupload}
                    className='flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 text-xs font-medium text-black/60 transition-colors hover:bg-black/5 hover:text-black'
                >
                    <FiRefreshCw size={13} />
                    Re-upload
                </button>
            </div>

            {/* Score card */}
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className='mb-3 flex flex-col items-center gap-4 rounded-2xl bg-[#111214] p-5 text-center sm:flex-row sm:gap-7 sm:p-6 sm:text-left'
            >
                <ScoreRing score={score} color={meta.color} />

                <div className='min-w-0 w-full'>
                    <p className='text-xs text-white/45'>Resume score</p>
                    <p className='mt-0.5 text-2xl font-extrabold text-white sm:text-3xl'>{meta.label}</p>

                    {result?.suggestedRole && (
                        <p className='mt-1.5 flex items-start justify-center gap-1.5 text-sm font-medium text-[#C4B5FD] sm:justify-start'>
                            <FiUser size={13} className='mt-1 shrink-0' />
                            {result.suggestedRole}
                        </p>
                    )}

                    {result?.summary && (
                        <p className='mx-auto mt-3 max-w-xl text-xs leading-relaxed text-white/50 sm:mx-0 sm:text-[13px]'>
                            {result.summary}
                        </p>
                    )}
                </div>
            </motion.div>

            {/* Strengths + Weaknesses */}
            <div className='mb-3 grid gap-3 md:grid-cols-2'>
                <Section
                    icon={<FiCheckCircle size={15} />}
                    iconClass='text-green-400'
                    title='Strengths'
                    items={result?.strengths}
                    chip='good'
                />
                <Section
                    icon={<FiAlertCircle size={15} />}
                    iconClass='text-amber-400'
                    title='Weaknesses'
                    items={result?.weaknesses}
                    chip='warn'
                />
            </div>

            {/* Missing skills */}
            <Section
                icon={<FiZap size={15} />}
                iconClass='text-red-400'
                title='Missing skills'
                items={result?.missingSkills}
                chip='bad'
                className='mb-3'
            />

            {/* Recommendations */}
            <Section
                icon={<FiTrendingUp size={15} />}
                iconClass='text-fuchsia-400'
                title='Recommendations'
                items={result?.recommendations}
                chip='accent'
                className='mb-3'
            />

            {/* Skills found in resume */}
            <Section
                icon={<FiCode size={15} />}
                iconClass='text-sky-400'
                title='Skills found in your resume'
                items={result?.skills}
                chip='plain'
            />
        </section>
    )
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const Scorer = ({ user, setUser }) => {

    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [result, setResult] = useState(null)
    const [dragging, setDragging] = useState(false)

    const dispatch = useDispatch()
    const {resume} = useSelector((state) => state.resume)

    // Pehle se analyze kiya hua resume ho to seedha dikha do
    useEffect(() => {
        const loadExisting = async () => {
            try {
              const res = await api.get('/api/resume/get-resume')

if (res.data?.data) {
    setResult(res.data.data)
    dispatch(setResume(res.data.data))
}
            } catch (err) {
                // 404 = abhi koi resume nahi, normal hai
                if (err?.response?.status !== 404) console.error(err)
            }
        }
        loadExisting()
    }, [])

    const pickFile = (f) => {
        setError('')
        if (!f) return

        if (f.type !== 'application/pdf') {
            setFile(null)
            setError('Only PDF files are allowed.')
            return
        }

        if (f.size > MAX_SIZE) {
            setFile(null)
            setError('File is larger than 10MB.')
            return
        }

        setFile(f)
    }

    const uploadResume = async () => {
        if (!file) {
            setError('Please select a PDF')
            return
        }

        try {
            setLoading(true)
            setError('')


           const coinResponse = await useCoins({
    coins: 10,
    action: "resume-scorer"
});

if (!coinResponse?.success) {
    throw new Error(
        coinResponse?.message || "Unable to deduct coins"
    );
}

setUser((prev) => ({
    ...prev,
    interviewCoin: coinResponse.interviewCoin,
}));

            const formData = new FormData()
            formData.append('resume', file)

            // Content-Type manually mat set karo, axios boundary khud lagata hai
            const response = await api.post('/api/resume/upload', formData)

            dispatch(setResume(response?.data?.data))

            setResult(response.data?.data || null)
            setFile(null)
        } catch (err) {
            console.error('Upload error:', err)
            setError(err?.response?.data?.message || 'Upload failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen bg-white text-[#0A0A0A]'>
            <Navbar label='Resume Scorer' />

            {/* ================= UPLOAD CARD ================= */}
            {!result && (
                <section className='flex min-h-screen items-center justify-center px-3 pt-16 pb-6'>
                    <motion.div
                        initial={{ y: 60, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.06 }}
                        className='relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-[#000000]/90 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:p-6'
                    >
                        <div className='pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent' />

                        <p className='relative mb-1.5 text-[10px] uppercase tracking-widest text-white/40'>
                            Step 1 of 2 
                        </p>

                        <div className='relative mb-4 h-1 w-full rounded-full bg-white/10'>
                            <div className='h-1 w-1/2 rounded-full bg-white' />
                        </div>

                        <h2 className='relative mb-1 text-lg font-bold text-white'>Upload your Resume</h2>
                        <p className='relative mb-4 text-xs text-white/45'>
                            We'll score it and give you actionable feedback
                        </p>

                        <label
                            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault()
                                setDragging(false)
                                pickFile(e.dataTransfer.files?.[0])
                            }}
                            className={`relative flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors sm:h-48
                                ${file || dragging
                                    ? 'border-white/40 bg-white/[0.06]'
                                    : 'border-white/15 bg-white/[0.03] hover:border-white/30'
                                }`}
                        >
                            <FiUploadCloud className={`mb-2.5 text-4xl sm:text-5xl ${file ? 'text-white' : 'text-white/30'}`} />

                            <p className='max-w-[85%] truncate text-xs font-medium text-white/80'>
                                {file ? file.name : 'Click or drag PDF here'}
                            </p>
                            <p className='mt-1 text-[10px] text-white/35'>PDF only • Max 10MB</p>

                            <input
                                type='file'
                                accept='application/pdf,.pdf'
                                className='hidden'
                                onChange={(e) => pickFile(e.target.files?.[0])}
                            />
                        </label>

                        {error && <p className='relative mt-3 text-center text-[11px] text-red-400'>{error}</p>}

                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={uploadResume}
                            disabled={!file || loading}
                            className='relative mt-4 h-10 w-full rounded-xl bg-white text-xs font-semibold text-[#0A0A0A] transition-all hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40'
                        >
                            {loading ? 'Analyzing...' : 'Analyze Resume'}
                        </motion.button>
                    </motion.div>
                </section>
            )}

            {/* ================= RESULT ================= */}
            {result && (
                <ResultView
                    result={result}
                    fallbackName={user?.name}
                    onReupload={() => { setResult(null); setFile(null); setError('') }}
                />
            )}
        </div>
    )
}

export default Scorer
