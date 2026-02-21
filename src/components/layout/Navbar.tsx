
import React, { useState } from 'react';
import {
    Menu,
    LogOut,
    Moon,
    Sun,
    Globe,
    Bell,
    Settings
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import logo from '../../pages/Logos/user.png';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import TextType from '../animations/TextType';

interface NavbarProps {
    onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const { language, setLanguage } = useLanguage();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLoginClick = () => {
        navigate('/login');
    };

    return (
        <header className="fixed top-0 left-0 w-full h-[72px] bg-gradient-to-r from-[#1da1f2] to-[#0f4c75] z-50 shadow-md text-white">
            <div className="h-full px-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    {/* Hamburger Menu */}
                    <button
                        onClick={onMenuClick}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
                    >
                        <Menu size={24} />
                    </button>

                    {/* Branding */}
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white p-1 rounded-xl flex items-center justify-center shadow-lg backdrop-blur-sm overflow-hidden">
                            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                        </div>
                        <span className="font-heading font-bold text-lg md:text-xl tracking-tight text-white line-clamp-1">
                            Ocean Hazards Analyzer
                        </span>
                    </Link>
                </div>

                {/* Typing Effect in Center */}
                <div className="hidden lg:flex flex-1 justify-center items-center px-4 overflow-hidden">
                    <TextType
                        text={[
                            "Understanding the waves that shape our shores",
                            "Your window into ocean safety",
                            "Real-time insights for safer seas",
                            "Navigate with confidence",
                            "Know before you go"
                        ]}
                        className="text-base md:text-lg font-medium tracking-wide text-white italic text-center"
                        typingSpeed={60}
                        pauseDuration={5000}
                        showCursor
                        cursorCharacter="_"
                        loop={true}
                    />
                </div>

                <div className="flex items-center gap-4">
                    {/* Profile / User Menu */}
                    <div className="relative">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                            className="flex items-center gap-2 p-1.5 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold border-2 border-white/30 overflow-hidden">
                                {user ? (
                                    <span className="uppercase text-lg">{user.full_name ? user.full_name[0] : (user.email ? user.email[0] : 'U')}</span>
                                ) : (
                                    <Settings size={20} />
                                )}
                            </div>
                        </motion.button>

                        <AnimatePresence>
                            {isUserMenuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-2 w-72 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden text-foreground"
                                >
                                    {/* User Info Header */}
                                    <div className="p-4 border-b border-border bg-stat-card/50">
                                        <p className="text-sm font-bold truncate">{user?.full_name || 'Guest User'}</p>
                                        <p className="text-xs text-foreground/50">{user?.email || 'Not logged in'}</p>
                                    </div>

                                    {/* Settings Section */}
                                    <div className="p-2 space-y-1">

                                        {/* Theme Toggle */}
                                        <button
                                            onClick={toggleTheme}
                                            className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-stat-card rounded-xl text-sm font-medium transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
                                                <span>Appearance</span>
                                            </div>
                                            <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded capitalize">
                                                {theme}
                                            </span>
                                        </button>

                                        {/* Language Toggle */}
                                        <div className="px-3 py-2.5">
                                            <div className="flex items-center gap-3 mb-2">
                                                <Globe size={16} />
                                                <span className="text-sm font-medium">Language</span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                {['en', 'ta', 'hi'].map((lang) => (
                                                    <button
                                                        key={lang}
                                                        onClick={() => setLanguage(lang as any)}
                                                        className={`text-xs py-1.5 rounded-lg font-bold border transition-all ${language === lang
                                                            ? 'bg-primary text-white border-primary'
                                                            : 'bg-background border-border hover:border-primary/50'
                                                            }`}
                                                    >
                                                        {lang.toUpperCase()}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Notifications Mock */}
                                        <button className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-stat-card rounded-xl text-sm font-medium transition-colors">
                                            <div className="flex items-center gap-3">
                                                <Bell size={16} />
                                                <span>Notifications</span>
                                            </div>
                                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                        </button>
                                    </div>

                                    <div className="h-px bg-border my-1" />

                                    {/* Auth Actions */}
                                    <div className="p-2">
                                        {user && (
                                            <button
                                                onClick={logout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-red-500/10 rounded-xl text-sm font-bold text-red-500 transition-colors"
                                            >
                                                <LogOut size={16} />
                                                Sign Out
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {!user && (
                        <button
                            onClick={handleLoginClick}
                            className="hidden md:flex px-6 py-2 bg-white text-[#0f4c75] hover:bg-white/90 rounded-full font-bold text-sm transition-all shadow-lg"
                        >
                            Login
                        </button>
                    )}
                </div>
            </div>
            {/* Backdrop */}
            {isUserMenuOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserMenuOpen(false)}
                />
            )}
        </header>
    );
};

export default Navbar;
