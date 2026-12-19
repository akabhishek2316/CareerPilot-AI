
import React, { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'

import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Scorer from './pages/Scorer.jsx'
import ResumeBuilder from './pages/ResumeBuilder.jsx'
import Contact from './pages/Contact.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import { getCurrentUser } from '../apis/user.api.js'
import { getResume } from '../apis/resume.api.js'
import { setResume } from './redux/resumeSlice.js'
import InterviewStart from './pages/InterviewStart.jsx'
import InterviewPage from './pages/InterviewPage.jsx'
import InterviewReport from './pages/InterviewReport.jsx'
import Billing from './pages/Billing.jsx'

import ChatAssistant from './components/assistant/ChatAssistant.jsx'

const App = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const dispatch = useDispatch()
  const location = useLocation()

  useEffect(() => {
    const getUser = async () => {
      try {
        const data = await getCurrentUser()
        setUser(data?.user || null)
      } catch (error) {
        console.error("User Fetch Error:", error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [])

  useEffect(() => {
    const getResumeData = async () => {
      try {
        const result = await getResume()

        if (result?.data) {
          dispatch(setResume(result.data))
        }
      } catch (error) {
        console.error("Resume Fetch Error:", error)
      }
    }

    getResumeData()
  }, [dispatch])

  if (loading) {
    return (
      <div className='fixed top-0 left-0 w-full z-[9999]'>
        <div className='h-1 bg-black animate-pulse w-full' />
      </div>
    )
  }

  // hidden during the live interview so answers can't be looked up
  const inLiveInterview = /^\/interview\/[^/]+\/?$/.test(location.pathname)
  const assistantPage = location.pathname.split('/')[1] || 'home'

  return (
    <>
    <Routes>

      <Route path='/contact' element={<Contact user={user} />} />


<Route path='/admin' element={user ? <AdminPanel user={user} setUser={setUser} /> : <Navigate to='/' replace />} />

      <Route
        path='/'
        element={
          user
            ? <Navigate to="/dashboard" replace />
            : <Home setUser={setUser} />
        }
      />

      <Route
        path='/dashboard'
        element={
          user
            ? <Dashboard user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/scorer'
        element={
          user
            ? <Scorer user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/resume'
        element={
          user
            ? <ResumeBuilder user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/interview'
        element={
          user
            ? <InterviewStart user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/interview/:id'
        element={
          user
            ? <InterviewPage user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/interview/:id/report'
        element={
          user
            ? <InterviewReport user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

      <Route
        path='/billing'
        element={
          user
            ? <Billing user={user} setUser={setUser} />
            : <Navigate to="/" replace />
        }
      />

    </Routes>

    {user && !inLiveInterview && (
      <ChatAssistant user={user} page={assistantPage} />
    )}
    </>
  )
}

export default App
