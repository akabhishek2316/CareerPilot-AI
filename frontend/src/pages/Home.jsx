
import React, { useState } from 'react'
import { motion } from 'motion/react'
import { GiArtificialHive } from 'react-icons/gi'
import { FaArrowRight } from 'react-icons/fa'
import {
    FiFileText,
    FiMic,
    FiBarChart2,
    FiMap
} from 'react-icons/fi'


import LoginModel from '../components/LoginModel'
// import dashboardPreview from '../assets/image-ai.png'

const agents = [
    {
        icon: <FiFileText size={22} />,
        title: 'Resume Agent',
        description:
            'Create ATS-friendly resumes, improve profile strength and maximize interview opportunities.'
    },
    {
        icon: <FiMic size={22} />,
        title: 'Interview Agent',
        description:
            'Conduct realistic HR, Technical and Coding interviews with AI-powered simulations.'
    },
    {
        icon: <FiBarChart2 size={22} />,
        title: 'Feedback Agent',
        description:
            'Get detailed answer analysis, scoring reports and improvement recommendations.'
    },
    {
        icon: <FiMap size={22} />,
        title: 'Roadmap Agent',
        description:
            'Generate personalized learning roadmaps based on your goals, skills and performance.'
    }
]

const Home = ({ onGoogleLogin, setUser }) => {

    const [showLogin, setShowLogin] = useState(false)

    const openLogin = () => setShowLogin(true)

    return (
        <div className="min-h-screen bg-white text-[#0A0A0A] font-sans overflow-x-hidden">

            {/* ================= NAVBAR ================= */}

            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                    duration: 0.6,
                    ease: 'easeOut'
                }}
                className="fixed top-0 left-0 right-0 z-40 h-[65px] flex items-center justify-between px-6 md:px-12 lg:px-16 bg-white/75 backdrop-blur-xl border-b border-black/5"
            >

                {/* Logo */}

                <motion.div
                    whileHover={{ scale: 1.04 }}
                    className="flex items-center gap-2 cursor-pointer"
                >
                    <div className="w-9 h-9 rounded-xl bg-[#0A0A0A] flex items-center justify-center shadow-md">
                        <GiArtificialHive size={21} color="white" />
                    </div>

                    <span className="font-extrabold text-xl tracking-tight">
                        FresherAI
                    </span>
                </motion.div>

                {/* Login Button */}

                <motion.button
                    whileHover={{
                        scale: 1.05,
                        y: -2
                    }}
                    whileTap={{ scale: 0.95 }}
                    onClick={openLogin}
                    className="bg-[#0A0A0A] text-white font-semibold rounded-xl px-5 py-2.5 text-sm cursor-pointer hover:bg-neutral-800 transition-all flex items-center gap-2 shadow-lg shadow-black/10"
                >
                    Log In
                    <FaArrowRight size={11} />
                </motion.button>

            </motion.nav>


            {/* ================= MAIN ================= */}

            <main>

                {/* ================= HERO SECTION ================= */}

                <section className="min-h-screen bg-[#F8F9FA] pt-32 pb-20 px-5 relative overflow-hidden">

                    {/* Background Effects */}

                    <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[400px] bg-blue-100/30 blur-[120px] rounded-full pointer-events-none" />

                    <div className="relative z-10 max-w-6xl mx-auto text-center">

                        {/* Badge */}

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.6,
                                delay: 0.2
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/[0.04] border border-black/5 text-sm text-black/65 font-medium mb-7"
                        >
                           <GiArtificialHive size={15} />
                            Multi-Agent Interview Platform
                        </motion.div>


                        {/* Main Heading */}

                        <motion.h1
                            initial={{ opacity: 0, y: 35 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.7,
                                delay: 0.35,
                                ease: 'easeOut'
                            }}
                            className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.08] mb-6"
                        >
                            Job Interviews

                            <br />

                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{
                                    duration: 0.8,
                                    delay: 0.65
                                }}
                                className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-400 via-neutral-500 to-neutral-400"
                            >
                                Don't Have to Suck
                            </motion.span>

                            <br />

                            Anymore!
                        </motion.h1>


                        {/* Description */}

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.55,
                                delay: 0.8
                            }}
                            className="text-black/45 text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-9"
                        >
                            Fresher.AI is an innovative AI-powered interview
                            preparation platform designed to help job seekers
                            excel in their interviews.
                        </motion.p>


                        {/* CTA Button */}

                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                duration: 0.5,
                                delay: 1
                            }}
                            whileHover={{
                                scale: 1.06,
                                y: -4,
                                boxShadow: '0px 15px 30px rgba(0,0,0,0.2)'
                            }}
                            whileTap={{ scale: 0.95 }}
                            onClick={openLogin}
                            className="bg-[#0A0A0A] text-white font-bold rounded-xl px-8 py-3.5 flex items-center gap-3 mx-auto cursor-pointer shadow-xl shadow-black/15 transition-all"
                        >
                            Get Started For Free
                            <FaArrowRight size={13} />
                        </motion.button>


                        {/* Dashboard Preview */}

                        <motion.div
                            initial={{ opacity: 0, y: 70, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                                duration: 0.9,
                                delay: 1.2,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                            whileHover={{
                                y: -8,
                                scale: 1.015
                            }}
                            className="max-w-5xl mx-auto mt-16 md:mt-20 relative group"
                        >

                            <div className="absolute -inset-3 bg-gradient-to-r from-blue-100/40 via-purple-100/40 to-pink-100/40 blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-700 rounded-3xl" />

                            <div className="relative bg-white rounded-2xl border border-black/5 shadow-2xl shadow-black/10 overflow-hidden">

                                {/* <img
                                    src={dashboardPreview}
                                    alt="FresherAI Dashboard Preview"
                                    className="w-full h-auto object-cover object-top"
                                /> */}

                            </div>

                        </motion.div>

                    </div>

                </section>


                {/* ================= AI AGENTS SECTION ================= */}

                <section className="py-28 px-5 md:px-10 bg-white">

                    <div className="max-w-6xl mx-auto">

                        {/* Section Heading */}

                        <motion.div
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                                duration: 0.7
                            }}
                            className="text-center max-w-3xl mx-auto mb-16"
                        >

                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/[0.04] border border-black/5 text-sm font-medium text-black/60 mb-6">
                               <GiArtificialHive size={15} />
                                AI Powered Agents
                            </div>

                            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-6">
                                Specialized Agents For

                                <br />

                                <span className="text-neutral-400">
                                    Every Interview Stage
                                </span>
                            </h2>

                            <p className="text-black/45 text-base md:text-lg leading-relaxed">
                                Fresher.AI combines multiple AI agents that work
                                together to help you build your resume, practice
                                interviews, receive detailed feedback, and follow
                                a personalized roadmap to land your dream job.
                            </p>

                        </motion.div>


                        {/* Agent Cards */}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                            {agents.map((agent, index) => (

                                <motion.div
                                    key={agent.title}
                                    initial={{
                                        opacity: 0,
                                        y: 60
                                    }}
                                    whileInView={{
                                        opacity: 1,
                                        y: 0
                                    }}
                                    viewport={{
                                        once: true,
                                        amount: 0.2
                                    }}
                                    transition={{
                                        duration: 0.6,
                                        delay: index * 0.15,
                                        ease: 'easeOut'
                                    }}
                                    whileHover={{
                                        y: -12,
                                        scale: 1.03,
                                        boxShadow: '0px 20px 35px rgba(0,0,0,0.16)'
                                    }}
                                    className="bg-gradient-to-br from-[#303030] to-[#171717] text-white rounded-2xl p-6 min-h-[230px] border border-white/10 shadow-xl shadow-black/10 cursor-pointer group transition-colors duration-300"
                                >

                                    {/* Icon */}

                                    <motion.div
                                        whileHover={{
                                            rotate: 8,
                                            scale: 1.12
                                        }}
                                        transition={{
                                            type: 'spring',
                                            stiffness: 300
                                        }}
                                        className="w-12 h-12 rounded-xl bg-white/10 border border-white/5 flex items-center justify-center text-white mb-6 group-hover:bg-white/20 transition-colors"
                                    >
                                        {agent.icon}
                                    </motion.div>


                                    {/* Title */}

                                    <h3 className="text-lg font-bold mb-3 tracking-tight">
                                        {agent.title}
                                    </h3>


                                    {/* Description */}

                                    <p className="text-white/55 text-sm leading-relaxed">
                                        {agent.description}
                                    </p>

                                </motion.div>

                            ))}

                        </div>

                    </div>

                </section>

            </main>


            {/* ================= FOOTER ================= */}

            <footer className="bg-white border-t border-black/5 py-10 px-5">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-6xl mx-auto flex flex-col items-center text-center"
                >

                    <motion.div
                        whileHover={{ scale: 1.08 }}
                        className="flex items-center gap-2 mb-3"
                    >
                        <div className="w-8 h-8 rounded-lg bg-[#0A0A0A] flex items-center justify-center">
                            <GiArtificialHive size={18} color="white" />
                        </div>

                        <span className="font-extrabold text-lg">
                            FresherAI
                        </span>
                    </motion.div>

                    <p className="text-black/40 text-sm">
                        © 2026 FresherAI. All rights reserved.
                    </p>

                </motion.div>

            </footer>


            {/* ================= LOGIN MODAL ================= */}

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
