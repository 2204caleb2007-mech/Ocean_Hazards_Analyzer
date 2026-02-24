import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordUserAction } from '../utils/userActions';
import qrCodeImg from './Logos/qrcode.jpg';

const Contact: React.FC = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [showQRModal, setShowQRModal] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        try {
            const response = await fetch('https://formspree.io/f/mnngogvn', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setStatus('success');
                recordUserAction(user, `Submitted contact form message from ${formData.name}`, false);
                setFormData({ name: '', email: '', subject: '', message: '' });
                setTimeout(() => setStatus('idle'), 5000);
            } else {
                setStatus('error');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            setStatus('error');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-screen bg-background p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl lg:text-5xl font-heading font-bold text-primary mb-4">Contact Us</h1>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-8"
                    >
                        <div>
                            <h2 className="text-2xl font-heading font-bold text-foreground mb-6">Let's Prevent Hazards together</h2>
                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                        <MapPin className="text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-foreground/80 font-medium">Sri Ramakrishna Institute of Technology, Pachapalayam, Coimbatore - 641010</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                        <Phone className="text-primary" />
                                    </div>
                                    <p className="text-foreground/80 font-medium">+91 9629084555</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                        <Mail className="text-primary" />
                                    </div>
                                    <p className="text-foreground/80 font-medium">2204caleb2007@gmail.com</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                        <Clock className="text-primary" />
                                    </div>
                                    <p className="text-foreground/80 font-medium">Monday - Saturday: 9:00 am - 4:45 pm</p>
                                </div>
                            </div>
                        </div>
                        <p className="text-foreground/60 leading-relaxed">
                            We prevent hazards in coastal parts of India and surrounding countries.
                        </p>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-3xl border border-border shadow-lg">
                            {status === 'success' && (
                                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-600">
                                    <CheckCircle size={20} />
                                    Message sent successfully!
                                </div>
                            )}
                            {status === 'error' && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-600">
                                    <AlertTriangle size={20} />
                                    Failed to send message. Please try again.
                                </div>
                            )}

                            <div>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Your Name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-foreground placeholder:text-foreground/40"
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Your Email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-foreground placeholder:text-foreground/40"
                                />
                            </div>
                            <div>
                                <input
                                    type="text"
                                    name="subject"
                                    placeholder="Subject"
                                    required
                                    value={formData.subject}
                                    onChange={handleChange}
                                    className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-foreground placeholder:text-foreground/40"
                                />
                            </div>
                            <div>
                                <textarea
                                    name="message"
                                    placeholder="Your Message"
                                    required
                                    rows={4}
                                    value={formData.message}
                                    onChange={handleChange}
                                    className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-foreground placeholder:text-foreground/40 resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={status === 'submitting'}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {status === 'submitting' ? (
                                    'Sending...'
                                ) : (
                                    <>
                                        Send Message
                                        <Send size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>

                {/* Support Us Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mt-24 pt-16 border-t border-border flex flex-col items-center"
                >
                    <div className="text-center mb-10">
                        <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">Support Our Mission</h2>
                        <p className="text-foreground/60 max-w-2xl mx-auto">
                            Your contribution helps us maintain our monitoring systems and expand our non-profit led hazard detection network globally. Every single donation counts.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowQRModal(true)}
                        className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-10 rounded-xl shadow-lg shadow-primary/25 transition-all text-lg mb-8"
                    >
                        Donate Now
                    </button>

                </motion.div>
            </div>

            {/* QR Code Modal */}
            <AnimatePresence>
                {showQRModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowQRModal(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden border border-border relative"
                        >
                            <button
                                onClick={() => setShowQRModal(false)}
                                className="absolute top-4 right-4 p-2 bg-foreground/5 hover:bg-foreground/10 text-foreground/50 hover:text-foreground rounded-full transition-all"
                            >
                                <X size={20} />
                            </button>

                            <div className="p-8 flex flex-col items-center justify-center">
                                <h3 className="text-2xl font-bold font-heading text-primary mb-6">Scan to Donate</h3>

                                <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-border">
                                    <div className="w-56 h-56 rounded-lg flex items-center justify-center overflow-hidden">
                                        <img src={qrCodeImg} alt="Razorpay QR Code" className="w-full h-full object-cover" />
                                    </div>
                                </div>

                                <p className="text-sm text-foreground/60 text-center">
                                    Use any UPI app to scan and support our cause. Secure payment powered by Razorpay.
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Contact;
