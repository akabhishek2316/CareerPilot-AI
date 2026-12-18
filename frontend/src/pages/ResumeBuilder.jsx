import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { FiArrowLeft, FiArrowRight, FiEye, FiRotateCcw } from 'react-icons/fi'

import { STEPS, StepBody, emptyResume } from '../components/resume/ResumeSteps'
import ResumePreview from '../components/resume/ResumePreview'

const STORAGE_KEY = 'CrackInterview-resume-draft'

// Draft browser me save rehta hai, refresh par data na jaye
const loadDraft = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return emptyResume()

        const saved = JSON.parse(raw)
        const base = emptyResume()
        return { ...base, ...saved, personal: { ...base.personal, ...saved.personal } }
    } catch {
        return emptyResume()
    }
}

const ResumeBuilder = ({user, setUser}) => {
    const navigate = useNavigate()

    const [data, setData] = useState(loadDraft)
    const [step, setStep] = useState(0)
    const [showPreview, setShowPreview] = useState(false)
    const [confirmReset, setConfirmReset] = useState(false)

    const direction = useRef(1) // animation direction (next = 1, previous = -1)

    // autosave
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
        } catch {
            // storage full / blocked - ignore
        }
    }, [data])

    // reset confirm 3 sec baad apne aap band
    useEffect(() => {
        if (!confirmReset) return
        const t = setTimeout(() => setConfirmReset(false), 3000)
        return () => clearTimeout(t)
    }, [confirmReset])

    const total = STEPS.length
    const current = STEPS[step]
    const isFirst = step === 0
    const isLast = step === total - 1
    const percent = Math.round((step / (total - 1)) * 100)

    const goTo = (index) => {
        direction.current = index > step ? 1 : -1
        setStep(index)
        window.scrollTo({ top: 0 })
    }

    const handleNext = () => (isLast ? setShowPreview(true) : goTo(step + 1))
    const handlePrev = () => !isFirst && goTo(step - 1)

    const handleReset = () => {
        if (!confirmReset) {
            setConfirmReset(true)
            return
        }
        setData(emptyResume())
        setStep(0)
        setConfirmReset(false)
    }

   if (showPreview) {
    return (
        <ResumePreview
            data={data}
            onBack={() => setShowPreview(false)}
            onCoinUpdate={(interviewCoin) => {
                setUser((prev) => ({
                    ...prev,
                    interviewCoin
                }))
            }}
        />
    )
}

    return (
        <div className='min-h-screen bg-white text-[#0A0A0A]'>

            {/* ================= NAVBAR ================= */}
            <nav className='fixed inset-x-0 top-0 z-20 border-b border-black/8 bg-white/75 backdrop-blur-xl'>
                <div className='mx-auto flex h-14 max-w-5xl items-center justify-between px-4'>

                    <div className='flex items-center gap-3'>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className='flex h-8 w-8 items-center justify-center rounded-lg text-black/50 transition-colors hover:bg-black/5 hover:text-black'
                            title='Back to Dashboard'
                        >
                            <FiArrowLeft size={16} />
                        </button>

                        <div onClick={() => navigate('/dashboard')} className='flex cursor-pointer items-center gap-2'>
                            <span className='text-base font-extrabold'>CrackInterview</span>
                            <span className='hidden rounded bg-black/5 px-2 py-0.5 text-[11px] text-black/50 sm:block'>
                                Resume Builder
                            </span>
                        </div>
                    </div>

                    <div className='flex items-center gap-2'>
                        <button
                            onClick={handleReset}
                            className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors ${
                                confirmReset
                                    ? 'bg-red-50 font-semibold text-red-600'
                                    : 'text-black/45 hover:bg-black/5 hover:text-black'
                            }`}
                            title='Saara data hata do'
                        >
                            <FiRotateCcw size={13} />
                            {confirmReset ? 'Confirm reset?' : 'Reset'}
                        </button>

                        <button
                            onClick={() => setShowPreview(true)}
                            className='flex h-9 w-9 items-center justify-center rounded-lg border border-black/12 text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:bg-black/5 hover:text-black'
                            title='Preview resume'
                        >
                            <FiEye size={16} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* ================= WIZARD ================= */}
            <main className='mx-auto w-full max-w-2xl px-4 pb-16 pt-24'>

                {/* progress */}
                <div className='mb-8'>
                    <div className='mb-2 flex items-center justify-between text-[11px] text-black/45'>
                        <span className='font-semibold uppercase tracking-wide text-black/70'>
                            Step {step + 1} of {total}
                        </span>
                        <span>{percent}% complete</span>
                    </div>

                    <div className='h-[3px] w-full overflow-hidden rounded-full bg-black/10'>
                        <motion.div
                            className='h-full rounded-full bg-black'
                            initial={false}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                        />
                    </div>
                </div>

                {/* title */}
                <div className='mb-6 border-b border-black/8 pb-5'>
                    <h1 className='text-3xl font-extrabold tracking-tight'>{current.title}</h1>
                    <p className='mt-1.5 text-sm text-black/45'>{current.subtitle}</p>
                </div>

                {/* step body */}
                <AnimatePresence mode='wait' initial={false}>
                    <motion.div
                        key={current.key}
                        initial={{ opacity: 0, x: 22 * direction.current }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -22 * direction.current }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                    >
                        <StepBody stepKey={current.key} data={data} setData={setData} />
                    </motion.div>
                </AnimatePresence>

                {/* footer: prev / dots / next */}
                <div className='mt-8 flex items-center justify-between border-t border-black/8 pt-6'>

                    <button
                        onClick={handlePrev}
                        disabled={isFirst}
                        className='flex h-11 items-center gap-2 rounded-xl border border-black/12 bg-white px-4 text-sm font-medium text-black/75 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-35'
                    >
                        <FiArrowLeft size={15} />
                        Previous
                    </button>

                    <div className='hidden items-center gap-1.5 sm:flex'>
                        {STEPS.map((s, i) => (
                            <button
                                key={s.key}
                                onClick={() => goTo(i)}
                                title={s.title}
                                aria-label={`Go to ${s.title}`}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    i === step ? 'w-6 bg-black' : i < step ? 'w-1.5 bg-black/45' : 'w-1.5 bg-black/15'
                                }`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleNext}
                        className='flex h-11 items-center gap-2 rounded-xl bg-[#0A0A0A] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.25)] transition-colors hover:bg-neutral-800'
                    >
                        {isLast ? (
                            <>
                                <FiEye size={15} />
                                Preview Resume
                            </>
                        ) : (
                            <>
                                Next
                                <FiArrowRight size={15} />
                            </>
                        )}
                    </button>
                </div>
            </main>
        </div>
    )
}

export default ResumeBuilder
