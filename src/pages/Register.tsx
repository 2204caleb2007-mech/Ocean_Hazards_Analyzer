import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, User, AlertTriangle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import apiClient from '../services/api-client';


import logo from './Logos/user.png';



const Register: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
        organization: '',
        role: 'public'
    });
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await apiClient.post('/api/auth/register', formData);
            navigate('/login');
        } catch {
            // Backend unavailable — use mock registration
            try {
                const existingMocks: any[] = JSON.parse(localStorage.getItem('mock_users') || '[]');
                const alreadyExists = existingMocks.some((u: any) => u.email === formData.email);
                if (alreadyExists) {
                    setError('An account with this email already exists. Please sign in instead.');
                    setIsLoading(false);
                    return;
                }
                const newUser = {
                    email: formData.email,
                    password: formData.password,
                    full_name: formData.full_name || 'New User',
                    organization: formData.organization || '',
                    role: formData.role || 'public',
                    id: 'mock-' + Date.now(),
                    is_active: true,
                    email_verified: true,
                    created_at: new Date().toISOString(),
                    notification_preferences: {}
                };
                existingMocks.push(newUser);
                localStorage.setItem('mock_users', JSON.stringify(existingMocks));
                navigate('/login?registered=1');
            } catch {
                setError('Registration failed. Please try again.');
            }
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
            window.location.href = '/';
        } catch (err: any) {
            console.error('Google registration error:', err);
            setError('Google sign up failed. Please try again or use email.');
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div
            className="min-h-screen flex items-center justify-center bg-background p-6 overflow-hidden relative"
            onClick={() => navigate(-1)}
        >
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg relative z-10"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white p-2 rounded-2xl text-white shadow-xl shadow-accent/30 mb-6 overflow-hidden">
                        <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                    <h1 className="text-3xl font-heading font-bold mb-2">Create Account</h1>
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

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 ml-1">Full Name</label>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="w-full bg-stat-card border border-border rounded-2xl py-3 px-12 outline-none focus:border-primary transition-all text-sm font-medium"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 ml-1">Email Address</label>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-primary transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-stat-card border border-border rounded-2xl py-3 px-12 outline-none focus:border-primary transition-all text-sm font-medium"
                                    placeholder="name@example.com"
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
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-stat-card border border-border rounded-2xl py-3 px-12 outline-none focus:border-primary transition-all text-sm font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 ml-1">Role</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full bg-stat-card border border-border rounded-2xl py-3 px-4 outline-none focus:border-primary transition-all text-sm font-bold"
                            >
                                <option value="public">Public Citizen</option>
                                <option value="researcher">Scientific Researcher</option>
                                <option value="coastal_manager">Coastal Manager</option>
                            </select>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 bg-accent text-white rounded-2xl font-bold shadow-lg shadow-accent/20 flex items-center justify-center gap-2 hover:bg-accent/90 transition-all disabled:opacity-70"
                        >
                            {isLoading ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <>
                                    Create Account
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

                        {/* Google Sign Up Button */}
                        <div className="flex justify-center w-full">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => setError('Google Sign Up Failed')}
                                useOneTap
                                shape="pill"
                                theme="filled_blue"
                                width="100%"
                            />
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-border text-center">
                        <p className="text-sm text-foreground/40 font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
