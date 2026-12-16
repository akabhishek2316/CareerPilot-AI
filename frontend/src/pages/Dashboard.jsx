import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiFileText, FiPlay } from 'react-icons/fi'

import Sidebar from '../components/Sidebar'
import RadarChart from '../components/dashboard/RadarChart'
import api from '../utils/axios'
import { getAllInterviews } from '../../apis/interview.api.js'

// Sidebar item id  ->  route
const ROUTES = {
    'resume-scorer': '/scorer',
    'resume-builder': '/resume',
    // 'roadmap-builder': '/roadmap',         // page ban jaye to uncomment
}

// radar axes (order = clockwise from top)
const METRICS = [
    { key: 'correctness', label: 'Correctness' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'relevance', label: 'Relevance' },
    { key: 'detail', label: 'Detail' },
    { key: 'efficiency', label: 'Efficiency' },
    { key: 'communication', label: 'Communication' },
    { key: 'problemSolving', label: 'Problem solving' },
    { key: 'creativity', label: 'Creativity' },
]

const PAGE_SIZE = 9

const average = (list) =>
    list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0

// Average of every metric over all answered questions of the given interviews
const buildRadarData = (interviews) => {
    const feedbacks = interviews.flatMap((interview) =>
        (interview.questions || [])
            .filter((q) => q.userAnswer?.trim() && q.feedback)
            .map((q) => q.feedback)
    )

    return METRICS.map(({ key, label }) => ({
        label,
        value: average(feedbacks.map((f) => Number(f[key]) || 0)),
    }))
}

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : ''

const darkCard =
    'bg-gradient-to-br from-[#222226] to-[#0A0A0B] text-white rounded-2xl shadow-xl shadow-black/15'

const StatCard = ({ label, value, badge, text, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06 }}
        className={`${darkCard} p-5`}
    >
        <p className="text-[11px] font-semibold tracking-wide text-white/60 uppercase">
            {label}
        </p>

        <p className="text-3xl font-extrabold mt-3">{value}</p>

        <div className="flex items-center gap-2 mt-3 text-[11px]">
            <span className="px-1.5 py-0.5 rounded bg-white/15 text-white/80 font-medium">
                {badge}
            </span>
            <span className="text-white/35">{text}</span>
        </div>
    </motion.div>
)

const RadarCard = ({ title, interviews }) => (
    <div className={`${darkCard} p-5 flex flex-col items-center`}>
        <div className="w-full h-[260px] flex items-center justify-center">
            <RadarChart data={buildRadarData(interviews)} />
        </div>

        <p className="text-sm font-semibold mt-1">
            {title} ({interviews.length})
        </p>
    </div>
)

const Dashboard = ({ user, setUser }) => {

    const navigate = useNavigate()

    const [interviews, setInterviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [page, setPage] = useState(1)

    useEffect(() => {
        let cancelled = false

        const load = async () => {
            try {
                setLoading(true)
                const response = await getAllInterviews()

                if (!cancelled) setInterviews(response.interviews || [])
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load your interviews.'
                    )
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        load()

        return () => {
            cancelled = true
        }
    }, [])

    const stats = useMemo(() => {
        const completed = interviews.filter((i) => i.status === 'completed')

        const questionsSolved = interviews.reduce(
            (sum, i) =>
                sum + (i.questions || []).filter((q) => q.userAnswer?.trim()).length,
            0
        )

        return {
            total: interviews.length,
            questionsSolved,
            completed: completed.length,
            averageScore: Math.round(
                average(completed.map((i) => i.overallScore || 0))
            ),
            technical: completed.filter((i) => i.type === 'technical'),
            hr: completed.filter((i) => i.type === 'hr'),
        }
    }, [interviews])

    const totalPages = Math.max(1, Math.ceil(interviews.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const pageItems = interviews.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    )

    const handleNavigate = (target) => {
        const path = ROUTES[target]

        if (path) {
            navigate(path)
        } else {
            alert('Ye feature jaldi aa raha hai 🚀')
        }
    }

    const handleLogout = async () => {
        try {
            await api.post('/api/auth/logout')
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            setUser(null)
        }
    }

    const cards = [
        {
            label: 'Total Interviews',
            value: stats.total,
            badge: 'All Time',
            text: 'Interviews Created',
        },
        {
            label: 'Questions Solved',
            value: stats.questionsSolved,
            badge: 'Answered',
            text: 'Across All Interviews',
        },
        {
            label: 'Completed',
            value: stats.completed,
            badge: `${stats.total} Total`,
            text: 'Interviews Finished',
        },
        {
            label: 'Average Score',
            value: `${stats.averageScore}/100`,
            badge: 'Completed Only',
            text: 'Average Performance',
        },
    ]

    return (
        <div className="min-h-screen bg-white text-[#0A0A0A] flex">

            {/* Sidebar */}

            <Sidebar
                user={user}
                coins={user?.interviewCoin ?? 150}
                activeItem="dashboard"
                onNavigate={handleNavigate}
                onCreateInterview={() => navigate('/interview')}
                onLogout={handleLogout}
            />


            {/* Main Dashboard */}

            <main className="flex-1 min-w-0 p-5 md:p-8 pt-16 md:pt-8">

                {/* Header */}

                <div className="pb-5 mb-6 border-b border-black/10">

                    <p className="text-sm text-black/40 font-medium mb-2">
                        Overview
                    </p>

                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                        Hello, {user?.name || user?.displayName || 'User'} 👋
                    </h1>

                </div>

                {error && (
                    <p className="text-sm text-red-500 mb-4">{error}</p>
                )}

                {/* Stat cards */}

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {cards.map((card, index) => (
                        <StatCard
                            key={card.label}
                            index={index}
                            {...card}
                            value={loading ? '–' : card.value}
                        />
                    ))}
                </div>


                {/* Performance */}

                <p className="text-[11px] font-semibold tracking-widest text-black/40 mt-8 uppercase">
                    Performance
                </p>
                <h2 className="text-lg font-bold mt-1 mb-4">
                    Interview History
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <RadarCard
                        title="Technical Interviews"
                        interviews={stats.technical}
                    />
                    <RadarCard
                        title="HR Interviews"
                        interviews={stats.hr}
                    />
                </div>


                {/* Recent interviews */}

                <p className="text-[11px] font-semibold tracking-widest text-black/40 mt-8 uppercase">
                    Activity
                </p>
                <h2 className="text-lg font-bold mt-1 mb-4">
                    Recent Interviews
                </h2>

                <div className="rounded-2xl border border-black/10 overflow-hidden">

                    {loading && (
                        <p className="p-6 text-sm text-black/45">Loading...</p>
                    )}

                    {!loading && interviews.length === 0 && (
                        <div className="p-8 text-center">
                            <p className="text-sm text-black/50">
                                You have not taken any interview yet.
                            </p>
                            <button
                                onClick={() => navigate('/interview')}
                                className="mt-4 h-10 px-5 rounded-xl bg-black text-white text-xs font-semibold"
                            >
                                Create your first interview
                            </button>
                        </div>
                    )}

                    {pageItems.map((interview) => {
                        const done = interview.status === 'completed'
                        const answered = (interview.questions || []).filter(
                            (q) => q.userAnswer?.trim()
                        ).length

                        return (
                            <div
                                key={interview._id}
                                className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 border-b border-black/5 last:border-b-0"
                            >
                                <div className="flex-1 min-w-[180px]">
                                    <p className="text-sm font-semibold capitalize">
                                        {interview.role}
                                    </p>
                                    <p className="text-xs text-black/40 mt-0.5">
                                        {formatDate(interview.createdAt)} ·{' '}
                                        <span className="uppercase">{interview.type}</span>
                                    </p>
                                </div>

                                <p className="text-xs text-black/50 w-24">
                                    {answered}/{interview.questions?.length || 0} answered
                                </p>

                                <span
                                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                        done
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-amber-100 text-amber-700'
                                    }`}
                                >
                                    {done ? 'Completed' : 'In Progress'}
                                </span>

                                <p className="text-sm font-bold w-16 text-right">
                                    {done ? `${interview.overallScore ?? 0}/100` : '—'}
                                </p>

                                <button
                                    onClick={() =>
                                        navigate(
                                            done
                                                ? `/interview/${interview._id}/report`
                                                : `/interview/${interview._id}`
                                        )
                                    }
                                    className="h-9 px-4 rounded-lg bg-black text-white text-xs font-semibold flex items-center gap-2 hover:bg-neutral-800 transition-colors"
                                >
                                    {done ? <FiFileText /> : <FiPlay />}
                                    {done ? 'View Report' : 'Continue'}
                                    <FiArrowRight />
                                </button>
                            </div>
                        )
                    })}
                </div>

                {interviews.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between mt-4">
                        <p className="text-xs text-black/45">
                            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                            {Math.min(currentPage * PAGE_SIZE, interviews.length)} of{' '}
                            {interviews.length}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="h-9 px-3 rounded-lg border border-black/10 text-xs font-semibold flex items-center gap-1 hover:bg-black/[0.04] disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <FiChevronLeft /> Previous
                            </button>

                            <span className="text-xs font-semibold px-2">
                                {currentPage} / {totalPages}
                            </span>

                            <button
                                onClick={() => setPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="h-9 px-3 rounded-lg bg-black text-white text-xs font-semibold flex items-center gap-1 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next <FiChevronRight />
                            </button>
                        </div>
                    </div>
                )}

            </main>

        </div>
    )
}

export default Dashboard
