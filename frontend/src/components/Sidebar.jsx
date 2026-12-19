
import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useNavigate, useLocation } from 'react-router-dom'
import { GiArtificialHive } from 'react-icons/gi'
import {
    FiMenu,
    FiX,
    FiPlus,
    FiFileText,
    FiStar,
    FiMap,
    FiLogOut,
    FiChevronLeft,
    FiCreditCard,
    FiShield,
    FiChevronRight
} from 'react-icons/fi'
import { getWallet, getAdminOrders } from '../../apis/billing.api.js'
import { getAdminContacts } from '../../apis/contact.api.js'

const Sidebar = ({
    user,
    coins = 150,
    onNavigate = () => {},
    onCreateInterview = () => {},
    onLogout = () => {}
}) => {

    const navigate = useNavigate()
    const { pathname } = useLocation()

    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)
    const [adminCount, setAdminCount] = useState(0)   // payments to verify + new messages

    // only admins (ADMIN_EMAILS on the server) get the Admin Panel link
    useEffect(() => {
        let alive = true
        getWallet()
            .then(w => { if (alive) setIsAdmin(Boolean(w?.isAdmin)) })
            .catch(() => {})
        return () => { alive = false }
    }, [])

    // live red badge for admins: refreshes every 30 s, when the tab gets focus,
    // and instantly when the Admin Panel changes something
    useEffect(() => {
        if (!isAdmin) return

        let alive = true

        const refresh = async () => {
            const [orders, contacts] = await Promise.allSettled([
                getAdminOrders('submitted'),
                getAdminContacts('new')
            ])

            if (!alive) return

            const payments = orders.status === 'fulfilled' ? (orders.value?.orders?.length || 0) : 0
            const messages = contacts.status === 'fulfilled' ? (contacts.value?.newCount || 0) : 0

            setAdminCount(payments + messages)
        }

        const onVisible = () => { if (document.visibilityState === 'visible') refresh() }

        refresh()
        const timer = setInterval(refresh, 30000)
        window.addEventListener('focus', refresh)
        window.addEventListener('admin-counts-changed', refresh)
        document.addEventListener('visibilitychange', onVisible)

        return () => {
            alive = false
            clearInterval(timer)
            window.removeEventListener('focus', refresh)
            window.removeEventListener('admin-counts-changed', refresh)
            document.removeEventListener('visibilitychange', onVisible)
        }
    }, [isAdmin])

    const menuItems = [
        {
            id: 'resume-builder',
            label: 'Resume Builder',
            icon: FiFileText,
            path: '/resume'
        },
        {
            id: 'resume-scorer',
            label: 'Resume Scorer',
            icon: FiStar,
            path: '/scorer'
        },
        {
            id: 'roadmap-builder',
            label: 'Roadmap Builder',
            icon: FiMap,
            path: null,      // page ban jaye to yahan route daal do, e.g. '/roadmap'
            soon: true
        }
    ]

    const items = isAdmin
        ? [...menuItems, { id: 'admin', label: 'Admin Panel', icon: FiShield, path: '/admin', direct: true }]
        : menuItems

    const userName = user?.name || user?.displayName || 'User'
    const userEmail = user?.email || ''

    const goTo = (path) => {
        if (path && pathname !== path) navigate(path)
        setMobileOpen(false)
    }

    const handleNavigate = (item) => {
        if (item.soon || !item.path) return   // not available yet
        if (item.direct) return goTo(item.path)  // opens its own page
        onNavigate(item.id)
        goTo(item.path)
    }

    return (
        <>
            {/* Mobile Toggle */}

            <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden fixed top-4 left-4 z-[60] w-10 h-10 bg-white border border-black/10 rounded-xl shadow-md flex items-center justify-center"
            >
                {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>

            {/* Mobile Overlay */}

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileOpen(false)}
                        className="md:hidden fixed inset-0 bg-black/30 z-40"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}

            <motion.aside
                initial={false}
                animate={{
                    width: collapsed ? 80 : 260,
                    x: mobileOpen ? 0 : 0
                }}
                transition={{
                    duration: 0.3,
                    ease: 'easeInOut'
                }}
                className={`
                    fixed md:sticky top-0 left-0 z-50
                    h-screen shrink-0
                    bg-white border-r border-black/8
                    flex flex-col overflow-hidden
                    transition-transform duration-300
                    ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                `}
            >

                {/* ================= HEADER ================= */}

                <div className="h-[65px] px-4 flex items-center justify-between border-b border-black/5 shrink-0">

                    <div
                        onClick={() => goTo('/dashboard')}
                        className="flex items-center gap-2 min-w-0 cursor-pointer"
                        title="Go to Dashboard"
                    >

                        <div className="w-9 h-9 shrink-0 rounded-xl bg-black flex items-center justify-center shadow-md">
                             <img src="icon-black.svg" alt="logo" />
                        </div>

                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -8 }}
                                    className="font-extrabold text-lg tracking-tight whitespace-nowrap"
                                >
                                    CrackInterview
                                </motion.span>
                            )}
                        </AnimatePresence>

                    </div>

                    {/* Collapse Button */}

                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden md:flex w-8 h-8 items-center justify-center rounded-lg text-black/40 hover:text-black hover:bg-black/5 transition-all"
                        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                    >
                        {collapsed
                            ? <FiChevronRight size={18} />
                            : <FiChevronLeft size={18} />
                        }
                    </button>

                </div>


                {/* ================= CREATE INTERVIEW ================= */}

                <div className="px-3 pt-5">

                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                            onCreateInterview()
                            setMobileOpen(false)
                        }}
                        className={`
                            w-full h-11 rounded-xl
                            bg-black text-white
                            flex items-center
                            ${collapsed ? 'justify-center' : 'justify-start px-3'}
                            gap-3 font-semibold text-sm
                            shadow-lg shadow-black/10
                            hover:bg-neutral-800 transition-colors
                        `}
                    >
                        <FiPlus size={19} className="shrink-0" />

                        {!collapsed && (
                            <span className="whitespace-nowrap">
                                Create Interview
                            </span>
                        )}

                    </motion.button>

                </div>


                {/* ================= AGENTS ================= */}

                <div className="px-3 pt-8 flex-1">

                    {!collapsed && (
                        <p className="text-[10px] font-bold tracking-[1.5px] text-black/35 px-2 mb-3">
                            MENU
                        </p>
                    )}

                    <div className="space-y-1">

                        {items.map((item, index) => {

                            const Icon = item.icon
                            const isActive = !!item.path && pathname === item.path

                            return (
                                <motion.button
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                        duration: 0.3,
                                        delay: index * 0.08
                                    }}
                                    whileHover={item.soon ? undefined : { x: 3 }}
                                    onClick={() => handleNavigate(item)}
                                    title={collapsed ? item.label : (item.soon ? 'Coming soon' : '')}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`
                                        relative w-full flex items-center gap-3
                                        px-3 py-2.5 rounded-xl
                                        text-sm font-medium
                                        transition-all duration-200
                                        ${collapsed ? 'justify-center' : ''}
                                        ${item.soon ? 'cursor-not-allowed opacity-60' : ''}
                                        ${isActive
                                            ? 'bg-black/[0.06] text-black'
                                            : 'text-black/50 hover:bg-black/[0.04] hover:text-black'
                                        }
                                    `}
                                >

                                    <Icon
                                        size={18}
                                        className="shrink-0"
                                    />

                                    {!collapsed && (
                                        <span className="whitespace-nowrap">
                                            {item.label}
                                        </span>
                                    )}

                                    {!collapsed && item.soon && (
                                        <span className="ml-auto rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[9px] font-bold text-black/45">
                                            SOON
                                        </span>
                                    )}

                                                                    {item.id === 'admin' && adminCount > 0 && (
                                        collapsed ? (
                                            <span className="absolute top-1.5 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                                        ) : (
                                            <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center">
                                                {adminCount > 99 ? '99+' : adminCount}
                                            </span>
                                        )
                                    )}

                                </motion.button>
                            )
                        })}

                    </div>

                </div>


                {/* ================= BOTTOM SECTION ================= */}

                <div className="p-3 border-t border-black/5 space-y-3 shrink-0">

                    {/* Interview Coins */}

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => goTo('/billing')}
                        title={collapsed ? `${coins} Interview Coins` : 'Buy more coins'}
                        className={`
                            w-full rounded-xl bg-[#171717]
                            text-white flex items-center
                            ${collapsed ? 'justify-center' : 'justify-between px-3'}
                            py-3 shadow-lg shadow-black/10
                        `}
                    >

                        <div className="flex items-center gap-2.5">

                            <span className="text-lg">🪙</span>

                            {!collapsed && (
                                <div className="text-left">
                                    <p className="text-[9px] font-bold text-white/45 tracking-wider">
                                        INTERVIEW COINS
                                    </p>

                                    <p className="text-sm font-bold">
                                        {coins}
                                    </p>
                                </div>
                            )}

                        </div>

                        {!collapsed && (
                            <div className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
                                <FiPlus size={14} />
                            </div>
                        )}

                    </motion.button>


                    {/* User Profile */}

                    <div className={`
                        flex items-center gap-2.5
                        px-1 py-2
                        ${collapsed ? 'justify-center' : ''}
                    `}>

                        <div className="w-9 h-9 shrink-0 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        {!collapsed && (
                            <div className="flex-1 min-w-0">

                                <p className="text-xs font-bold truncate">
                                    {userName}
                                </p>

                                <p className="text-[10px] text-black/40 truncate">
                                    {userEmail}
                                </p>

                            </div>
                        )}

                        <button
                            onClick={onLogout}
                            title="Logout"
                            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-black/35 hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                            <FiLogOut size={17} />
                        </button>

                    </div>

                </div>

            </motion.aside>
        </>
    )
}

export default Sidebar
