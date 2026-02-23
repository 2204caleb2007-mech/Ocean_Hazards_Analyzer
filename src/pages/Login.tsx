import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertTriangle, CheckCircle2, Loader2, KeyRound, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import apiClient from '../services/api-client';


import logo from './Logos/user.png';

// ─── Forgot Password Modal ────────────────────────────────────────────────────
type ForgotStep = 'email' | 'otp' | 'reset' | 'done';

const ForgotPasswordModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [step, setStep] = useState<ForgotStep>('email');
    const [fpEmail, setFpEmail] = useState('');
    const [otpSent, setOtpSent] = useState('');
    const [otpInput, setOtpInput] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fpError, setFpError] = useState<string | null>(null);
    const [fpLoading, setFpLoading] = useState(false);

    // Step 1: Send OTP
    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setFpError(null);
        setFpLoading(true);
        // Simulate sending OTP (mock: generate 6-digit code)
        await new Promise(r => setTimeout(r, 1200));
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setOtpSent(code);
        // In a real implementation the code would be emailed via Google OAuth / backend
        console.info('[Mock OTP for demo]', code); // visible in browser console for testing
        setFpLoading(false);
        setStep('otp');
    };

    // Step 2: Verify OTP
    const handleVerifyOTP = (e: React.FormEvent) => {
        e.preventDefault();
        setFpError(null);
        if (otpInput.trim() !== otpSent) {
            setFpError('Incorrect OTP. Please check the code sent to your email.');
            return;
        }
        setStep('reset');
    };

    // Step 3: Reset password
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setFpError(null);
        if (newPassword !== confirmPassword) {
            setFpError('Passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setFpError('Password must be at least 6 characters.');
            return;
        }
        setFpLoading(true);
        await new Promise(r => setTimeout(r, 900));
        // Update password in mock_users store if present
        try {
            const mockUsers: any[] = JSON.parse(localStorage.getItem('mock_users') || '[]');
            const idx = mockUsers.findIndex((u: any) => u.email === fpEmail);
            if (idx !== -1) {
                mockUsers[idx].password = newPassword;
                localStorage.setItem('mock_users', JSON.stringify(mockUsers));
            }
        } catch { /* ignore */ }
        setFpLoading(false);
        setStep('done');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-card border border-border rounded-3xl shadow-2xl p-8 w-full max-w-md z-10"
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-foreground/40 hover:text-foreground transition-colors">
                    <X size={20} />
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="p-3 rounded-full mb-3" style={{ background: '#1da1f218' }}>
                        <KeyRound size={24} style={{ color: '#1da1f2' }} />
                    </div>
                    <h2 className="text-xl font-heading font-bold">
                        {step === 'email' && 'Forgot Password'}
                        {step === 'otp' && 'Verify OTP'}
                        {step === 'reset' && 'Set New Password'}
                        {step === 'done' && 'Password Updated!'}
                    </h2>
                    <p className="text-xs text-foreground/50 mt-1 text-center">
                        {step === 'email' && 'Enter your email address and we\'ll send you a one-time password.'}
                        {step === 'otp' && `A 6-digit OTP has been sent to ${fpEmail}. Check your inbox.`}
                        {step === 'reset' && 'Enter your new password below.'}
                        {step === 'done' && 'Your password has been reset successfully. You can now sign in.'}
                    </p>
                </div>

                {fpError && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-2 text-red-500 text-sm">
                        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                        {fpError}
                    </motion.div>
                )}

                {step === 'email' && (
                    <form onSubmit={handleSendOTP} className="space-y-4">
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email" required value={fpEmail}
                                onChange={e => setFpEmail(e.target.value)}
                                className="w-full bg-stat-card border border-border rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                placeholder="name@organization.com"
                            />
                        </div>
                        <button type="submit" disabled={fpLoading}
                            className="w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-70"
                            style={{ background: '#1da1f2' }}>
                            {fpLoading ? <Loader2 size={18} className="animate-spin" /> : <>Send OTP <ArrowRight size={18} /></>}
                        </button>
                    </form>
                )}

                {step === 'otp' && (
                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-3 text-xs text-blue-500 font-medium text-center">
                            💡 Demo mode: check browser console (F12) for the OTP code
                        </div>
                        <input
                            type="text" required maxLength={6} value={otpInput}
                            onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            className="w-full bg-stat-card border border-border rounded-2xl py-3.5 px-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-2xl font-bold tracking-[0.5em] text-center"
                            placeholder="······"
                        />
                        <button type="submit"
                            className="w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all"
                            style={{ background: '#1da1f2' }}>
                            Verify OTP <ArrowRight size={18} />
                        </button>
                        <button type="button" onClick={() => setStep('email')}
                            className="w-full text-xs text-foreground/50 hover:text-foreground/80 transition-colors">
                            Resend OTP
                        </button>
                    </form>
                )}

                {step === 'reset' && (
                    <form onSubmit={handleResetPassword} className="space-y-4">
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password" required value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                className="w-full bg-stat-card border border-border rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                placeholder="New password"
                            />
                        </div>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password" required value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className="w-full bg-stat-card border border-border rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                placeholder="Confirm new password"
                            />
                        </div>
                        <button type="submit" disabled={fpLoading}
                            className="w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-70"
                            style={{ background: '#1da1f2' }}>
                            {fpLoading ? <Loader2 size={18} className="animate-spin" /> : <>Reset Password <ArrowRight size={18} /></>}
                        </button>
                    </form>
                )}

                {step === 'done' && (
                    <div className="flex flex-col items-center gap-4">
                        <div className="p-4 rounded-full bg-green-500/10">
                            <CheckCircle2 size={32} className="text-green-500" />
                        </div>
                        <button onClick={onClose}
                            className="w-full py-3.5 rounded-2xl font-bold text-white transition-all"
                            style={{ background: '#1da1f2' }}>
                            Back to Sign In
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};



// ─── Login Page ───────────────────────────────────────────────────────────────
const Login: React.FC = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState(() => localStorage.getItem('login_email') || '');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(() => localStorage.getItem('remember_me') === 'true');
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(() => {
        const params = new URLSearchParams(location.search);
        return params.get('registered') === '1' ? 'Registration successful! You can now sign in.' : null;
    });
    const [isLoading, setIsLoading] = useState(false);
    const [showForgot, setShowForgot] = useState(false);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsLoading(true);

        localStorage.setItem('remember_me', String(rememberMe));
        if (rememberMe) {
            localStorage.setItem('login_email', email);
        } else {
            localStorage.removeItem('login_email');
        }

        try {
            await login({ email, password });
            navigate('/');
        } catch (err: any) {
            console.error('Login error:', err);
            setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await apiClient.post('/api/auth/google', {
                credential: credentialResponse.credential
            });
            const { access_token } = response.data;
            localStorage.setItem('access_token', access_token);
            // AuthContext will pick it up on reload or state update
            window.location.href = '/';
        } catch (err: any) {
            console.error('Google login error:', err);
            setError('Google login failed. Please try again or use email.');
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <>
            <AnimatePresence>
                {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
            </AnimatePresence>

            <div
                className="min-h-screen flex items-center justify-center bg-background p-6 overflow-hidden relative"
                onClick={() => navigate(-1)}
            >
                {/* Background Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]" />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md relative z-10"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white p-2 rounded-2xl text-white shadow-xl shadow-primary/30 mb-6 overflow-hidden">
                            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                        </div>
                        <h1 className="text-3xl font-heading font-bold mb-2">Welcome Back</h1>
                    </div>

                    <div className="bg-card p-8 rounded-[2.5rem] border border-border shadow-2xl glass">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 text-red-500 text-sm font-medium"
                                >
                                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                                    {error}
                                </motion.div>
                            )}

                            {successMessage && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-start gap-3 text-green-500 text-sm font-medium"
                                >
                                    <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                                    {successMessage}
                                </motion.div>
                            )}

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 ml-1">Email Address</label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                            <Mail size={18} />
                                        </div>
                                        <input
                                            type="email"
                                            name="email"
                                            autoComplete="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-stat-card border border-border rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                            placeholder="name@organization.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 ml-1">Password</label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            name="password"
                                            autoComplete="current-password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full bg-stat-card border border-border rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between px-1">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 cursor-pointer"
                                    />
                                    <span className="text-xs font-bold text-foreground/40 hover:text-foreground/60 transition-colors">Remember me</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowForgot(true)}
                                    className="text-xs font-bold text-primary hover:underline"
                                >
                                    Forgot password?
                                </button>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </motion.button>

                            {/* Divider */}
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-px bg-border" />
                                <span className="text-xs text-foreground/30 font-bold">OR</span>
                                <div className="flex-1 h-px bg-border" />
                            </div>

                            {/* Google Login Button */}
                            <div className="flex justify-center w-full">
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={() => setError('Google Login Failed')}
                                    useOneTap
                                    shape="pill"
                                    theme="filled_blue"
                                    width="100%"
                                />
                            </div>
                        </form>

                        <div className="mt-8 pt-6 border-t border-border text-center">
                            <p className="text-sm text-foreground/40 font-medium">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-primary font-bold hover:underline">Create Account</Link>
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default Login;
