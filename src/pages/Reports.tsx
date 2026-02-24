import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    MapPin,
    ChevronLeft,
    ChevronRight,
    Instagram,
    Edit3,
    Trash2
} from 'lucide-react';
import apiClient from '../services/api-client';
import { useAuth } from '../context/AuthContext';
import { recordUserAction } from '../utils/userActions';

interface Report {
    id: number | string;
    title: string;
    description: string;
    type: 'hazard' | 'safety' | 'pollution';
    severity?: 'low' | 'medium' | 'high';
    location?: string;
    date: string;
    image: string;
    author?: string;
    platform?: string; // for social media icon
    html?: string; // for instagram embeds
    timestamp?: string; // for complaints
    authorName?: string;
}

const sampleComplaints: Report[] = [
    {
        id: 1,
        title: "Oil Spill Near Harbor",
        description: "Visible oil slick spreading from commercial vessels. Wildlife at risk and swimming prohibited.",
        location: "Thoothukudi, TN",
        type: "pollution",
        severity: "high",
        image: "https://www.thecooldown.com/wp-content/uploads/2025/06/Baltimore-Harbor-oil-spillimage-recH8sUT1FWsCwwNx.jpg",
        date: "21/02/2026 12:45",
        timestamp: "21/02/2026 12:45",
        author: "71382505004.caleb@sritcbe.ac.in",
        authorName: "student"
    },
    {
        id: 2,
        title: "Chemical Runoff After Storm",
        description: "Agricultural chemicals washed into coastal waters following heavy rainfall. Water testing recommended.",
        location: "Marina beach, TN",
        type: "pollution",
        severity: "medium",
        image: "https://tse3.mm.bing.net/th/id/OIP.pzVG0IOOy2gG-_X2xE4gfgHaEJ?rs=1&pid=ImgDetMain&o=7&rm=3",
        date: "20/02/2026 15:30",
        timestamp: "20/02/2026 15:30",
        author: "71382505004.caleb@sritcbe.ac.in",
        authorName: "student"
    },
    {
        id: 3,
        title: "Industrial Waste Dumping",
        description: "Suspected illegal dumping of industrial waste from nearby factory. Unusual chemical smell reported.",
        location: "Madras ship channel, TN",
        type: "pollution",
        severity: "high",
        image: "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        date: "19/02/2026 09:15",
        timestamp: "19/02/2026 09:15",
        author: "71382505004.caleb@sritcbe.ac.in",
        authorName: "student"
    },
];

const Reports: React.FC = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    // State
    const [filter, setFilter] = useState<'all' | 'hazard' | 'safety' | 'imported'>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    const initialReports: Report[] = [
        {
            id: 'sample-1',
            title: "Coastal Cleanup Initiative",
            description: "Volunteers gathered to clean up plastic waste from our beaches. Every small effort counts!",
            image: "https://images.gmanews.tv/webpics/2022/09/cleanup_2022_09_18_11_20_30.JPG",
            author: "Ocean Conservation Group",
            date: "20/02/2026 10:00",
            type: "safety",
            platform: "instagram"
        },
        {
            id: 'sample-2',
            title: "Marine Life Research",
            description: "Our team is studying the impact of changing ocean temperatures on coral reef ecosystems.",
            image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            author: "Marine Biology Institute",
            date: "19/02/2026 14:20",
            platform: "twitter",
            type: "safety"
        },
        {
            id: 'sample-3',
            title: "Beach Safety Awareness",
            description: "Remember to always swim near lifeguard stations and pay attention to warning flags.",
            image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            author: "Coastal Safety Organization",
            date: "18/02/2026 11:10",
            platform: "facebook",
            type: "safety"
        },
        {
            id: 'sample-4',
            title: "Plastic Pollution on Beach",
            description: "Large amounts of plastic waste washed up on the shore after the storm. Need immediate cleanup.",
            location: "Mumbai, MH",
            type: "hazard",
            severity: "medium",
            image: "https://cff2.earth.com/uploads/2018/04/24174340/Ocean-plastic-pollution-carries-bacteria-harmful-to-humans.jpg",
            date: "19/02/2026 16:45"
        },
        {
            id: 'sample-5',
            title: "Sustainable Fishing Practices",
            description: "Learn how sustainable fishing helps protect our ocean ecosystems for future generations.",
            image: "https://tse4.mm.bing.net/th/id/OIP.-Uuz9IEK5OGF4YaCdFs7LgHaEO?w=330&h=188&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3",
            author: "Sustainable Fisheries Alliance",
            date: "17/02/2026 09:30",
            platform: "linkedin",
            type: "safety"
        },
        {
            id: 'sample-6',
            title: "Sewage Discharge in Bay",
            description: "Noticed unusual discoloration and odor in the water. Suspected sewage discharge.",
            location: "Cuddalore, TN",
            type: "hazard",
            severity: "high",
            image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            date: "20/02/2026 18:40"
        },
        {
            id: 'sample-7',
            title: "Strong Rip Currents Warning",
            description: "Multiple reports of dangerous rip currents at this location. Avoid swimming.",
            location: "Kolkata, WB",
            type: "hazard",
            severity: "high",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            date: "21/02/2026 12:20"
        },
        {
            id: 'sample-8',
            title: "Harmful Algal Bloom Detected",
            description: "Red tide detected along the coast. Avoid contact with water and seafood from affected areas.",
            location: "Kanniyakumari, TN",
            type: "hazard",
            severity: "medium",
            image: "https://www.attogene.com/wp-content/uploads/2023/07/closeup-algae-bloom-caused-by-excess-nutrients-water-created-with-generative-ai-1-scaled.jpg",
            date: "20/02/2026 14:10"
        }
    ];

    const [reports, setReports] = useState<Report[]>(initialReports);

    const [recentComplaints, setRecentComplaints] = useState<Report[]>(() => {
        const saved = localStorage.getItem('recent_complaints');
        const parsed: Report[] = saved ? JSON.parse(saved) : [];

        // Reassign the student email to the samples if they had the old default admin or were anonymous, without overwriting changes
        let initialList = parsed.length > 0 ? parsed.map((p: any) => {
            if ((p.id === 1 || p.id === 2 || p.id === 3) && p.author !== "71382505004.caleb@sritcbe.ac.in") {
                return { ...p, author: "71382505004.caleb@sritcbe.ac.in", authorName: "student" };
            }
            return p;
        }) : [];

        // Force inject missing samples if they were lost
        const hasSamples = initialList.some((p: any) => p.id === 1 || p.id === 2);
        if (!hasSamples) {
            return [...sampleComplaints, ...initialList];
        }
        return initialList.length > 0 ? initialList : sampleComplaints;
    });

    useEffect(() => {
        localStorage.setItem('recent_complaints', JSON.stringify(recentComplaints));
    }, [recentComplaints]);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        location: '',
        description: '',
        hazardType: '',
        severity: '',
        imageUrl: ''
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploadMethod, setUploadMethod] = useState<'file' | 'url'>('file');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
                setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const [isSubmitting, setIsSubmitting] = useState(false);

    const filteredReports = filter === 'all'
        ? reports
        : reports.filter(r => r.type === filter);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await apiClient.get('/api/reports/feed');
                if (response.data && response.data.length > 0) {
                    const formattedReports = response.data.map((r: any) => ({
                        id: r.id,
                        title: r.extra_data?.title || r.hazard_type.charAt(0).toUpperCase() + r.hazard_type.slice(1),
                        description: r.description,
                        type: (r.hazard_type === 'safety' || r.hazard_type === 'algal_bloom') ? 'safety' : 'hazard',
                        severity: r.severity,
                        location: r.location?.latitude ? `${r.location.latitude}, ${r.location.longitude}` : (r.metadata?.location || ''),
                        date: new Date(r.created_at).toLocaleDateString(),
                        image: r.media_urls?.[0] || "https://images.unsplash.com/photo-1497436072909-60f360e1d4b0?auto=format&fit=crop&q=80&w=800",
                        author: r.extra_data?.author_name || (r.user_id ? "Authenticated User" : "Anonymous"),
                        platform: r.extra_data?.instagram_id ? 'instagram' : undefined,
                        html: r.extra_data?.html
                    }));
                    setReports([...formattedReports, ...initialReports]);
                }
            } catch (err) {
                console.error("Error fetching reports feed", err);
            }
        };

        fetchReports();
    }, []);

    // Inject SnapWidget Script
    useEffect(() => {
        const scriptId = 'snapwidget-script';
        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = 'https://snapwidget.com/js/snapwidget.js';
            script.async = true;
            document.body.appendChild(script);
        }
        return () => {
            const existingScript = document.getElementById(scriptId);
            if (existingScript) {
                document.body.removeChild(existingScript);
            }
        };
    }, []);

    useEffect(() => {
        setCurrentIndex(0);
    }, [filter]);

    const paginate = (newDirection: number) => {
        setDirection(newDirection);
        setCurrentIndex((prev) => (prev + newDirection + filteredReports.length) % filteredReports.length);
    };




    const [showSuccess, setShowSuccess] = useState(false);
    const [expandedComplaintId, setExpandedComplaintId] = useState<number | string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState<number | string | null>(null);

    const handleDeleteComplaint = (id: number | string, authorEmail?: string) => {
        if (!isAdmin && user?.email !== authorEmail) return;
        setRecentComplaints(prev => prev.filter(c => c.id !== id));
    };

    const handleEditComplaint = (complaint: Report) => {
        if (!isAdmin && user?.email !== complaint.author) return;
        setFormData({
            title: complaint.title,
            location: complaint.location || '',
            description: complaint.description,
            hazardType: complaint.type,
            severity: complaint.severity || '',
            imageUrl: complaint.image
        });
        setEditingId(complaint.id);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const now = new Date();
        const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const newReport: Report = {
            id: isEditing && editingId ? editingId : Date.now(),
            title: formData.title,
            description: formData.description,
            type: 'pollution',
            severity: formData.severity as 'low' | 'medium' | 'high',
            location: formData.location,
            date: formattedDate,
            image: formData.imageUrl || "https://images.unsplash.com/photo-1497436072909-60f360e1d4b0?auto=format&fit=crop&q=80&w=800",
            author: user?.email,
            authorName: user?.full_name
        };

        try {
            if (!isEditing) {
                await fetch("https://formspree.io/f/mnngogvn", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        title: newReport.title,
                        location: newReport.location,
                        description: newReport.description,
                        severity: newReport.severity,
                        image: newReport.image,
                        type: "Complaint/Hazard Report"
                    })
                });
            }

            if (isEditing && editingId) {
                setRecentComplaints(prev => prev.map(c => c.id === editingId ? { ...newReport, author: c.author, authorName: c.authorName } : c));
                recordUserAction(user, `Updated hazard report: ${newReport.title}`, false);
            } else {
                setRecentComplaints([newReport, ...recentComplaints]);
                recordUserAction(user, `Submitted hazard report: ${newReport.title}`, true);
            }

            setShowSuccess(true);
        } catch (error) {
            console.error("Error submitting form to Formspree", error);
        } finally {
            setIsSubmitting(false);
            setFormData({ title: '', location: '', description: '', hazardType: '', severity: '', imageUrl: '' });
            setSelectedFile(null);
            setPreviewUrl(null);
            setEditingId(null);
            setIsEditing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background p-6 lg:p-12 relative overflow-x-hidden">
            {/* Header Section */}
            <div className="max-w-7xl mx-auto mb-12 flex flex-col items-center">
                <h1 className="text-4xl font-heading font-bold text-primary mb-8">Recent Posts</h1>


                {/* Filters */}
                <div className="flex flex-wrap justify-center gap-4 mb-8">
                    {['all', 'hazard', 'safety', 'imported'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as any)}
                            className={`px-6 py-2 rounded-full font-bold transition-all capitalize ${filter === f ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-card border border-border text-foreground/60 hover:bg-stat-card'}`}
                        >
                            {f === 'all' ? 'All Posts' : f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Carousel or SnapWidget based on filter */}
            {filter !== 'imported' ? (
                <div className="max-w-7xl mx-auto relative mb-12">
                    <div className="flex items-center gap-6 overflow-hidden py-4 px-2">
                        <AnimatePresence initial={false} custom={direction} mode="popLayout">
                            <motion.div
                                key={currentIndex}
                                custom={direction}
                                variants={{
                                    enter: (direction: number) => ({
                                        x: direction > 0 ? 300 : -300,
                                        opacity: 0
                                    }),
                                    center: {
                                        x: 0,
                                        opacity: 1
                                    },
                                    exit: (direction: number) => ({
                                        x: direction < 0 ? 300 : -300,
                                        opacity: 0
                                    })
                                }}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { type: "spring", stiffness: 300, damping: 30 },
                                    opacity: { duration: 0.2 }
                                }}
                                className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full"
                            >
                                {[0, 1, 2].map((offset) => {
                                    const index = (currentIndex + offset) % filteredReports.length;
                                    const report = filteredReports[index];
                                    if (!report) return null;
                                    return (
                                        <div key={report.id} className="bg-card rounded-[2rem] border border-border overflow-hidden shadow-lg hover:shadow-xl transition-all h-[480px] flex flex-col group relative">
                                            <div className="h-48 relative overflow-hidden">
                                                <img src={report.image} alt={report.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                            </div>
                                            <div className="p-6 flex-1 flex flex-col">
                                                <div className="flex items-center gap-2 mb-3">
                                                    {report.platform === 'instagram' && <Instagram size={16} className="text-pink-600" />}
                                                    <h3 className="text-xl font-bold font-heading text-foreground line-clamp-1 group-hover:text-primary transition-colors">{report.title}</h3>
                                                </div>
                                                <p className="text-foreground/60 text-sm mb-6 line-clamp-3 leading-relaxed">{report.description}</p>
                                                <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between text-[11px] font-bold text-foreground/40 uppercase tracking-wider">
                                                    {report.location ? (
                                                        <div className="flex items-center gap-1.5"><MapPin size={14} className="text-primary" /> {report.location}</div>
                                                    ) : <div>{report.author || 'Anonymous'}</div>}
                                                    <span>{report.date}</span>
                                                </div>
                                                {report.platform === 'instagram' && (
                                                    <a
                                                        href={report.id.toString().startsWith('sample') ? '#' : `https://www.instagram.com/reels/${report.id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mt-4 py-2 bg-stat-card rounded-xl text-center text-[10px] font-bold text-primary hover:bg-primary hover:text-white transition-all"
                                                    >
                                                        View Source 🔗
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Controls */}
                    <button
                        className="absolute -left-6 lg:-left-12 top-1/2 -translate-y-1/2 p-4 bg-card border border-border shadow-xl hover:bg-primary hover:text-white text-primary rounded-full transition-all z-20 group"
                        onClick={() => paginate(-1)}
                    >
                        <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                        className="absolute -right-6 lg:-right-12 top-1/2 -translate-y-1/2 p-4 bg-card border border-border shadow-xl hover:bg-primary hover:text-white text-primary rounded-full transition-all z-20 group"
                        onClick={() => paginate(1)}
                    >
                        <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            ) : (
                <div className="max-w-7xl mx-auto mb-12 flex justify-center overflow-hidden h-[1200px]">
                    <iframe
                        src="https://snapwidget.com/embed/1118696"
                        className="snapwidget-widget"
                        allowTransparency={true}
                        frameBorder={0}
                        scrolling="no"
                        style={{ border: 'none', overflow: 'hidden', width: '100%', maxWidth: '1200px', height: '100%', minHeight: '1200px', borderRadius: '1.5rem' }}
                        title="Hazards testing"
                    ></iframe>
                </div>
            )}



            {/* Submit Button Section */}
            <div className="flex justify-center mb-16">
                <button
                    onClick={() => {
                        setFormData({ title: '', hazardType: '', location: '', description: '', severity: '', imageUrl: '' });
                        setIsEditing(false);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-10 py-5 bg-accent text-white rounded-2xl font-bold hover:bg-accent/90 transition-all shadow-xl hover:shadow-2xl hover:scale-105 text-lg"
                >
                    <Plus size={24} />
                    Submit Report
                </button>
            </div>

            {/* Recent Complaints Section */}
            {recentComplaints.length > 0 && (
                <div className="max-w-7xl mx-auto mb-12">
                    <h2 className="text-3xl font-heading font-bold text-primary mb-8 text-center">Recent Complaints</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {recentComplaints.map((complaint) => (
                            <motion.div
                                key={complaint.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-card rounded-3xl border border-border overflow-hidden shadow-lg p-6"
                            >
                                <div className="h-40 rounded-2xl overflow-hidden mb-4 relative">
                                    <img src={complaint.image} alt={complaint.title} className="w-full h-full object-cover" />
                                </div>
                                <h3 className="text-xl font-bold font-heading mb-2 text-foreground">{complaint.title}</h3>
                                <p className={`text-foreground/60 text-sm mb-4 ${expandedComplaintId === complaint.id ? '' : 'line-clamp-2'}`}>
                                    {complaint.description}
                                </p>
                                {complaint.description && complaint.description.length > 100 && (
                                    <button
                                        onClick={() => setExpandedComplaintId(expandedComplaintId === complaint.id ? null : complaint.id)}
                                        className="text-primary text-xs -mt-2 mb-4 font-bold hover:underline"
                                    >
                                        {expandedComplaintId === complaint.id ? 'Read less' : 'Read more'}
                                    </button>
                                )}
                                <div className="flex items-center justify-between text-xs text-foreground/40 font-bold uppercase mb-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={12} />
                                        {complaint.location}
                                    </div>
                                    <div className="text-[10px] text-foreground/30 font-medium">
                                        Reported by: <span className="text-primary/80">{complaint.authorName || (complaint.author?.split('@')[0]) || 'Anonymous'}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-end">
                                    {(isAdmin || (user?.email && complaint.author === user.email)) && (
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => handleEditComplaint(complaint)}
                                                className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all shadow-sm"
                                                title="Edit Complaint"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteComplaint(complaint.id, complaint.author)}
                                                className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                title="Delete Complaint"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal Overlay */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setIsModalOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 50, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative bg-card w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] border border-border"
                        >
                            {!showSuccess ? (
                                <div className="p-8 md:p-12 overflow-hidden max-h-[90vh] flex flex-col">
                                    <div className="flex items-center justify-center mb-4 shrink-0 mt-2">
                                        <h2 className="text-2xl font-bold font-heading text-primary">
                                            {isEditing ? 'Update Report' : 'Register Complaint'}
                                        </h2>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto custom-scrollbar pr-2 flex-col flex-1 pl-1">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Hazard Title</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.title}
                                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                    className="w-full bg-stat-card/50 border border-border/50 rounded-2xl px-5 py-4 outline-none focus:border-primary focus:bg-card transition-all"
                                                    placeholder="e.g., Oil Spill Detected"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Location</label>
                                                <div className="relative">
                                                    <MapPin size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-primary" />
                                                    <input
                                                        type="text"
                                                        required
                                                        value={formData.location}
                                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                        className="w-full bg-stat-card/50 border border-border/50 rounded-2xl pl-12 pr-5 py-4 outline-none focus:border-primary focus:bg-card transition-all"
                                                        placeholder="Beach name or City"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Full Description</label>
                                            <textarea
                                                required
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full bg-stat-card/50 border border-border/50 rounded-2xl px-5 py-4 outline-none focus:border-primary focus:bg-card transition-all resize-none"
                                                rows={4}
                                                placeholder="Provide as much detail as possible about the hazard..."
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Severity Level</label>
                                                <select
                                                    required
                                                    value={formData.severity}
                                                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                                    className="w-full bg-stat-card/50 border border-border/50 rounded-2xl px-5 py-4 outline-none focus:border-primary focus:bg-card transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Select Level</option>
                                                    <option value="low">Low - Minor Issue</option>
                                                    <option value="medium">Medium - Action Needed</option>
                                                    <option value="high">High - Immediate Danger</option>
                                                </select>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-4 bg-stat-card/50 p-1.5 rounded-2xl border border-border/50">
                                                    <button
                                                        type="button"
                                                        onClick={() => setUploadMethod('file')}
                                                        className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${uploadMethod === 'file' ? 'bg-primary text-white shadow-lg' : 'text-foreground/40 hover:text-foreground/60'}`}
                                                    >
                                                        Upload File
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setUploadMethod('url')}
                                                        className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${uploadMethod === 'url' ? 'bg-primary text-white shadow-lg' : 'text-foreground/40 hover:text-foreground/60'}`}
                                                    >
                                                        Paste URL
                                                    </button>
                                                </div>

                                                {uploadMethod === 'file' ? (
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Import Evidence (Image)</label>
                                                        <div className="relative group/upload">
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={handleFileChange}
                                                                className="hidden"
                                                                id="file-upload"
                                                            />
                                                            <label
                                                                htmlFor="file-upload"
                                                                className="w-full h-[58px] bg-stat-card/50 border border-dashed border-border/50 rounded-2xl flex items-center px-5 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
                                                            >
                                                                {previewUrl ? (
                                                                    <div className="flex items-center gap-3 w-full">
                                                                        <img src={previewUrl} className="w-8 h-8 rounded-lg object-cover" alt="Preview" />
                                                                        <span className="text-sm font-medium text-foreground/60 truncate">{selectedFile?.name}</span>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center gap-3 text-foreground/40">
                                                                        <Plus size={18} />
                                                                        <span className="text-sm font-medium">Click to upload image</span>
                                                                    </div>
                                                                )}
                                                            </label>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest ml-1">Photo URL</label>
                                                        <input
                                                            type="url"
                                                            value={formData.imageUrl}
                                                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                                            className="w-full bg-stat-card/50 border border-border/50 rounded-2xl px-5 py-4 outline-none focus:border-primary focus:bg-card transition-all"
                                                            placeholder="https://example.com/image.jpg"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="pt-4 flex justify-center">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-2/3 md:w-1/2 bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                                            >
                                                {isSubmitting ? (
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    <>
                                                        {isEditing ? 'Update Report' : 'Register Report'}
                                                        {!isEditing && <Plus size={18} className="group-hover:rotate-90 transition-transform" />}
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div className="p-12 text-center flex flex-col items-center">
                                    <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-8 animate-bounce">
                                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
                                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                    <h2 className="text-3xl font-bold font-heading text-foreground mb-4">Report Submitted!</h2>
                                    <p className="text-foreground/60 mb-10 leading-relaxed max-w-sm">
                                        Thank you for your contribution. Your report has been successfully registered and sent via Formspree. Together, we keep our oceans safe.
                                    </p>
                                    <button
                                        onClick={() => {
                                            setIsModalOpen(false);
                                            setShowSuccess(false);
                                        }}
                                        className="px-12 py-4 bg-primary text-white rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-primary/20"
                                    >
                                        Close Portal
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reports;
