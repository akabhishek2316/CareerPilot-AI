import React, { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { GiArtificialHive } from 'react-icons/gi'
import { FaArrowRight } from 'react-icons/fa'
import {
    FiFileText,
    FiMic,
    FiBarChart2,
    FiMap,
    FiCheck,
    FiClock,
    FiVolume2,
    FiCode,
    FiMessageCircle,
    FiAward,
    FiPieChart,
    FiCreditCard
} from 'react-icons/fi'

import LoginModel from '../components/LoginModel'
import { getPublicPlans } from '../../apis/billing.api.js'

const agents = [
    {
        icon: <FiMic size={22} />,
        title: 'Interview Agent',
        description:
            'Realistic HR and Technical interviews with a voice-enabled AI interviewer, tailored to your role and resume.'
    },
    {
        icon: <FiBarChart2 size={22} />,
        title: 'Feedback Agent',
        description:
            'Instant feedback on every answer, a short ideal answer, and a full report with scores and recommendations.'
    },
    {
        icon: <FiFileText size={22} />,
        title: 'Resume Agent',
        description:
            'Build an ATS-friendly resume with the Resume Builder and check its strength with the Resume Scorer.'
    },
    {
        icon: <FiMap size={22} />,
        title: 'Roadmap Agent',
        description:
            'Personalized learning roadmaps based on your goals and performance.',
        soon: true
    }
]

const steps = [
    {
        title: 'Set up your interview',
        description:
            'Choose the role and interview type (HR or Technical). Optionally use your resume for personalized questions.'
    },
    {
        title: 'Read the rules',
        description:
            'A short instructions page explains the process, number of questions and how the timer works.'
    },
    {
        title: 'Talk to the AI interviewer',
        description:
            'The AI reads each question aloud, then your mic turns on. Speak or type your answer before the timer ends.'
    },
    {
        title: 'Get feedback and your report',
        description:
            'After every answer you hear feedback and an ideal answer. At the end, open a detailed report you can download.'
    }
]

const features = [
    {
        icon: <FiVolume2 size={20} />,
        title: 'Voice interview with AI video',
        description:
            'The AI interviewer speaks every question and your voice is converted to text automatically.'
    },
    {
        icon: <FiClock size={20} />,
        title: 'Timed questions with auto-submit',
        description:
            'A circular timer for each question. When time is up, your answer is submitted automatically.'
    },
    {
        icon: <FiCheck size={20} />,
        title: 'Feedback and ideal answer',
        description:
            'Get spoken feedback plus a short model answer after each question, so you learn as you practice.'
    },
    {
        icon: <FiCode size={20} />,
        title: 'Built-in code editor',
        description:
            'Technical questions? Write code in the editor and add it to your answer.'
    },
    {
        icon: <FiAward size={20} />,
        title: 'Detailed performance report',
        description:
            'Overall score, per-question scores, strengths, areas to improve and recommendations. Download it as PDF.'
    },
    {
        icon: <FiPieChart size={20} />,
        title: 'Dashboard with graphs',
        description:
            'Track total interviews, average score and skill radar graphs for HR and Technical rounds.'
    },
    {
        icon: <FiMessageCircle size={20} />,
        title: 'AI assistant',
        description:
            'Stuck on a doubt? Ask the built-in chat assistant about interviews, resumes and coding.'
    },
    {
        icon: <FiCreditCard size={20} />,
        title: 'Simple UPI payments',
        description:
            'Need more coins? Pay with any UPI app by scanning a QR code or tapping your UPI app.'
    }
]

const Home = ({ onGoogleLogin, setUser }) => {

    const [showLogin, setShowLogin] = useState(false)
    const [plans, setPlans] = useState([])
    const [plansLoading, setPlansLoading] = useState(true)

    // plans come from the backend (single source of truth)
    useEffect(() => {
        let cancelled = false

        getPublicPlans()
            .then(data => {
                if (!cancelled) setPlans(data?.plans || [])
            })
            .catch(() => {
                if (!cancelled) setPlans([])
            })
            .finally(() => {
                if (!cancelled) setPlansLoading(false)
            })

        return () => { cancelled = true }
    }, [])

    const freePlan = plans.find(p => p.pricePaise === 0)

    const openLogin = () => setShowLogin(true)

    return (
        <div className="min-h-screen bg-white text-[#0A0A0A] font-sans overflow-x-hidden">

            {/* ================= NAVBAR ================= */}

            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="fixed top-0 left-0 right-0 z-40 h-[65px] flex items-center justify-between px-6 md:px-12 lg:px-16 bg-white/80 backdrop-blur-xl border-b border-black/5"
            >
                <motion.div
                    whileHover={{ scale: 1.04 }}
                    className="flex items-center gap-2 cursor-pointer"
                >
                    <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center">
                         <img src="icon-black.svg" alt="logo" />
                    </div>

                    <span className="font-extrabold text-xl tracking-tight">
                        CrackInterview
                    </span>
                </motion.div>

                <div className="hidden md:flex items-center gap-8 text-sm text-gray-600 font-medium">
                    <a href="#how" className="hover:text-black transition-colors">How it works</a>
                    <a href="#features" className="hover:text-black transition-colors">Features</a>
                    {plans.length > 0 && (
                        <a href="#pricing" className="hover:text-black transition-colors">Pricing</a>
                    )}
                </div>

                <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={openLogin}
                    className="bg-black text-white font-semibold rounded-xl px-5 py-2.5 text-sm cursor-pointer hover:bg-neutral-800 transition-all flex items-center gap-2"
                >
                    Log In
                    <FaArrowRight size={11} />
                </motion.button>
            </motion.nav>


            <main>

                {/* ================= HERO ================= */}

                <section className="pt-36 pb-24 px-5 relative overflow-hidden">

                    <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[420px] bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 blur-[120px] rounded-full pointer-events-none" />

                    <div className="relative z-10 max-w-5xl mx-auto text-center">

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 bg-gray-50 text-sm font-semibold mb-7"
                        >
                            <GiArtificialHive size={15} />
                            Multi-Agent Interview Platform
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 35 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.35, ease: 'easeOut' }}
                            className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.08] mb-6"
                        >
                            Practice Interviews
                            <br />
                            <span className="text-gray-400">With a Real AI Interviewer</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, delay: 0.8 }}
                            className="text-gray-600 text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-9"
                        >
                            Speak your answers, get instant feedback and an ideal answer
                            for every question, and finish with a detailed report.
                            Build your resume and track your progress in one place.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 1 }}
                            className="flex flex-col items-center gap-3"
                        >
                            <motion.button
                                whileHover={{ scale: 1.06, y: -4, boxShadow: '0px 18px 36px rgba(0,0,0,0.2)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={openLogin}
                                className="bg-black text-white font-bold rounded-xl px-8 py-3.5 flex items-center gap-3 cursor-pointer transition-all"
                            >
                                Get Started For Free
                                <FaArrowRight size={13} />
                            </motion.button>

                            <p className="text-xs text-gray-500">
                                {freePlan
                                    ? `Free plan includes ${freePlan.coins} interview coins. No card needed.`
                                    : 'Start for free. No card needed.'}
                            </p>
                        </motion.div>

                        {/* quick facts */}

                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.2 }}
                            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto"
                        >
                            {[
                                ['HR + Technical', 'Interview types'],
                                ['Voice + Text', 'Answer your way'],
                                ['Ideal Answers', 'After every question'],
                                ['PDF Report', 'Download anytime']
                            ].map(([a, b]) => (
                                <div key={a} className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                                    <p className="font-bold text-sm">{a}</p>
                                    <p className="text-xs text-gray-500 mt-1">{b}</p>
                                </div>
                            ))}
                        </motion.div>

                    </div>
                </section>


                {/* ================= HOW IT WORKS ================= */}

                <section id="how" className="py-24 px-5 md:px-10 bg-gray-50 border-y border-black/5">
                    <div className="max-w-6xl mx-auto">

                        <motion.div
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.7 }}
                            className="text-center max-w-3xl mx-auto mb-14"
                        >
                            <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">
                                How it works
                            </p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
                                From setup to report in 4 steps
                            </h2>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {steps.map((step, index) => (
                                <motion.div
                                    key={step.title}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.55, delay: index * 0.12 }}
                                    className="bg-white rounded-2xl border border-black/10 p-6 shadow-sm"
                                >
                                    <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold mb-4">
                                        {index + 1}
                                    </div>
                                    <h3 className="font-bold mb-2 tracking-tight">{step.title}</h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
                                </motion.div>
                            ))}
                        </div>

                    </div>
                </section>


                {/* ================= AGENTS ================= */}

                <section className="py-24 px-5 md:px-10 bg-white">
                    <div className="max-w-6xl mx-auto">

                        <motion.div
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.7 }}
                            className="text-center max-w-3xl mx-auto mb-14"
                        >
                            <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">
                                AI Agents
                            </p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-5">
                                Specialized agents for every interview stage
                            </h2>
                            <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                                Multiple AI agents work together to build your resume,
                                run your interview and review your performance.
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {agents.map((agent, index) => (
                                <motion.div
                                    key={agent.title}
                                    initial={{ opacity: 0, y: 60 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.6, delay: index * 0.12, ease: 'easeOut' }}
                                    whileHover={{ y: -10, boxShadow: '0px 22px 40px rgba(0,0,0,0.18)' }}
                                    className="relative bg-[#0A0A0A] text-white rounded-2xl p-6 min-h-[230px] cursor-pointer"
                                >
                                    {agent.soon && (
                                        <span className="absolute top-4 right-4 text-[10px] font-bold bg-white/15 rounded-full px-2.5 py-1">
                                            Coming soon
                                        </span>
                                    )}

                                    <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center mb-6">
                                        {agent.icon}
                                    </div>

                                    <h3 className="text-lg font-bold mb-3 tracking-tight">{agent.title}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">{agent.description}</p>
                                </motion.div>
                            ))}
                        </div>

                    </div>
                </section>


                {/* ================= FEATURES ================= */}

                <section id="features" className="py-24 px-5 md:px-10 bg-gray-50 border-y border-black/5">
                    <div className="max-w-6xl mx-auto">

                        <motion.div
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.7 }}
                            className="text-center max-w-3xl mx-auto mb-14"
                        >
                            <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">
                                Features
                            </p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
                                Everything you need to get interview-ready
                            </h2>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {features.map((f, index) => (
                                <motion.div
                                    key={f.title}
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.5, delay: (index % 4) * 0.08 }}
                                    className="bg-white rounded-2xl border border-black/10 p-5 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center mb-4">
                                        {f.icon}
                                    </div>
                                    <h3 className="font-bold text-[15px] mb-2 tracking-tight">{f.title}</h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">{f.description}</p>
                                </motion.div>
                            ))}
                        </div>

                    </div>
                </section>


                {/* ================= PRICING (from backend) ================= */}

                {(plansLoading || plans.length > 0) && (
                    <section id="pricing" className="py-24 px-5 md:px-10 bg-white">
                        <div className="max-w-4xl mx-auto">

                            <motion.div
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{ duration: 0.7 }}
                                className="text-center max-w-2xl mx-auto mb-14"
                            >
                                <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">
                                    Pricing
                                </p>
                                <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-4">
                                    Simple coin-based plans
                                </h2>
                                <p className="text-gray-600">
                                    Start free and buy more coins only when you need them.
                                </p>
                            </motion.div>

                            {plansLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
                                    {[0, 1].map(i => (
                                        <div key={i} className="h-72 rounded-2xl bg-gray-100 animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
                                    {plans.map((plan, index) => {
                                        const isFree = plan.pricePaise === 0

                                        return (
                                            <motion.div
                                                key={plan.id}
                                                initial={{ opacity: 0, y: 50 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, amount: 0.2 }}
                                                transition={{ duration: 0.55, delay: index * 0.12 }}
                                                className={`relative rounded-2xl p-7 ${
                                                    plan.popular
                                                        ? 'bg-[#0A0A0A] text-white shadow-2xl'
                                                        : 'bg-white border border-black/10 shadow-sm'
                                                }`}
                                            >
                                                {plan.popular && (
                                                    <span className="absolute top-5 right-5 text-[10px] font-bold bg-white text-black rounded-full px-2.5 py-1">
                                                        Popular
                                                    </span>
                                                )}

                                                <p className="text-sm font-semibold">{plan.name}</p>
                                                <p className="text-4xl font-extrabold mt-3">
                                                    {isFree ? 'Free' : `₹${plan.price}`}
                                                </p>

                                                <div className={`mt-5 rounded-xl px-4 py-3 text-sm font-semibold ${plan.popular ? 'bg-white/10' : 'bg-gray-100'}`}>
                                                    {plan.coins} Interview Coins
                                                </div>

                                                <ul className="mt-5 space-y-3">
                                                    {(plan.features || []).map(item => (
                                                        <li key={item} className={`flex items-start gap-2.5 text-sm ${plan.popular ? 'text-gray-300' : 'text-gray-600'}`}>
                                                            <FiCheck className="mt-0.5 shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>

                                                <button
                                                    onClick={openLogin}
                                                    className={`mt-7 w-full h-11 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                                                        plan.popular
                                                            ? 'bg-white text-black hover:bg-gray-200'
                                                            : 'bg-black text-white hover:bg-neutral-800'
                                                    }`}
                                                >
                                                    {isFree ? 'Start Free' : 'Get Started'}
                                                </button>
                                            </motion.div>
                                        )
                                    })}
                                </div>
                            )}

                        </div>
                    </section>
                )}


                {/* ================= FINAL CTA ================= */}

                <section className="px-5 md:px-10 pb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.7 }}
                        className="max-w-5xl mx-auto bg-[#0A0A0A] text-white rounded-3xl px-6 py-14 text-center"
                    >
                        <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">
                            Ready for your next interview?
                        </h2>
                        <p className="text-gray-400 max-w-xl mx-auto mb-8">
                            Log in with Google and take your first AI mock interview in minutes.
                        </p>
                        <button
                            onClick={openLogin}
                            className="bg-white text-black font-bold rounded-xl px-8 py-3.5 inline-flex items-center gap-3 cursor-pointer hover:bg-gray-200 transition-colors"
                        >
                            Get Started For Free
                            <FaArrowRight size={13} />
                        </button>
                    </motion.div>
                </section>

            </main>


            {/* ================= FOOTER ================= */}

            <footer className="bg-white border-t border-black/5 py-10 px-5">
                <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center">
                            <GiArtificialHive size={18} color="white" />
                        </div>
                        <span className="font-extrabold text-lg">CrackInterview</span>
                    </div>

                    <p className="text-gray-500 text-sm">
                        © 2026 CrackInterview. All rights reserved.
                    </p>
                    <a href="/contact" className="mt-3 text-sm font-medium text-black underline">
    Contact us
</a>
                </div>
            </footer>


            {showLogin && (
                <LoginModel
                    onclose={() => setShowLogin(false)}
                    onGoogleLogin={onGoogleLogin}
                    setUser={setUser}
                />
            )}

        </div>
    )
}

export default Home
