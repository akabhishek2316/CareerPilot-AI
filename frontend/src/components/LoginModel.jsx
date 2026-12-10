
import React from 'react'
import { FiX } from "react-icons/fi"
import { FcGoogle } from "react-icons/fc"
import { motion, AnimatePresence } from "motion/react"
import { signInWithPopup } from 'firebase/auth'
import { auth, provider } from '../utils/firebase'
import api from '../utils/axios'

const LoginModel = ({ onclose, onGoogleLogin ,setUser}) => {


    const handleGoogleAuth = async () =>{
        try {
            const result = await signInWithPopup(auth, provider)
            const token = await result.user.getIdToken()

            const response = await api.post("/api/auth/login", {token})
            setUser(response?.data.user)
            onclose()
            console.log(response.data)
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onclose}
                className='fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md px-4'
            >

                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    onClick={(e) => e.stopPropagation()}
                    className='relative w-full max-w-[360px] bg-[#111111]/95 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.4)]'
                >

                    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

                    <div className='relative p-7'>

                        <button
                            onClick={onclose}
                            className='absolute top-4 right-4 text-white/30 hover:text-white transition-colors'
                        >
                            <FiX size={18} />
                        </button>

                        <div className='text-center mt-1'>

                            <h2 className='text-lg font-bold text-white'>
                                Sign In to <span className='text-blue-400'>FresherAI</span>
                            </h2>

                            <p className='text-xs text-white/40 mt-2'>
                                Continue your AI interview journey
                            </p>

                        </div>

                        <motion.button
                        onClick={handleGoogleAuth}
                            whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.12)" }}
                            whileTap={{ scale: 0.98 }}
                            // onClick={onGoogleLogin}
                            className='w-full mt-7 h-12 flex items-center justify-center gap-3 rounded-xl bg-white/[0.07] border border-white/[0.06] text-white text-sm font-semibold transition-colors'
                        >
                            <FcGoogle size={19} />
                            Continue with Google
                        </motion.button>

                    </div>

                    <div className='relative bg-black/30 border-t border-white/[0.04] py-4 text-center'>

                        <p className='text-[11px] text-white/30'>
                            Secure authentication powered by Firebase
                        </p>

                    </div>

                </motion.div>

            </motion.div>
        </AnimatePresence>
    )
}

export default LoginModel
