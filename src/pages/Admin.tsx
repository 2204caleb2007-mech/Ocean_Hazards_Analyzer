import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Users, MapPin, Trash2 } from 'lucide-react';
import type { UserRole } from '../types/schemas';
import { defaultAlerts } from './Home';

interface MockUser {
    email: string;
    full_name: string;
    role: UserRole;
    reportsSubmitted?: number;
    recentActions?: string[];
}


const RESOLVED_DATA = [
    { title: 'Oil Spill Detected', location: 'Ennore Port, TN', category: 'Oil Spills', severity: 'critical', submittedAt: '05/08/2025 08:00', resolvedAt: '09/08/2025 16:30', description: 'Minor oil sheen visible near harbor entrance.' },
    { title: 'Algal Bloom', location: 'Marina Beach, TN', category: 'Algal Blooms', severity: 'medium', submittedAt: '12/08/2025 10:15', resolvedAt: '15/08/2025 09:00', description: 'Water discoloration reported. High concentration of algae.' },
    { title: 'Rip Current Warning', location: 'Kovalam Beach, TN', category: 'Rip Currents', severity: 'high', submittedAt: '20/08/2025 07:30', resolvedAt: '21/08/2025 14:00', description: 'Strong outward currents noticed during high tide.' },
    { title: 'High Surf Advisory', location: 'Mahabalipuram, TN', category: 'High Surf', severity: 'high', submittedAt: '28/08/2025 06:45', resolvedAt: '30/08/2025 11:30', description: 'Waves exceeding 4m observed along the coastline.' },
    { title: 'Tsunami Watch', location: 'Bay of Bengal', category: 'Tsunamis', severity: 'critical', submittedAt: '02/09/2025 03:00', resolvedAt: '03/09/2025 18:00', description: 'Seismic activity reported. Monitoring ocean levels.' },
    { title: 'Coastal Pollution Hazard', location: 'Adyar Estuary, TN', category: 'Ocean Pollution', severity: 'medium', submittedAt: '10/09/2025 09:00', resolvedAt: '14/09/2025 17:00', description: 'Plastic and waste accumulation observed.' },
    { title: 'Debris Field', location: 'Rameswaram Shore, TN', category: 'Others', severity: 'low', submittedAt: '18/09/2025 11:00', resolvedAt: '20/09/2025 15:00', description: 'Floating debris posing risk to small vessels.' },
    { title: 'Active Rip Current', location: 'Pondicherry Beach', category: 'Rip Currents', severity: 'high', submittedAt: '25/09/2025 08:30', resolvedAt: '27/09/2025 12:00', description: 'Dangerous currents reported by local surfers.' },
    { title: 'Chemical Spill', location: 'Thoothukudi Port, TN', category: 'Oil Spills', severity: 'critical', submittedAt: '03/10/2025 07:45', resolvedAt: '07/10/2025 20:00', description: 'Industrial chemical leak originating from a cargo ship.' },
    { title: 'Algae Bloom', location: 'Chilika Lake, OD', category: 'Algal Blooms', severity: 'medium', submittedAt: '11/10/2025 10:00', resolvedAt: '14/10/2025 08:30', description: 'Large expanse of green algae affecting local fish.' },
    { title: 'Surge Warning', location: 'Puri Beach, OD', category: 'Tsunamis', severity: 'high', submittedAt: '19/10/2025 04:00', resolvedAt: '20/10/2025 16:00', description: 'Unusually high tides threatening coastal structures.' },
    { title: 'Pollution Discharge', location: 'Versova Beach, MH', category: 'Ocean Pollution', severity: 'high', submittedAt: '26/10/2025 09:30', resolvedAt: '30/10/2025 11:00', description: 'Dark water discharge flowing into the sea.' },
    { title: 'High Surf', location: 'Goa North Beach', category: 'High Surf', severity: 'medium', submittedAt: '04/11/2025 12:00', resolvedAt: '06/11/2025 09:00', description: 'Rough seas and high waves expected throughout the week.' },
    { title: 'Ocean Debris', location: 'Lakshadweep Coast', category: 'Others', severity: 'low', submittedAt: '12/11/2025 10:30', resolvedAt: '15/11/2025 16:00', description: 'Scattered fishing nets and plastics floating offshore.' },
    { title: 'Cyclone Aftermath', location: 'Cuddalore, TN', category: 'Tsunamis', severity: 'critical', submittedAt: '20/11/2025 06:00', resolvedAt: '25/11/2025 18:00', description: 'Coastal inundation and destroyed seawalls.' },
    { title: 'Fish Kill Incident', location: 'Chilka Lake, OD', category: 'Algal Blooms', severity: 'high', submittedAt: '28/11/2025 08:00', resolvedAt: '02/12/2025 14:00', description: 'Mass fish mortality linked to toxic bloom.' },
    { title: 'Rip Channel Formation', location: 'Gopalpur Beach, OD', category: 'Rip Currents', severity: 'medium', submittedAt: '05/12/2025 09:45', resolvedAt: '07/12/2025 11:00', description: 'Visible rip channel forming near popular swimming area.' },
    { title: 'Fuel Leak', location: 'Paradip Port, OD', category: 'Oil Spills', severity: 'critical', submittedAt: '13/12/2025 07:00', resolvedAt: '17/12/2025 20:00', description: 'Unidentified fuel seeping into harbor waters.' },
    { title: 'Red Tide', location: 'Kanniyakumari, TN', category: 'Algal Blooms', severity: 'medium', submittedAt: '21/12/2025 10:00', resolvedAt: '25/12/2025 09:00', description: 'Reddish brown water discoloration extending miles.' },
    { title: 'Tsunami Buoy Failure', location: 'Andaman Islands', category: 'Tsunamis', severity: 'low', submittedAt: '02/01/2026 11:00', resolvedAt: '05/01/2026 15:00', description: 'Early warning buoy stops transmitting data.' },
    { title: 'Industrial Discharge', location: 'Vizag Coast, AP', category: 'Ocean Pollution', severity: 'high', submittedAt: '09/01/2026 08:30', resolvedAt: '13/01/2026 16:30', description: 'Untreated effluent spotted near industrial zone.' },
    { title: 'Storm Surge', location: 'Nagapattinam, TN', category: 'High Surf', severity: 'high', submittedAt: '17/01/2026 05:00', resolvedAt: '19/01/2026 12:00', description: 'Elevated water levels flooding low-lying coastal roads.' },
    { title: 'Beach Flotsam', location: 'Murudeshwar, KA', category: 'Others', severity: 'low', submittedAt: '24/01/2026 10:15', resolvedAt: '26/01/2026 15:30', description: 'Excessive washed-up organic debris and seaweed.' },
    { title: 'Rip Current Hazard', location: 'Gokarna Beach, KA', category: 'Rip Currents', severity: 'high', submittedAt: '01/02/2026 08:00', resolvedAt: '03/02/2026 12:00', description: 'Multiple near-drowning incidents reported today.' },
    { title: 'Ocean Waste Net', location: 'Varkala Beach, KL', category: 'Ocean Pollution', severity: 'medium', submittedAt: '10/02/2026 09:00', resolvedAt: '13/02/2026 17:00', description: 'Massive abandoned fishing net entangling marine life.' },
];

const generateResolved = () => {
    return RESOLVED_DATA.map((item, i) => ({
        id: `resolved-${i}`,
        ...item,
        time: item.submittedAt,
        status: 'resolved'
    }));
};

const Admin: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'users' | 'reports'>('users');
    const [reportFilter, setReportFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [submitMonthFilter, setSubmitMonthFilter] = useState('all');
    const [resolveMonthFilter, setResolveMonthFilter] = useState('all');
    const [reportPage, setReportPage] = useState(1);
    const REPORTS_PER_PAGE = 10;

    // Users state
    const [usersList, setUsersList] = useState<MockUser[]>([]);

    // Reports state
    const [activeHazards, setActiveHazards] = useState<any[]>([]);
    const [resolvedHazards, setResolvedHazards] = useState<any[]>([]);

    useEffect(() => {
        // Load Users
        const localUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
        if (localUsers.length === 0 && user) {
            // Mock some if completely empty just to show
            localUsers.push({ email: '2204caleb2007@gmail.com', full_name: 'Administrator', role: 'admin', reportsSubmitted: 15, recentActions: ['Updated System Settings', 'Resolved High Priority Alert'] });
            localUsers.push({ email: user.email === '2204caleb2007@gmail.com' ? 'backup@admin.com' : user.email, full_name: user.full_name || 'Current User', role: user.role, reportsSubmitted: 5, recentActions: ['Finished Education Module', 'Submitted Harzard Report'] });
            localUsers.push({ email: 'test@public.com', full_name: 'Test Public', role: 'public', reportsSubmitted: 1, recentActions: ['Viewed Home'] });
            localStorage.setItem('mock_users', JSON.stringify(localUsers));
        }
        const recentComplaints = JSON.parse(localStorage.getItem('recent_complaints') || '[]');
        setUsersList(localUsers.map((u: any) => {
            const userReports = recentComplaints.filter((c: any) => c.author === u.email);
            return {
                ...u,
                reportsSubmitted: userReports.length || 0,
                recentActions: u.recentActions || ['Finished education module', 'Submitted hazard report']
            };
        }));

        // Load Active Hazards
        const savedAlerts = JSON.parse(localStorage.getItem('ocean_hazard_alerts') || 'null');
        setActiveHazards(savedAlerts || defaultAlerts);

        // Load Resolved Hazards
        let savedResolved = JSON.parse(localStorage.getItem('ocean_hazard_resolved') || '[]');
        if (savedResolved.length === 0) {
            savedResolved = generateResolved();
            localStorage.setItem('ocean_hazard_resolved', JSON.stringify(savedResolved));
        }
        setResolvedHazards(savedResolved);

    }, [user]);

    if (!user || !['admin', 'moderator'].includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    const handleRoleChange = (email: string, newRole: UserRole) => {
        const updated = usersList.map(u => u.email === email ? { ...u, role: newRole } : u);
        setUsersList(updated);
        localStorage.setItem('mock_users', JSON.stringify(updated));
    };

    const handleUnresolve = (incident: any) => {
        const newResolved = resolvedHazards.filter(i => i.id !== incident.id);
        const { status, resolvedAt, ...activeIncident } = incident;
        const newActive = [activeIncident, ...activeHazards];

        setResolvedHazards(newResolved);
        setActiveHazards(newActive);

        localStorage.setItem('ocean_hazard_resolved', JSON.stringify(newResolved));
        localStorage.setItem('ocean_hazard_alerts', JSON.stringify(newActive));
    };

    const handleDeleteIncident = (incident: any) => {
        if (!window.confirm("Are you sure you want to delete this incident?")) return;

        if (incident.status === 'resolved') {
            const newResolved = resolvedHazards.filter(i => i.id !== incident.id);
            setResolvedHazards(newResolved);
            localStorage.setItem('ocean_hazard_resolved', JSON.stringify(newResolved));
        } else {
            const newActive = activeHazards.filter(i => i.id !== incident.id);
            setActiveHazards(newActive);
            localStorage.setItem('ocean_hazard_alerts', JSON.stringify(newActive));
        }
    };

    const filteredReports = (() => {
        let list = [...activeHazards, ...resolvedHazards];

        if (reportFilter === 'unresolved') list = list.filter(i => i.status !== 'resolved');
        if (reportFilter === 'resolved') list = list.filter(i => i.status === 'resolved');

        if (categoryFilter !== 'all') {
            list = list.filter(i => i.category === categoryFilter);
        }

        const getMonthStr = (dateStr: string) => {
            if (!dateStr) return null;
            const parts = dateStr.split(' ')[0]?.split('/');
            return parts && parts.length >= 2 ? parts[1] : null;
        };

        if (submitMonthFilter !== 'all') {
            list = list.filter(i => getMonthStr(i.submittedAt || i.time) === submitMonthFilter);
        }

        if (resolveMonthFilter !== 'all') {
            list = list.filter(i => getMonthStr(i.resolvedAt) === resolveMonthFilter);
        }

        return list;
    })();

    const totalReportPages = Math.max(1, Math.ceil(filteredReports.length / REPORTS_PER_PAGE));
    const displayedReports = filteredReports.slice((reportPage - 1) * REPORTS_PER_PAGE, reportPage * REPORTS_PER_PAGE);

    return (
        <div className="min-h-screen bg-background p-6 lg:p-12 mb-8 pt-[32px]">
            <div className="flex flex-col items-center justify-center w-full">
                <h1 className="text-4xl font-heading font-bold text-primary mb-6 flex items-center gap-3">
                    <Database className="text-foreground/60" size={36} /> Admin Control Center
                </h1>

                <div className="flex gap-4 mb-10">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-8 py-3 rounded-2xl font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'users'
                            ? 'bg-gradient-to-r from-primary to-accent text-white'
                            : 'bg-card text-foreground/60 border border-border hover:border-primary/50 hover:text-primary'}`}
                    >
                        <Users size={18} />
                        User Records
                    </button>
                    <button
                        onClick={() => setActiveTab('reports')}
                        className={`px-8 py-3 rounded-2xl font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'reports'
                            ? 'bg-gradient-to-r from-primary to-accent text-white'
                            : 'bg-card text-foreground/60 border border-border hover:border-primary/50 hover:text-primary'}`}
                    >
                        <Database size={18} />
                        Reports Feed
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'users' && (
                    <motion.div
                        key="users"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col w-full max-w-6xl mx-auto"
                    >
                        <div className="bg-card rounded-3xl border border-border flex flex-col shadow-md overflow-hidden">
                            <div className="p-6 border-b border-border bg-stat-card/50 flex items-center justify-between">
                                <h2 className="text-xl font-bold font-heading flex items-center gap-2">
                                    <Users size={20} className="text-primary" /> User Management
                                </h2>
                            </div>
                            <div className="flex flex-col max-h-[600px] overflow-y-auto">
                                {usersList.length === 0 ? (
                                    <p className="p-6 text-center text-foreground/50">No users found.</p>
                                ) : (
                                    usersList.map((u, idx) => (
                                        <div key={idx} className="p-5 border-b border-border/50 hover:bg-stat-card/50 transition-all flex flex-col md:flex-row gap-6 md:items-center">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg text-foreground mb-1">{u.full_name}</h3>
                                                <p className="text-sm text-foreground/60">{u.email}</p>
                                            </div>

                                            <div className="flex-1 text-sm text-foreground/70">
                                                <div className="mb-1 font-bold text-foreground/40 text-xs uppercase">Recent Actions</div>
                                                <ul className="list-disc list-inside">
                                                    {u.recentActions?.map((act, i) => <li key={i}>{act}</li>)}
                                                </ul>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <div className="text-center">
                                                    <div className="text-xs text-foreground/40 uppercase font-bold mb-1">Reports</div>
                                                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-bold text-sm block">{u.reportsSubmitted}</span>
                                                </div>

                                                <div>
                                                    <div className="text-xs text-foreground/40 uppercase font-bold mb-1">Role Permission</div>
                                                    <select
                                                        value={u.role}
                                                        onChange={e => handleRoleChange(u.email, e.target.value as UserRole)}
                                                        className="bg-stat-card border border-border rounded-xl px-3 py-1.5 outline-none focus:border-primary text-sm font-bold block min-w-[140px]"
                                                        disabled={user?.role === 'moderator' && u.role === 'admin'}
                                                    >
                                                        <option value="public">Public</option>
                                                        <option value="researcher">Researcher</option>
                                                        <option value="coastal_manager">Coastal Manager</option>
                                                        <option value="moderator">Moderator</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'reports' && (
                    <motion.div
                        key="reports"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col w-full max-w-6xl mx-auto"
                    >
                        <div className="flex flex-wrap gap-4 justify-center mb-6">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setReportFilter('all'); setReportPage(1); }}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${reportFilter === 'all' ? 'bg-primary text-white shadow-md' : 'bg-card text-foreground/60 border border-border hover:border-primary/50 hover:text-primary'}`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => { setReportFilter('unresolved'); setReportPage(1); }}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${reportFilter === 'unresolved' ? 'bg-primary text-white shadow-md' : 'bg-card text-foreground/60 border border-border hover:border-primary/50 hover:text-primary'}`}
                                >
                                    Unresolved
                                </button>
                                <button
                                    onClick={() => { setReportFilter('resolved'); setReportPage(1); }}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${reportFilter === 'resolved' ? 'bg-primary text-white shadow-md' : 'bg-card text-foreground/60 border border-border hover:border-primary/50 hover:text-primary'}`}
                                >
                                    Resolved
                                </button>
                            </div>

                            <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setReportPage(1); }} className="bg-stat-card border border-border text-foreground/70 rounded-xl px-4 py-1.5 outline-none focus:border-primary text-sm font-bold hover:bg-stat-card/80 transition-colors">
                                <option value="all">All Categories</option>
                                <option value="Rip Currents">Rip Currents</option>
                                <option value="Algal Blooms">Algal Blooms</option>
                                <option value="High Surf">High Surf</option>
                                <option value="Tsunamis">Tsunamis</option>
                                <option value="Oil Spills">Oil Spills</option>
                                <option value="Ocean Pollution">Ocean Pollution</option>
                                <option value="Others">Others</option>
                            </select>

                            <select value={submitMonthFilter} onChange={e => { setSubmitMonthFilter(e.target.value); setReportPage(1); }} className="bg-stat-card border border-border text-foreground/70 rounded-xl px-4 py-1.5 outline-none focus:border-primary text-sm font-bold hover:bg-stat-card/80 transition-colors">
                                <option value="all">Any Reports Month</option>
                                <option value="08">August</option>
                                <option value="09">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                                <option value="01">January</option>
                                <option value="02">February</option>
                            </select>

                            {reportFilter !== 'unresolved' && (
                                <select value={resolveMonthFilter} onChange={e => { setResolveMonthFilter(e.target.value); setReportPage(1); }} className="bg-stat-card border border-border text-foreground/70 rounded-xl px-4 py-1.5 outline-none focus:border-primary text-sm font-bold hover:bg-stat-card/80 transition-colors">
                                    <option value="all">Any Resolves Month</option>
                                    <option value="08">August</option>
                                    <option value="09">September</option>
                                    <option value="10">October</option>
                                    <option value="11">November</option>
                                    <option value="12">December</option>
                                    <option value="01">January</option>
                                    <option value="02">February</option>
                                </select>
                            )}
                        </div>

                        {/* Reports count indicator */}
                        <p className="text-xs text-foreground/40 text-center mb-4 font-medium">
                            Showing {displayedReports.length === 0 ? 0 : (reportPage - 1) * REPORTS_PER_PAGE + 1}–{Math.min(reportPage * REPORTS_PER_PAGE, filteredReports.length)} of {filteredReports.length} reports
                        </p>

                        {/* Reports — no container, each card is standalone */}
                        {displayedReports.length === 0 ? (
                            <p className="p-6 text-center text-foreground/50">No reports found.</p>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {displayedReports.map((incident: any, index: number) => (
                                    <div key={incident.id || index}
                                        className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-all flex flex-col md:flex-row gap-4 items-start md:items-center relative">
                                        <button onClick={() => handleDeleteIncident(incident)} className="absolute top-4 right-4 text-red-500 hover:text-red-600 transition-colors" title="Delete Incident">
                                            <Trash2 size={16} />
                                        </button>

                                        <div className="flex-1 pr-8">
                                            <div className="flex items-center gap-3 mb-1.5">
                                                <h3 className="font-bold text-lg text-foreground">{incident.title}</h3>

                                            </div>
                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/60 mb-3">
                                                <span className="flex items-center gap-1.5"><MapPin size={14} /> {incident.location}</span>
                                                {incident.category && <span className="text-foreground/60 font-medium">{incident.category}</span>}
                                                <span>Reported: {incident.submittedAt || incident.time}</span>
                                                {incident.resolvedAt && <span>Resolved: {incident.resolvedAt}</span>}
                                            </div>
                                            <p className="text-sm text-foreground/80">{incident.description}</p>
                                        </div>

                                        <div className="flex items-center gap-2 md:items-end justify-center">
                                            {incident.status === 'resolved' && (
                                                <button onClick={() => handleUnresolve(incident)} className="px-4 py-2 bg-foreground/10 text-foreground hover:bg-foreground hover:text-background rounded-xl text-xs font-bold transition-all whitespace-nowrap">
                                                    Mark as Unresolved
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination nav */}
                        {filteredReports.length > REPORTS_PER_PAGE && (
                            <div className="flex items-center justify-center gap-6 mt-8">
                                <button
                                    onClick={() => setReportPage(p => Math.max(1, p - 1))}
                                    disabled={reportPage === 1}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm border border-border bg-card hover:bg-stat-card transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    ← Prev
                                </button>
                                <span className="text-sm text-foreground/50 font-medium">
                                    Page {reportPage} of {totalReportPages}
                                </span>
                                <button
                                    onClick={() => setReportPage(p => Math.min(totalReportPages, p + 1))}
                                    disabled={reportPage === totalReportPages}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm border border-border bg-card hover:bg-stat-card transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default Admin;
