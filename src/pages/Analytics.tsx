import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    BarChart,
    Bar,
} from 'recharts';
import { Activity, Target, Bell, Share2, TrendingUp, Waves, FlaskConical } from 'lucide-react';
import { defaultAlerts } from './Home';

// ─── Ocean Health Index data (India, 2012–2024) ───────────────────────────────
const OCEAN_HEALTH_INDEX: { year: number; score: number }[] = [
    { year: 2012, score: 59.13 },
    { year: 2013, score: 60.37 },
    { year: 2014, score: 60.47 },
    { year: 2015, score: 60.73 },
    { year: 2016, score: 60.58 },
    { year: 2017, score: 63.55 },
    { year: 2018, score: 63.16 },
    { year: 2019, score: 63.55 },
    { year: 2020, score: 64.24 },
    { year: 2021, score: 64.21 },
    { year: 2022, score: 64.47 },
    { year: 2023, score: 57.46 },
    { year: 2024, score: 57.43 },
];

// ─── Inline CSV data (sea_levels_2025.csv) – yearly averages from 1880–2023 ─
const SEA_LEVEL_DATA: { year: number; gmsl: number }[] = [
    { year: 1880, gmsl: -161 }, { year: 1890, gmsl: -149 }, { year: 1900, gmsl: -130 },
    { year: 1910, gmsl: -127 }, { year: 1920, gmsl: -110 }, { year: 1930, gmsl: -105 },
    { year: 1940, gmsl: -91 }, { year: 1950, gmsl: -72 }, { year: 1960, gmsl: -37 },
    { year: 1970, gmsl: -12 }, { year: 1980, gmsl: 15 }, { year: 1990, gmsl: 41 },
    { year: 1993, gmsl: 0 }, { year: 1995, gmsl: 14 }, { year: 1997, gmsl: 22 },
    { year: 1999, gmsl: 31 }, { year: 2001, gmsl: 40 }, { year: 2003, gmsl: 52 },
    { year: 2005, gmsl: 64 }, { year: 2007, gmsl: 73 }, { year: 2009, gmsl: 82 },
    { year: 2011, gmsl: 89 }, { year: 2013, gmsl: 103 }, { year: 2015, gmsl: 116 },
    { year: 2017, gmsl: 128 }, { year: 2019, gmsl: 141 }, { year: 2021, gmsl: 156 },
    { year: 2023, gmsl: 172 }, { year: 2024, gmsl: 181 }, { year: 2025, gmsl: 189 },
];

// ─── Microplastic data ─────────────────────────────────────────────────────────
const MICROPLASTIC_DATA: { year: number; pieces_km2: number; avg: number }[] = [
    { year: 1986, pieces_km2: 44444, avg: 4200 },
    { year: 1987, pieces_km2: 205184, avg: 9800 },
    { year: 1989, pieces_km2: 92333, avg: 7100 },
    { year: 1990, pieces_km2: 70194, avg: 4900 },
    { year: 1991, pieces_km2: 198704, avg: 12100 },
    { year: 1992, pieces_km2: 133909, avg: 9400 },
    { year: 1993, pieces_km2: 133909, avg: 8800 },
    { year: 1994, pieces_km2: 86400, avg: 6200 },
    { year: 1995, pieces_km2: 174136, avg: 11400 },
    { year: 1996, pieces_km2: 113931, avg: 8900 },
    { year: 1997, pieces_km2: 100432, avg: 7300 },
    { year: 1998, pieces_km2: 89928, avg: 6800 },
    { year: 1999, pieces_km2: 173236, avg: 9200 },
    { year: 2000, pieces_km2: 152538, avg: 10100 },
    { year: 2001, pieces_km2: 248920, avg: 14300 },
    { year: 2002, pieces_km2: 261344, avg: 15600 },
    { year: 2003, pieces_km2: 294662, avg: 18200 },
    { year: 2004, pieces_km2: 404968, avg: 21500 },
    { year: 2005, pieces_km2: 542657, avg: 28700 },
    { year: 2006, pieces_km2: 216523, avg: 13200 },
    { year: 2007, pieces_km2: 559395, avg: 31400 },
    { year: 2008, pieces_km2: 366399, avg: 24800 },
    { year: 2009, pieces_km2: 398111, avg: 22600 },
    { year: 2010, pieces_km2: 88785, avg: 6700 },
    { year: 2011, pieces_km2: 236167, avg: 14900 },
    { year: 2012, pieces_km2: 12316946, avg: 98300 },
];

// ─── Custom tooltip for OHI bar chart ────────────────────────────────────────
const OHITooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const score = payload[0].value as number;
        const color = score >= 63 ? '#1da1f2' : score >= 60 ? '#f59e0b' : '#ef4444';
        return (
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 14px' }}>
                <p style={{ fontWeight: 700, color: 'var(--foreground)', marginBottom: 4 }}>Year: {label}</p>
                <p style={{ fontWeight: 800, color, fontSize: 18 }}>{score.toFixed(2)}</p>
                <p style={{ color: 'var(--foreground)', opacity: 0.5, fontSize: 11 }}>Ocean Health Index Score</p>
            </div>
        );
    }
    return null;
};

// ─── OHI Bar Chart (top of App Analytics) ────────────────────────────────────
const OHIBarChart: React.FC = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-card p-6 rounded-3xl border border-border shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
            <div>
                <h2 className="font-heading font-bold text-lg">India Ocean Health Index</h2>
                <p className="text-xs text-foreground/40 mt-1">Annual OHI scores for India (2012–2024) · Source: OHI Dataset</p>
            </div>
            <div className="flex gap-3 text-xs font-bold">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#1da1f2' }} />≥ 63 Good</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#f59e0b' }} />60–63 Fair</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#ef4444' }} />{'< 60 Poor'}</span>
            </div>
        </div>
        <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={OCEAN_HEALTH_INDEX} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                        {OCEAN_HEALTH_INDEX.map((d) => {
                            const color = d.score >= 63 ? '#1da1f2' : d.score >= 60 ? '#f59e0b' : '#ef4444';
                            return (
                                <linearGradient key={d.year} id={`ohiGrad${d.year}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={color} stopOpacity={0.9} />
                                    <stop offset="100%" stopColor={color} stopOpacity={0.4} />
                                </linearGradient>
                            );
                        })}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                    <YAxis
                        axisLine={false} tickLine={false}
                        tick={{ fill: '#888', fontSize: 12 }}
                        domain={[50, 70]}
                        tickFormatter={(v) => v.toFixed(0)}
                    />
                    <Tooltip content={<OHITooltip />} />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]} name="OHI Score">
                        {OCEAN_HEALTH_INDEX.map((d) => {
                            const color = d.score >= 63 ? '#1da1f2' : d.score >= 60 ? '#f59e0b' : '#ef4444';
                            return <Cell key={d.year} fill={`url(#ohiGrad${d.year})`} stroke={color} strokeWidth={1} />;
                        })}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">Highest Score</p>
                <p className="text-lg font-bold" style={{ color: '#1da1f2' }}>64.47 <span className="text-xs font-medium">(2022)</span></p>
            </div>
            <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">Latest Score</p>
                <p className="text-lg font-bold" style={{ color: '#ef4444' }}>57.43 <span className="text-xs font-medium">(2024)</span></p>
            </div>
            <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">Net Change</p>
                <p className="text-lg font-bold" style={{ color: '#ef4444' }}>−1.70 pts</p>
            </div>
        </div>
    </motion.div>
);

// ─── App Analytics component ─────────────────────────────────────────────────
const AppAnalytics: React.FC = () => {
    const [trendData, setTrendData] = useState([
        { month: 'Aug', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Sep', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Oct', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Nov', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Dec', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Jan', detected: 0, resolved: 0, ongoing: 0 },
        { month: 'Feb', detected: 0, resolved: 0, ongoing: 0 },
    ]);

    const [typeData, setTypeData] = useState([
        { name: 'Rip Currents', value: 0, color: '#3b82f6' },
        { name: 'Algal Blooms', value: 0, color: '#ef4444' },
        { name: 'High Surf', value: 0, color: '#10b981' },
        { name: 'Tsunamis', value: 0, color: '#f59e0b' },
        { name: 'Oil Spills', value: 0, color: '#6366f1' },
        { name: 'Ocean Pollution', value: 0, color: '#8b5cf6' },
        { name: 'Others', value: 0, color: '#94a3b8' },
    ]);

    const [visibleSeries, setVisibleSeries] = useState({ detected: true, resolved: true, ongoing: true });
    const [hiddenTypes, setHiddenTypes] = useState<string[]>([]);
    const [activeCount, setActiveCount] = useState(0);
    const [totalCount, setTotalCount] = useState(0);

    React.useEffect(() => {
        const activeHazards = JSON.parse(localStorage.getItem('ocean_hazard_alerts') || 'null') || defaultAlerts;
        const savedResolved = JSON.parse(localStorage.getItem('ocean_hazard_resolved') || '[]');
        const resolvedList = savedResolved.length > 0 ? savedResolved : Array(25).fill({ status: 'resolved' });
        const allHazards = [...activeHazards, ...savedResolved];

        setActiveCount(activeHazards.length);
        setTotalCount(activeHazards.length + resolvedList.length);

        const categoryCounts: Record<string, number> = {};
        allHazards.forEach((inc: any) => {
            if (inc.category) categoryCounts[inc.category] = (categoryCounts[inc.category] || 0) + 1;
        });
        setTypeData(prev => prev.map(item => ({ ...item, value: categoryCounts[item.name] || 0 })));

        const monthMap: Record<string, string> = { '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec', '01': 'Jan', '02': 'Feb' };
        let newTrendData = [
            { month: 'Aug', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Sep', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Oct', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Nov', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Dec', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Jan', detected: 0, resolved: 0, ongoing: 0 },
            { month: 'Feb', detected: 0, resolved: 0, ongoing: 0 },
        ];

        allHazards.forEach((inc: any) => {
            const submitStr = inc.submittedAt || inc.time || '';
            const subParts = submitStr.split(' ')[0]?.split('/');
            if (subParts && subParts.length >= 2) {
                const month = monthMap[subParts[1]];
                const trend = newTrendData.find(t => t.month === month);
                if (trend) trend.detected += 1;
            }
            if (inc.status === 'resolved' && inc.resolvedAt) {
                const resParts = inc.resolvedAt.split(' ')[0]?.split('/');
                if (resParts && resParts.length >= 2) {
                    const rMonth = monthMap[resParts[1]];
                    const rTrend = newTrendData.find(t => t.month === rMonth);
                    if (rTrend) rTrend.resolved += 1;
                }
            }
        });

        let cumDet = 0, cumRes = 0;
        const acc = newTrendData.map(t => {
            cumDet += t.detected;
            cumRes += t.resolved;
            return { ...t, detected: cumDet, resolved: cumRes, ongoing: Math.max(0, cumDet - cumRes) };
        });
        setTrendData(acc);
    }, []);

    const handleLegendClick = (e: any) => {
        const { dataKey, value } = e;
        if (value === 'Ocean Hazards Detected' || dataKey === 'detected') setVisibleSeries(p => ({ ...p, detected: !p.detected }));
        if (value === 'Ocean Hazards Resolved' || dataKey === 'resolved') setVisibleSeries(p => ({ ...p, resolved: !p.resolved }));
        if (value === 'Ongoing Improvisation' || dataKey === 'ongoing') setVisibleSeries(p => ({ ...p, ongoing: !p.ongoing }));
    };

    const toggleType = (name: string) => {
        setHiddenTypes(prev => prev.includes(name) ? prev.filter(t => t !== name) : [...prev, name]);
    };

    const pieData = typeData.map(item => ({
        ...item,
        value: hiddenTypes.includes(item.name) ? 0.001 : item.value,
        displayColor: hiddenTypes.includes(item.name) ? 'transparent' : item.color,
    }));

    // Primary color #1da1f2 for stats
    const PRIMARY = '#1da1f2';

    return (
        <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Hazards detected', value: totalCount.toString(), icon: <Activity /> },
                    { label: 'Accuracy Rate', value: '78%', icon: <Target /> },
                    { label: 'Active incidents', value: activeCount.toString(), icon: <Bell /> },
                    { label: 'Social Mentions', value: '3.2K', icon: <Share2 /> },
                ].map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                        className="bg-card p-6 rounded-2xl border border-border shadow-sm flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                        <div className="p-3 rounded-full mb-4" style={{ background: `${PRIMARY}18`, color: PRIMARY }}>{stat.icon}</div>
                        <h3 className="text-4xl font-bold mb-1" style={{ color: PRIMARY }}>{stat.value}</h3>
                        <p className="text-sm font-medium text-foreground/60">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Trend Chart */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-lg">
                <h2 className="text-center font-heading font-bold text-lg mb-6">Ocean Hazards Trend Over Time</h2>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorDetected" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorOngoing" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                            {/* @ts-ignore */}
                            <Area name="Ocean Hazards Detected" type="monotone" dataKey="detected" stroke="#3b82f6" fillOpacity={1} fill="url(#colorDetected)" strokeWidth={3} hide={!visibleSeries.detected} />
                            <Area name="Ocean Hazards Resolved" type="monotone" dataKey="resolved" stroke="#0f4c75" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={3} hide={!visibleSeries.resolved} />
                            <Area name="Ongoing Improvisation" type="monotone" dataKey="ongoing" stroke="#06b6d4" fillOpacity={1} fill="url(#colorOngoing)" strokeWidth={3} hide={!visibleSeries.ongoing} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-4">
                    {[
                        { label: 'Ocean Hazards Detected', key: 'detected', color: '#3b82f6' },
                        { label: 'Ocean Hazards Resolved', key: 'resolved', color: '#0f4c75' },
                        { label: 'Ongoing Improvisation', key: 'ongoing', color: '#06b6d4' },
                    ].map(s => {
                        const active = visibleSeries[s.key as keyof typeof visibleSeries];
                        return (
                            <button key={s.key} onClick={() => handleLegendClick({ dataKey: s.key })}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all"
                                style={{ borderColor: active ? s.color : '#cbd5e1', color: active ? s.color : '#94a3b8', background: active ? `${s.color}15` : 'transparent', opacity: active ? 1 : 0.5 }}>
                                <span className="w-2.5 h-2.5 rounded-full" style={{ background: active ? s.color : '#cbd5e1' }} />
                                {s.label}
                            </button>
                        );
                    })}
                </div>
            </motion.div>

            {/* Hazards by Type Pie */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-lg">
                <h2 className="text-center font-heading font-bold text-lg mb-6">Hazards by Type</h2>
                <div className="h-[400px] w-full flex justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={100} outerRadius={140} paddingAngle={2} dataKey="value" animationDuration={500}>
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.displayColor} strokeWidth={0} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }}
                                formatter={(_value: any, name: any) => hiddenTypes.includes(name as string) ? null : [typeData.find(t => t.name === name)?.value, name]} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2 pb-1">
                    {typeData.map(item => {
                        const isHidden = hiddenTypes.includes(item.name);
                        return (
                            <button key={item.name} onClick={() => toggleType(item.name)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all"
                                style={{ borderColor: isHidden ? '#cbd5e1' : item.color, color: isHidden ? '#94a3b8' : item.color, background: isHidden ? 'transparent' : `${item.color}15`, opacity: isHidden ? 0.5 : 1 }}>
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: isHidden ? '#cbd5e1' : item.color }} />
                                {item.name}
                            </button>
                        );
                    })}
                </div>
            </motion.div>
        </div>
    );
};

// ─── Real-Time Analytics component (from datasets) ──────────────────────────
const RealTimeAnalytics: React.FC = () => {
    const [seaRange, setSeaRange] = useState<'all' | 'modern' | 'recent'>('modern');

    const seaData = useMemo(() => {
        if (seaRange === 'recent') return SEA_LEVEL_DATA.filter(d => d.year >= 1993);
        if (seaRange === 'modern') return SEA_LEVEL_DATA.filter(d => d.year >= 1950);
        return SEA_LEVEL_DATA;
    }, [seaRange]);

    return (
        <div className="space-y-8">
            {/* OHI Bar Chart at top */}
            <OHIBarChart />
            {/* KPI Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Sea Rise Since 1993', value: '+189mm', icon: <Waves />, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                    { label: 'Peak Microplastic Density', value: '12.3M/km²', icon: <FlaskConical />, color: 'text-red-500', bg: 'bg-red-500/10' },
                    { label: 'Trend Rate (2015–25)', value: '+4.8mm/yr', icon: <TrendingUp />, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                    { label: 'Data Points Analyzed', value: '9,365+', icon: <Activity />, color: 'text-green-500', bg: 'bg-green-500/10' },
                ].map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                        className="bg-card p-6 rounded-2xl border border-border shadow-sm flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                        <div className={`p-3 rounded-full ${stat.bg} ${stat.color} mb-4`}>{stat.icon}</div>
                        <h3 className={`text-3xl font-bold ${stat.color} mb-1`}>{stat.value}</h3>
                        <p className="text-sm font-medium text-foreground/60">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Sea Level Rise Chart */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="font-heading font-bold text-lg">Global Mean Sea Level Rise</h2>
                        <p className="text-xs text-foreground/40 mt-1">Source: NOAA / NASA tide gauge &amp; satellite data (mm from baseline)</p>
                    </div>
                    <div className="flex bg-stat-card rounded-xl border border-border p-1 gap-1">
                        {(['all', 'modern', 'recent'] as const).map(r => (
                            <button key={r} onClick={() => setSeaRange(r)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${seaRange === r ? 'bg-blue-500 text-white shadow-sm' : 'text-foreground/40 hover:text-foreground/70'}`}>
                                {r === 'all' ? '1880–2025' : r === 'modern' ? '1950–2025' : '1993–2025 (Satellite)'}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={seaData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} unit="mm" />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                formatter={(v: any) => [`${v} mm`, 'Sea Level Change']}
                                labelFormatter={l => `Year: ${l}`}
                            />
                            <Area type="monotone" dataKey="gmsl" stroke="#3b82f6" strokeWidth={2.5} fill="url(#seaGrad)" dot={false} name="GMSL" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                    <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                        <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">1880 Baseline</p>
                        <p className="text-lg font-bold text-blue-400">−183 mm</p>
                    </div>
                    <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                        <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">2025 Estimated</p>
                        <p className="text-lg font-bold text-orange-500">+189 mm</p>
                    </div>
                    <div className="bg-stat-card rounded-2xl p-3 border border-border/50">
                        <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider mb-1">Total Rise</p>
                        <p className="text-lg font-bold text-red-500">372 mm</p>
                    </div>
                </div>
            </motion.div>

            {/* Microplastic Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar: Max density per year */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                    className="bg-card p-6 rounded-3xl border border-border shadow-lg">
                    <div className="mb-6">
                        <h2 className="font-heading font-bold text-lg">Marine Microplastic Density</h2>
                        <p className="text-xs text-foreground/40 mt-1">Peak Pieces/km² per year — NOAA dataset (1986–2012)</p>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MICROPLASTIC_DATA.slice(-15)} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="microGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.5} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none' }}
                                    formatter={(v: any) => [v.toLocaleString(), 'Peak (pieces/km²)']}
                                />
                                <Bar dataKey="pieces_km2" fill="url(#microGrad)" radius={[4, 4, 0, 0]} name="Peak density" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Line: Average density trend */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}
                    className="bg-card p-6 rounded-3xl border border-border shadow-lg">
                    <div className="mb-6">
                        <h2 className="font-heading font-bold text-lg">Average Microplastic Trend</h2>
                        <p className="text-xs text-foreground/40 mt-1">Annual mean concentration — derived from NOAA survey samples</p>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={MICROPLASTIC_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none' }}
                                    formatter={(v: any) => [v.toLocaleString(), 'Avg (pieces/km²)']}
                                />
                                <Line type="monotone" dataKey="avg" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6' }} name="Average density" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>


        </div>
    );
};

// ─── Main Analytics Page ─────────────────────────────────────────────────────
const Analytics: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'app' | 'realtime'>('app');

    return (
        <div className="min-h-screen bg-background p-6 lg:p-8 space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-heading font-bold text-primary">Analytics Dashboard</h1>

                {/* Tab Switcher */}
                <div className="inline-flex bg-stat-card rounded-2xl border border-border p-1.5 gap-2">
                    <button
                        id="tab-app-analytics"
                        onClick={() => setActiveTab('app')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'app'
                            ? 'bg-primary text-white shadow-md'
                            : 'text-foreground/50 hover:text-foreground/80'
                            }`}
                    >
                        App Analytics
                    </button>
                    <button
                        id="tab-realtime-analytics"
                        onClick={() => setActiveTab('realtime')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'realtime'
                            ? 'bg-primary text-white shadow-md'
                            : 'text-foreground/50 hover:text-foreground/80'
                            }`}
                    >
                        Real-Time Analytics
                    </button>
                </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                {activeTab === 'app' ? (
                    <motion.div key="app" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                        <AppAnalytics />
                    </motion.div>
                ) : (
                    <motion.div key="realtime" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                        <RealTimeAnalytics />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Analytics;
