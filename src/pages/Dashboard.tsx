import React, { useEffect, useState, useRef } from 'react';
import Ably from 'ably';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    Send,
    Trash2,
    Download,
    Users,
    AlertTriangle,
    Activity,
    RefreshCw,
    MapPin,
    Shield,
    CheckCircle,
    Plus,
    X,
    Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { defaultAlerts } from './Home';
import { recordUserAction } from '../utils/userActions';

// Ably Configuration
const ABLY_API_KEY = 'WrCMRQ.gTGkgw:IYmWNaws9SwA7LZRDRSI3fGCNfkSwR1gl3lpCL92OUk';

const Dashboard: React.FC = () => {
    // State for Chat
    const [messages, setMessages] = useState<any[]>(() => {
        const saved = localStorage.getItem('dashboard_chat_messages');
        return saved ? JSON.parse(saved) : [];
    });
    const [inputText, setInputText] = useState('');
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin' || user?.role === 'moderator';
    const [username] = useState(user?.full_name || `Responder${Math.floor(Math.random() * 1000)}`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const channelRef = useRef<any>(null);
    const ablyRef = useRef<Ably.Realtime | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // State for Incidents
    const [incidents, setIncidents] = useState<any[]>(() => {
        const saved = localStorage.getItem('ocean_hazard_alerts');
        let parsed = saved ? JSON.parse(saved) : defaultAlerts;

        parsed = parsed.map((p: any) => {
            if (!p.category || p.time?.includes('ago') || p.time?.includes('d ag') || p.time?.includes('1h')) {
                const defaultMatch = defaultAlerts.find(d => d.title === p.title);
                return defaultMatch ? defaultMatch : p;
            }
            return p;
        });
        return parsed;
    });

    useEffect(() => {
        localStorage.setItem('ocean_hazard_alerts', JSON.stringify(incidents));
    }, [incidents]);

    // State for Alert Form
    const [alertData, setAlertData] = useState({ alertType: '', location: '', contactNumber: '' });
    const [alertStatus, setAlertStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const handleDownloadChat = () => {
        const content = messages.map(m => `[${m.time}] ${m.sender}: ${m.text}`).join('\n');
        const element = document.createElement("a");
        const file = new Blob([content], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = "chat_log.txt";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const [selectedIncident, setSelectedIncident] = useState<any | null>(null);
    const [isAssigning, setIsAssigning] = useState(false);
    const [isAddIncidentModal, setIsAddIncidentModal] = useState(false);
    const HAZARD_CATEGORIES = ['Rip Currents', 'Algal Blooms', 'High Surf', 'Tsunamis', 'Oil Spills', 'Ocean Pollution', 'Others'];
    const [newIncidentForm, setNewIncidentForm] = useState({ title: '', location: '', severity: 'high', category: 'Rip Currents', description: '' });

    const handleAddIncidentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAdmin) return;
        const now = new Date();
        const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const newIncident = {
            id: Date.now(),
            title: newIncidentForm.title,
            location: newIncidentForm.location,
            severity: newIncidentForm.severity,
            category: newIncidentForm.category,
            time: formattedDate,
            submittedAt: formattedDate,
            description: newIncidentForm.description
        };
        setIncidents(prev => [newIncident, ...prev]);
        setIsAddIncidentModal(false);
        setNewIncidentForm({ title: '', location: '', severity: 'high', category: 'Rip Currents', description: '' });
    };

    const handleDeleteIncident = (id: number | string) => {
        if (!isAdmin) return;
        setIncidents(prev => prev.filter(i => i.id !== id));
        setSelectedIncident(null);
    };

    const handleResolveIncident = (incident: any) => {
        if (!isAdmin) return;
        const now = new Date();
        const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        // Remove from active alerts
        setIncidents(prev => prev.filter(i => i.id !== incident.id));

        // Add to resolved alerts
        const resolved = JSON.parse(localStorage.getItem('ocean_hazard_resolved') || '[]');
        localStorage.setItem('ocean_hazard_resolved', JSON.stringify([{ ...incident, status: 'resolved', resolvedAt: formattedDate }, ...resolved]));

        setSelectedIncident(null);
    };

    // Sort incidents by severity
    const sortedIncidents = [...incidents].sort((a, b) => {
        const severityOrder: any = { 'critical': 0, 'high': 1, 'medium': 2, 'low': 3 };
        return (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4);
    });

    useEffect(() => {
        // Initialize Ably
        const ably = new Ably.Realtime(ABLY_API_KEY);
        ablyRef.current = ably;
        const channel = ably.channels.get('emergency-chat');
        channelRef.current = channel;

        ably.connection.on('connected', () => {
            console.log('Connected to Ably');
        });

        channel.subscribe('message', (message) => {
            setMessages(prev => [...prev, message.data]);
        });

        // Load history (Ably or local fallback is already in state initialization)
        channel.history({ limit: 20 }).then((resultPage) => {
            if (resultPage && resultPage.items && resultPage.items.length > 0) {
                const history = resultPage.items.map(msg => msg.data).reverse();
                setMessages(prev => {
                    // prevent duplicate message merges locally
                    if (history.length >= prev.length) return history;
                    return prev;
                });
            }
        }).catch((err) => {
            console.error("Error loading history", err);
        });

        return () => {
            channel.unsubscribe();
            ably.close();
        };
    }, []);

    useEffect(() => {
        localStorage.setItem('dashboard_chat_messages', JSON.stringify(messages));
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async () => {
        if (!inputText.trim() || !channelRef.current) return;

        const messageData = {
            sender: username,
            text: inputText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            id: Date.now()
        };

        try {
            await channelRef.current.publish('message', messageData);
            setInputText('');
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleAlertSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch('https://formspree.io/f/mnngogvn', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(alertData)
            });
            if (response.ok) {
                setAlertStatus('success');
                recordUserAction(user, `Submitted emergency alert: ${alertData.alertType} at ${alertData.location}`, true);
                setAlertData({ alertType: '', location: '', contactNumber: '' });
                setTimeout(() => setAlertStatus('idle'), 3000);
            } else {
                setAlertStatus('error');
            }
        } catch (err) {
            setAlertStatus('error');
        }
    };

    return (
        <div className="min-h-screen bg-background p-6 lg:p-8 space-y-8">
            <h1 className="text-3xl font-heading font-bold text-primary">Authority Dashboard</h1>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-4xl font-bold text-primary">{incidents.length}</p>
                        <p className="text-sm text-foreground/60 font-medium">Active Incidents</p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Activity className="text-primary" />
                    </div>
                </div>
                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-4xl font-bold text-accent">2</p>
                        <p className="text-sm text-foreground/60 font-medium">Responders Online</p>
                    </div>
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                        <Users className="text-accent" />
                    </div>
                </div>
                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-4xl font-bold text-red-500">{incidents.filter(i => i.severity === 'high' || i.severity === 'critical').length}</p>
                        <p className="text-sm text-foreground/60 font-medium">High Priority</p>
                    </div>
                    <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center">
                        <AlertTriangle className="text-red-500" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[660px]">
                {/* Left Column: Chat */}
                <div className="lg:col-span-1 bg-card rounded-2xl border border-border shadow-lg flex flex-col overflow-hidden h-full">
                    <div className="p-4 border-b border-border flex items-center justify-between bg-stat-card/50">
                        <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                            <MessageSquare size={18} />
                            Live Coordination Chat
                        </h2>
                        <div className="flex gap-2">
                            <button onClick={() => { setMessages([]); localStorage.setItem('dashboard_chat_messages', '[]'); }} className="p-2 hover:bg-background rounded-lg text-foreground/60 hover:text-red-500 transition-colors" title="Clear Chat">
                                <Trash2 size={16} />
                            </button>
                            <button onClick={handleDownloadChat} className="p-2 hover:bg-background rounded-lg text-foreground/60 hover:text-primary transition-colors" title="Export Chat">
                                <Download size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stat-card/30">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex flex-col ${msg.sender === username ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${msg.sender === username
                                    ? 'bg-primary text-white rounded-tr-none'
                                    : 'bg-white dark:bg-gray-800 border border-border rounded-tl-none'
                                    } shadow-sm`}>
                                    <p className="text-xs font-bold opacity-70 mb-1">{msg.sender}</p>
                                    <p className="text-sm break-words whitespace-pre-wrap">{msg.text}</p>
                                </div>
                                <span className="text-[10px] text-foreground/40 mt-1 px-1">{msg.time}</span>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 border-t border-border bg-card">
                        <div className="relative">
                            <textarea
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Type a message..."
                                rows={2}
                                className="w-full bg-stat-card border border-border rounded-xl pl-4 pr-12 py-3 outline-none focus:border-primary transition-all text-sm resize-none custom-scrollbar"
                            />
                            <button
                                onClick={sendMessage}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Incidents & Resources */}
                <div className="lg:col-span-2 flex flex-col gap-6 h-full overflow-y-auto pr-1">
                    {/* Active Incidents */}
                    <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden flex-shrink-0">
                        <div className="p-4 border-b border-border flex items-center justify-between bg-stat-card/50">
                            <h2 className="font-heading font-bold text-lg">Active Incidents</h2>
                            <div className="flex gap-2">
                                {isAdmin && (
                                    <button onClick={() => setIsAddIncidentModal(true)} className="text-xs font-bold text-primary flex items-center gap-1 hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors">
                                        <Plus size={14} /> Add New
                                    </button>
                                )}
                                <button onClick={() => window.location.reload()} className="text-xs font-bold text-primary flex items-center gap-1 hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors">
                                    <RefreshCw size={14} /> Refresh
                                </button>
                            </div>
                        </div>
                        <div className="p-4 overflow-x-auto custom-scrollbar">
                            <div className="grid grid-rows-2 grid-flow-col gap-4 auto-cols-[320px]">
                                {sortedIncidents.map(incident => (
                                    <div key={incident.id} className="bg-stat-card border border-border rounded-xl p-4 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden relative">
                                        <div className={`absolute top-0 left-0 w-1 h-full ${incident.severity === 'critical' ? 'bg-red-600' :
                                            incident.severity === 'high' ? 'bg-orange-500' :
                                                incident.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                                            }`} />
                                        <div className="pl-2">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-bold text-foreground line-clamp-1" title={incident.title}>{incident.title}</h3>
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${incident.severity === 'critical' ? 'bg-red-500/10 text-red-600' :
                                                    incident.severity === 'high' ? 'bg-orange-500/10 text-orange-500' :
                                                        incident.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-blue-500/10 text-blue-500'
                                                    }`}>
                                                    {incident.severity}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-foreground/60 mb-1 line-clamp-1">
                                                <MapPin size={14} />
                                                {incident.location}
                                            </div>
                                            <div className="text-sm font-medium text-foreground/60 mb-3">{incident.category || 'Uncategorized'}</div>
                                        </div>
                                        <div className="flex items-center justify-between mt-auto pl-2">
                                            <span className="text-xs text-foreground/40">{incident.submittedAt || incident.time}</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => { setSelectedIncident(incident); setIsAssigning(false); }} className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors">Details</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>


                    {/* Emergency Contacts */}
                    <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden flex-shrink-0">
                        <div className="p-4 border-b border-border bg-stat-card/50">
                            <h2 className="font-heading font-bold text-lg text-white-500">Emergency Contacts</h2>
                        </div>
                        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { name: 'Medical Help', number: '108', icon: <Activity /> },
                                { name: 'Disaster Management', number: '1077', icon: <AlertTriangle /> },
                                { name: 'Marine Police', number: '1093', icon: <Shield /> },
                            ].map((contact, i) => (
                                <a
                                    key={i}
                                    href={`tel:${contact.number}`} // Assuming phone numbers
                                    className="flex flex-col items-center justify-center p-4 bg-gray-500/5 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer group"
                                >
                                    <div className="w-10 h-10 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                        {contact.icon}
                                    </div>
                                    <span className="font-bold text-sm text-foreground">{contact.name}</span>
                                    <span className="text-xs font-bold text-red-500">{contact.number}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Emergency Alert Form */}
            <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
                <div className="p-5 border-b border-border bg-red-500/5">
                    <h2 className="font-heading font-bold text-xl text-red-500 flex items-center gap-2">
                        <AlertTriangle />
                        Send Emergency Alert
                    </h2>
                </div>
                <div className="p-6">
                    <form onSubmit={handleAlertSubmit} className="flex flex-col lg:flex-row gap-4 items-end">
                        <div className="w-full lg:w-1/4 space-y-2">
                            <label className="text-xs font-bold text-foreground/50 uppercase tracking-wider ml-1">Alert Type</label>
                            <select
                                required
                                value={alertData.alertType}
                                onChange={(e) => setAlertData({ ...alertData, alertType: e.target.value })}
                                className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-red-500 transition-colors text-sm"
                            >
                                <option value="">Select Alert Type</option>
                                <option value="Rip Current">Rip Current Warning</option>
                                <option value="Tsunami">Tsunami Warning</option>
                                <option value="Algal Bloom">Harmful Algal Bloom</option>
                                <option value="Pollution">Pollution Incident</option>
                            </select>
                        </div>
                        <div className="w-full lg:w-1/3 space-y-2">
                            <label className="text-xs font-bold text-foreground/50 uppercase tracking-wider ml-1">Affected Location</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Marina Beach, Sector 4"
                                value={alertData.location}
                                onChange={(e) => setAlertData({ ...alertData, location: e.target.value })}
                                className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-red-500 transition-colors text-sm"
                            />
                        </div>
                        <div className="w-full lg:w-1/4 space-y-2">
                            <label className="text-xs font-bold text-foreground/50 uppercase tracking-wider ml-1">Contact Number</label>
                            <input
                                type="tel"
                                required
                                placeholder="+91..."
                                value={alertData.contactNumber}
                                onChange={(e) => setAlertData({ ...alertData, contactNumber: e.target.value })}
                                className="w-full bg-stat-card border border-border rounded-xl px-4 py-3 outline-none focus:border-red-500 transition-colors text-sm"
                            />
                        </div>
                        <div className="w-full lg:w-auto h-full">
                            <button
                                type="submit"
                                className="w-full lg:w-auto h-[46px] px-6 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-500/25 whitespace-nowrap"
                            >
                                Send Alert
                            </button>
                        </div>
                    </form>
                    {alertStatus === 'success' && (
                        <p className="mt-4 text-green-500 font-bold text-sm flex items-center gap-2">
                            <CheckCircle size={16} /> Alert sent successfully!
                        </p>
                    )}
                </div>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {selectedIncident && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setSelectedIncident(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl relative overflow-hidden"
                        >
                            <div className={`absolute top-0 left-0 w-1 h-full ${selectedIncident.severity === 'critical' ? 'bg-red-600' :
                                selectedIncident.severity === 'high' ? 'bg-orange-500' :
                                    selectedIncident.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                                }`} />
                            <div className="p-6 pl-8 flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-bold font-heading mb-2">{selectedIncident.title}</h2>
                                    <div className="flex gap-2 items-center text-sm text-foreground/60 mb-1">
                                        <MapPin size={14} /> {selectedIncident.location}
                                    </div>
                                    {selectedIncident.category && (
                                        <div className="flex gap-2 items-center text-xs text-primary font-bold mb-1">
                                            <Shield size={12} /> Category: {selectedIncident.category}
                                        </div>
                                    )}
                                    <div className="flex gap-2 items-center text-xs text-foreground/40 font-bold mb-1">
                                        <Clock size={12} /> Reported: {selectedIncident.submittedAt || selectedIncident.time}
                                    </div>
                                    {selectedIncident.resolvedAt && (
                                        <div className="flex gap-2 items-center text-xs text-green-500 font-bold mb-1">
                                            <CheckCircle size={12} /> Resolved: {selectedIncident.resolvedAt}
                                        </div>
                                    )}
                                    <div className="mt-3 mb-2">
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider inline-block ${selectedIncident.severity === 'critical' ? 'bg-red-500/10 text-red-600' :
                                            selectedIncident.severity === 'high' ? 'bg-orange-500/10 text-orange-500' :
                                                selectedIncident.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-blue-500/10 text-blue-500'
                                            }`}>
                                            {selectedIncident.severity}
                                        </span>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedIncident(null)} className="p-2 bg-stat-card border border-border rounded-xl hover:bg-background text-foreground/60 transition-colors">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="p-6 pl-8 bg-stat-card/30 border-t border-border border-b">
                                <p className="text-sm leading-relaxed">{selectedIncident.description}</p>
                            </div>
                            {isAdmin && (
                                <div className="p-4 pl-8 bg-card flex flex-col gap-3 justify-end items-end">
                                    {isAssigning ? (
                                        <div className="flex gap-2 w-full mt-2">
                                            <select className="flex-1 bg-stat-card border border-border rounded-xl px-4 py-2 outline-none text-sm text-foreground">
                                                <option>Coastal Guard Alpha</option>
                                                <option>Local Marine Rescue</option>
                                                <option>Hazmat Team Base</option>
                                                <option>Medical Unit #4</option>
                                            </select>
                                            <button onClick={() => { setIsAssigning(false); setSelectedIncident(null); }} className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all font-bold text-sm whitespace-nowrap shadow-sm shadow-green-500/20">Confirm Assign</button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-3 justify-end items-center flex-wrap">
                                            <button onClick={() => handleDeleteIncident(selectedIncident.id)} className="px-5 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500 border border-red-500/20 hover:text-white rounded-xl transition-all font-bold text-sm">Delete</button>
                                            <button onClick={() => handleResolveIncident(selectedIncident)} className="px-5 py-2.5 bg-green-500/10 text-green-500 hover:bg-green-500 border border-green-500/20 hover:text-white rounded-xl transition-all font-bold text-sm whitespace-nowrap">Mark as Resolved</button>
                                            <button onClick={() => setIsAssigning(true)} className="px-5 py-2.5 bg-foreground/10 text-foreground hover:bg-foreground hover:text-background border border-foreground/20 rounded-xl transition-all font-bold text-sm whitespace-nowrap">Assign Forces</button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}

                {isAddIncidentModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setIsAddIncidentModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl relative overflow-hidden"
                        >
                            <div className="p-6 flex justify-between items-center border-b border-border bg-stat-card/50">
                                <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                                    <Plus size={18} /> Add New Incident
                                </h2>
                                <button onClick={() => setIsAddIncidentModal(false)} className="p-2 border border-border hover:bg-stat-card rounded-xl">
                                    <X size={16} />
                                </button>
                            </div>
                            <form onSubmit={handleAddIncidentSubmit} className="p-6 space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-foreground/50 uppercase">Incident Title</label>
                                    <input required value={newIncidentForm.title} onChange={e => setNewIncidentForm({ ...newIncidentForm, title: e.target.value })} className="w-full px-4 py-3 bg-stat-card border border-border rounded-xl text-sm outline-none focus:border-primary transition-all" placeholder="e.g. Hazardous Waves" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-foreground/50 uppercase">Location</label>
                                    <input required value={newIncidentForm.location} onChange={e => setNewIncidentForm({ ...newIncidentForm, location: e.target.value })} className="w-full px-4 py-3 bg-stat-card border border-border rounded-xl text-sm outline-none focus:border-primary transition-all" placeholder="e.g. South Beach" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-foreground/50 uppercase">Category</label>
                                    <select value={newIncidentForm.category} onChange={e => setNewIncidentForm({ ...newIncidentForm, category: e.target.value })} className="w-full px-4 py-3 bg-stat-card border border-border rounded-xl text-sm outline-none focus:border-primary transition-all">
                                        {HAZARD_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-foreground/50 uppercase">Severity</label>
                                    <select value={newIncidentForm.severity} onChange={e => setNewIncidentForm({ ...newIncidentForm, severity: e.target.value })} className="w-full px-4 py-3 bg-stat-card border border-border rounded-xl text-sm outline-none focus:border-primary transition-all">
                                        <option value="critical">Critical</option>
                                        <option value="high">High</option>
                                        <option value="medium">Medium</option>
                                        <option value="low">Low</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-foreground/50 uppercase">Description</label>
                                    <textarea required value={newIncidentForm.description} onChange={e => setNewIncidentForm({ ...newIncidentForm, description: e.target.value })} className="w-full px-4 py-3 bg-stat-card border border-border rounded-xl text-sm outline-none focus:border-primary transition-all resize-none" rows={3} placeholder="Provide details..." />
                                </div>
                                <div className="pt-2">
                                    <button type="submit" className="w-full py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-md shadow-primary/20">Add Incident</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
