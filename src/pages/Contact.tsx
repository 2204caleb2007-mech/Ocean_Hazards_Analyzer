import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, AlertTriangle } from 'lucide-react';
import qrCodeImg from './Logos/qrcode.jpg';

const Contact: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [selectedAmount, setSelectedAmount] = useState(100);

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
                    className="mt-24 pt-16 border-t border-border"
                >
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">Support Our Mission</h2>
                        <p className="text-foreground/60 max-w-2xl mx-auto">
                            Your contribution helps us maintain our monitoring systems and expand our hazard detection network.
                        </p>
                    </div>

                    <div className="max-w-4xl mx-auto bg-card rounded-3xl border border-border overflow-hidden shadow-xl flex flex-col md:flex-row">
                        {/* Donation Options */}
                        <div className="p-8 md:w-1/2 flex flex-col justify-center space-y-6">
                            <h3 className="text-xl font-bold font-heading text-foreground">Select Amount</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {[100, 200, 500, 1000].map((amount) => (
                                    <button
                                        key={amount}
                                        onClick={() => setSelectedAmount(amount)}
                                        className={`py-4 rounded-xl font-bold text-lg transition-all ${selectedAmount === amount
                                            ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105'
                                            : 'bg-stat-card text-foreground/70 hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20'
                                            }`}
                                    >
                                        ₹{amount}
                                    </button>
                                ))}
                            </div>
                            <div className="pt-4">
                                <p className="text-sm text-foreground/50 mb-2">Selected Amount</p>
                                <div className="text-4xl font-bold text-primary">₹ {selectedAmount}</div>
                            </div>
                        </div>

                        {/* Payment Gateway Placeholder */}
                        <div className="p-8 md:w-1/2 bg-stat-card/50 flex flex-col items-center justify-center border-l border-border/50">
                            <div className="bg-white p-4 rounded-2xl shadow-sm mb-6">
                                {/* Real QR Code */}
                                <div className="w-48 h-48 rounded-lg flex items-center justify-center overflow-hidden border border-border">
                                    <img src={qrCodeImg} alt="Razorpay QR Code" className="w-full h-full object-cover" />
                                </div>
                            </div>

                            <button className="w-full max-w-xs bg-[#3395ff] hover:bg-[#287fd6] text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2">
                                <span>Pay with Razorpay</span>
                            </button>
                            <p className="mt-4 text-xs text-foreground/40 text-center">
                                Secure payment powered by Razorpay
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Contact;
