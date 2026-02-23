import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
    BarChart3,
    Map as MapIcon,
    BookOpen,
    MessageSquare,
    LayoutDashboard,
    ShieldAlert,
    Home as HomeIcon,
    LogOut,
    Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
            if (!mobile && !isOpen) {
                // Optional: Auto-open sidebar on desktop if preferred, or maintain state
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isOpen]);

    const navItems = [
        { to: '/', icon: <HomeIcon size={20} />, label: t('nav.home') },
        { to: '/monitor', icon: <MapIcon size={20} />, label: t('nav.monitor') },
        { to: '/reports', icon: <ShieldAlert size={20} />, label: t('nav.reports') },
        { to: '/education', icon: <BookOpen size={20} />, label: t('nav.education') },
        { to: '/analytics', icon: <BarChart3 size={20} />, label: t('nav.analytics') },
        { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: t('nav.dashboard') },
        { to: '/contact', icon: <MessageSquare size={20} />, label: 'Contact' },
    ];

    const allNavItems = navItems;
    if (user && (user.role === 'admin' || user.role === 'moderator')) {
        allNavItems.push({ to: '/admin', icon: <Database size={20} />, label: 'Admin' });
    }

    return (
        <>
            {/* Mobile Overlay - Only for desktop sidebar when checking mobile view logic if needed, 
                but for vertical drop we usually don't need overlay if it pushes content, 
                however to match 'dropdown' feel we keeps overlay for clicking outside */}
            <AnimatePresence>
                {isOpen && isMobile && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-black/50 z-30 pt-[72px]"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar / Mobile Menu */}
            <motion.aside
                initial={false}
                animate={
                    isMobile
                        ? { height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }
                        : { width: isOpen ? 260 : 80 }
                }
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className={`
                    fixed z-40 bg-card border-border overflow-hidden transition-colors flex flex-col
                    ${isMobile
                        ? 'top-[72px] left-0 w-full border-b shadow-xl'
                        : 'top-0 left-0 h-full border-r pt-20'
                    }
                `}
                style={isMobile ? { pointerEvents: isOpen ? 'auto' : 'none' } : {}}
            >
                {!isMobile && <div className="h-4" />}

                <nav className={`flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar ${isMobile ? 'max-h-[70vh]' : ''}`}>
                    {allNavItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => isMobile && setIsOpen(false)}
                            className={({ isActive }) => `
                flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-300 group
                ${isActive
                                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                                    : 'text-foreground/60 hover:bg-stat-card hover:text-primary'
                                }
              `}
                        >
                            <div className={`${!isMobile && !isOpen ? 'mx-auto' : ''}`}>
                                {item.icon}
                            </div>
                            {(isOpen || isMobile) && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="font-medium whitespace-nowrap"
                                >
                                    {item.label}
                                </motion.span>
                            )}
                        </NavLink>
                    ))}

                    {/* Log out option for mobile if needed for easier access */}
                    {isMobile && user && (
                        <div className="pt-4 border-t border-border mt-2">
                            <div className="flex items-center gap-4 px-3 py-3 text-red-500 font-medium">
                                <LogOut size={20} />
                                <span>Sign Out</span>
                            </div>
                        </div>
                    )}
                </nav>
            </motion.aside>
        </>
    );
};

export default Sidebar;
