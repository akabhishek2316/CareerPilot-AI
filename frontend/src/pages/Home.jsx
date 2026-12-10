
import React, { useState } from 'react'
import { motion } from "motion/react"
import { GiArtificialHive } from "react-icons/gi"
import { FaArrowRight } from "react-icons/fa"
import LoginModel from '../components/LoginModel'

const Home = ({ onGoogleLogin , setUser}) => {
    const [showLogin, setShowLogin] = useState(false)

    return (
        <div className='min-h-screen bg-white text-[#0A0A0A] font-sans overflow-x-hidden'>

            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className='fixed top-0 left-0 right-0 z-40 h-[60px] flex items-center justify-between px-6 bg-white/70 backdrop-blur-xl border-b border-black/5'
            >

                <div className='flex items-center gap-2'>

                    <div className='w-8 h-8 rounded-lg bg-[#0A0A0A] flex items-center justify-center shadow-md'>
                        <GiArtificialHive size={18} color='white' />
                    </div>

                    <span className='font-extrabold text-lg tracking-tight'>
                        FresherAI
                    </span>

                </div>

                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setShowLogin(true)}
                    className='bg-black/5 text-black font-semibold border border-black/10 rounded-lg px-4 py-2 text-sm cursor-pointer hover:bg-black/10 transition-all flex items-center gap-2'
                >
                    Login
                    <FaArrowRight size={11} />
                </motion.button>

            </motion.nav>

            <main>

                <section className='min-h-screen bg-[#F8F9FA] pt-20'>

                </section>

            </main>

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
