
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import {
    FiArrowLeft,
    FiBriefcase,
    FiUploadCloud,
    FiFileText,
    FiCheckCircle,
    FiArrowRight
} from 'react-icons/fi'

import api from '../../utils/axios.js'
import { getResume as fetchResume } from '../../../apis/resume.api.js'
import { startInterview } from '../../../apis/interview.api.js'
import { useCoins } from '../../../apis/user.api.js'
import { setResume } from '../../redux/resumeSlice.js'

const MAX_SIZE = 10 * 1024 * 1024

const Step1setup = ({ user, setUser, onBack }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const savedResume = useSelector((state) => state.resume.resume)

    const [targetRole, setTargetRole] = useState('')
    const [interviewType, setInterviewType] = useState('Technical')
    const [useResume, setUseResume] = useState(true)

    const [resumeLoading, setResumeLoading] = useState(true)
    const [uploadedResume, setUploadedResume] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [starting, setStarting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const activeResume = savedResume

    // Fetch existing resume when page opens
    useEffect(() => {
        const loadResume = async () => {
            try {
                setResumeLoading(true)

                const response = await fetchResume()

                if (response?.data) {
                    dispatch(setResume(response.data))
                }
            } catch (err) {
                console.error('Resume fetch error:', err)
            } finally {
                setResumeLoading(false)
            }
        }

        loadResume()
    }, [dispatch])


    const handleBack = () => {
    if (typeof onBack === 'function') {
        onBack()
    } else {
        navigate(-1)
    }
}

    // Select PDF
    const handleResumeSelect = (event) => {
        const file = event.target.files?.[0]

        if (!file) return

        setError('')
        setSuccess('')

        if (file.type !== 'application/pdf') {
            setError('Please select a PDF file.')
            event.target.value = ''
            return
        }

        if (file.size > MAX_SIZE) {
            setError('Resume size must be less than 10MB.')
            event.target.value = ''
            return
        }

        setUploadedResume(file)
    }

    // Replace existing resume
    const handleResumeUpload = async () => {
        if (!uploadedResume || uploading) return

        try {
            setUploading(true)
            setError('')
            setSuccess('')

            // Upload and analyze resume
            const formData = new FormData()
            formData.append('resume', uploadedResume)

            const response = await api.post('/api/resume/upload', formData)

            if (!response.data?.success || !response.data?.data) {
                throw new Error(
                    response.data?.message || 'Resume upload failed.'
                )
            }

            const latestResume = response.data.data

            // Update Redux immediately
            dispatch(setResume(latestResume))

            // Deduct 5 coins after successful replacement
            const coinResponse = await useCoins({
                coins: 5,
                action: 'replace-resume'
            })

            if (!coinResponse?.success) {
                setSuccess('Resume updated, but coin deduction failed. Please contact support.')
                setUploadedResume(null)
                return
            }

            // Update user coins
            setUser?.((prev) => ({
                ...prev,
                interviewCoin: coinResponse.interviewCoin
            }))

            setUploadedResume(null)
            setSuccess('Resume updated successfully! 5 coins deducted.')

        } catch (err) {
            console.error('Resume replacement error:', err)

            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to update resume.'
            )
        } finally {
            setUploading(false)
        }
    }

    // Start interview
    const handleStartInterview = async () => {
        if (!targetRole.trim() || starting) return

        if (useResume && !activeResume) {
            setError('Please upload a resume or turn off Use Resume.')
            return
        }

        if (
            typeof user?.interviewCoin === 'number' &&
            user.interviewCoin < 20
        ) {
            setError('You need at least 20 interview coins.')
            return
        }

        try {
            setStarting(true)
            setError('')
            setSuccess('')

            const response = await startInterview({
    role: targetRole.trim(),
    type: interviewType.toLowerCase(),
    useResume,
    resume: useResume ? activeResume : null
})

            const interviewId =
                response?.interviewId ||
                response?.data?.interviewId

            if (!interviewId) {
                throw new Error(
                    response?.message || 'Interview could not be created.'
                )
            }

            const coinResponse = await useCoins({
                coins: 20,
                action: 'start-interview'
            })

            if (!coinResponse?.success) {
                throw new Error(
                    coinResponse?.message || 'Unable to deduct interview coins.'
                )
            }

            setUser?.((prev) => ({
                ...prev,
                interviewCoin: coinResponse.interviewCoin
            }))

            navigate(`/interview/${interviewId}`)

        } catch (err) {
            console.error('Start interview error:', err)

            setError(
                err.response?.data?.message ||
                err.message ||
                'Something went wrong. Please try again.'
            )
        } finally {
            setStarting(false)
        }
    }

    const features = [
        'Personalized AI Questions',
        'Resume Based Interview',
        'Detailed Performance Report',
        'Real Interview Experience'
    ]

    return (
        <div className="min-h-screen w-full bg-white flex items-center justify-center px-4 py-8">

            <div className="w-full max-w-[840px] bg-[#0d0e14] text-white rounded-[28px] p-6 sm:p-8 md:p-9 shadow-2xl">

                <div className="grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] gap-8 md:gap-12">

                    {/* LEFT SECTION */}
                    <div className="flex flex-col">

                        <button
    type="button"
    onClick={handleBack}
    className="flex items-center gap-2 w-fit px-4 py-2 rounded-full bg-[#1a1b23] hover:bg-[#252630] text-sm text-gray-300 transition-colors"
>
    <FiArrowLeft />
    Back
</button>

                        <div className="mt-6">
                            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
                                Welcome back,
                                <br />
                                <span>{user?.name || 'there'}</span>
                            </h1>

                            <p className="text-gray-400 text-sm leading-6 mt-3 max-w-[290px]">
                                Practice realistic AI interviews, receive instant feedback,
                                and improve before your next job interview.
                            </p>
                        </div>

                        {/* FEATURES */}
                        <div className="flex flex-col gap-3 mt-7">
                            {features.map((feature) => (
                                <div
                                    key={feature}
                                    className="group flex items-center gap-3 bg-[#171820] border border-transparent rounded-xl px-3 py-3.5 transition-all duration-200 hover:bg-[#1e1f28] hover:border-white/5"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-green-400">
                                        <FiCheckCircle className="text-black text-lg" />
                                    </div>

                                    <span className="text-gray-300 text-sm transition-colors duration-200 group-hover:text-white">
                                        {feature}
                                    </span>
                                </div>
                            ))}
                        </div>

                    </div>

                    {/* RIGHT SECTION */}
                    <div>

                        <div className="text-center mb-7">
                            <h2 className="text-2xl font-bold">
                                Start Interview
                            </h2>

                            <p className="text-gray-500 text-sm mt-1">
                                Configure your interview preferences.
                            </p>
                        </div>

                        {/* TARGET ROLE */}
                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Target Role
                            </label>

                            <div className="flex items-center gap-3 bg-[#181920] border border-[#242530] rounded-xl px-4 focus-within:border-white/30">
                                <FiBriefcase className="text-gray-500 shrink-0" />

                                <input
                                    type="text"
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                    placeholder="e.g. Backend Developer"
                                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                                />
                            </div>
                        </div>

                        {/* INTERVIEW TYPE */}
                        <div className="mt-5">
                            <label className="block text-sm text-gray-300 mb-2">
                                Interview Type
                            </label>

                            <div className="grid grid-cols-2 gap-1 bg-[#181920] border border-[#242530] rounded-xl p-1">
                                {['Technical', 'HR'].map((type) => (
                                    <button
                                        type="button"
                                        key={type}
                                        onClick={() => setInterviewType(type)}
                                        className={`py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                            interviewType === type
                                                ? 'bg-white text-black'
                                                : 'text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* USE RESUME */}
                        <div className="mt-5 bg-[#181920] border border-[#242530] rounded-xl px-4 py-4 flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Use Resume
                                </h3>

                                <p className="text-xs text-gray-500 mt-1">
                                    AI will personalize questions using your resume.
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={useResume}
                                onClick={() => setUseResume((prev) => !prev)}
                                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                                    useResume ? 'bg-white' : 'bg-[#454650]'
                                }`}
                            >
                                <span
                                    className={`block w-5 h-5 rounded-full transition-transform ${
                                        useResume
                                            ? 'translate-x-5 bg-black'
                                            : 'translate-x-0 bg-white'
                                    }`}
                                />
                            </button>
                        </div>

                        {/* RESUME SECTION */}
                        {useResume && (
                            <div className="mt-4">

                                {resumeLoading ? (
                                    <div className="bg-[#181920] rounded-xl px-4 py-5 text-center text-sm text-gray-400">
                                        Loading your resume...
                                    </div>
                                ) : activeResume ? (
                                    <div className="bg-[#062019] border border-[#123d2d] rounded-xl px-4 py-4 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
                                                <FiFileText className="text-white text-xl" />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="text-sm font-semibold text-gray-100">
                                                    Resume Ready
                                                </h3>

                                                <p className="text-xs text-gray-400 mt-1 truncate">
                                                    {activeResume.name || 'Your saved resume'}
                                                </p>
                                            </div>
                                        </div>

                                        <FiCheckCircle className="text-green-500 text-xl shrink-0" />
                                    </div>
                                ) : (
                                    <div className="bg-[#181920] border border-[#343541] rounded-xl px-4 py-4 text-center">
                                        <FiFileText className="text-gray-500 text-2xl mx-auto mb-2" />
                                        <p className="text-sm text-gray-300">
                                            No saved resume found
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Upload a resume to personalize your interview.
                                        </p>
                                    </div>
                                )}

                                {/* REPLACE RESUME */}
                                <label className="mt-4 min-h-[115px] border border-dashed border-[#343541] rounded-xl flex flex-col items-center justify-center text-center px-4 py-5 cursor-pointer hover:bg-[#181920] hover:border-gray-500 transition-colors">
                                    <input
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        onChange={handleResumeSelect}
                                        className="hidden"
                                    />

                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-2">
                                        <FiUploadCloud className="text-black text-xl" />
                                    </div>

                                    <span className="text-sm font-semibold">
                                        {uploadedResume ? uploadedResume.name : activeResume ? 'Change Resume' : 'Upload Resume'}
                                    </span>

                                    <span className="text-xs text-gray-500 mt-1">
                                        PDF only · Maximum 10MB
                                    </span>
                                </label>

                                {uploadedResume && (
                                    <button
                                        type="button"
                                        onClick={handleResumeUpload}
                                        disabled={uploading}
                                        className="w-full mt-3 py-3 rounded-xl bg-[#d1fae5] text-[#065f46] text-sm font-semibold hover:bg-[#a7f3d0] transition-colors disabled:opacity-50"
                                    >
                                        {uploading ? 'Updating Resume...' : 'Update Resume · 5 Coins'}
                                    </button>
                                )}

                            </div>
                        )}

                        {/* STATUS */}
                        {error && (
                            <p className="text-red-400 text-xs mt-4 text-center">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="text-green-400 text-xs mt-4 text-center">
                                {success}
                            </p>
                        )}

                        {/* START INTERVIEW */}
                        <button
                            type="button"
                            onClick={handleStartInterview}
                            disabled={
                                !targetRole.trim() ||
                                starting ||
                                resumeLoading ||
                                uploading ||
                                (useResume && !activeResume)
                            }
                            className="w-full mt-5 py-3.5 rounded-xl bg-white text-black font-semibold text-sm flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            {starting ? 'Starting Interview...' : 'Start Interview'}

                            {!starting && <FiArrowRight />}
                        </button>

                        <p className="text-center text-xs text-gray-500 mt-3">
                            20 coins for starting an interview · 5 coins for changing resume
                        </p>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Step1setup
