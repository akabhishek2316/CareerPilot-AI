import React from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../utils/axios'

// Sidebar item id  ->  route
const ROUTES = {
    'resume-scorer': '/scorer',
    // 'resume-builder': '/resume-builder',   // page ban jaye to uncomment
    // 'roadmap-builder': '/roadmap',         // page ban jaye to uncomment
}

const Dashboard = ({ user, setUser }) => {

    const navigate = useNavigate()

    const handleNavigate = (page) => {
        const path = ROUTES[page]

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

    return (
        <div className="min-h-screen bg-[#F8F9FA] text-[#0A0A0A] flex">

            {/* Sidebar */}

            <Sidebar
                user={user}
                coins={user?.interviewCoin ?? 150}
                activeItem="dashboard"
                onNavigate={handleNavigate}
                onCreateInterview={() => {
                    console.log('Create Interview')
                }}
                onLogout={handleLogout}
            />


            {/* Main Dashboard */}

            <main className="flex-1 min-w-0 p-5 md:p-8">

                {/* Header */}

                <div className="mb-8">

                    <p className="text-sm text-black/40 font-medium mb-2">
                        Overview
                    </p>

                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                        Hello, {user?.name || user?.displayName || 'User'} 👋
                    </h1>

                    <p className="text-sm text-black/45 mt-2">
                        Welcome back! Ready to prepare for your next interview?
                    </p>

                </div>


                {/* Dashboard Content */}

                <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-6 min-h-[250px]">

                    <h2 className="text-lg font-bold mb-2">
                        Your Dashboard
                    </h2>

                    <p className="text-sm text-black/45">
                        Your interview preparation journey starts here.
                    </p>

                    <button
                        onClick={() => navigate('/scorer')}
                        className="mt-5 h-10 px-5 rounded-xl bg-black text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
                    >
                        Open Resume Scorer →
                    </button>

                </div>

            </main>

        </div>
    )
}

export default Dashboard
