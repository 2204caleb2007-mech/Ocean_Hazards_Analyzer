import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
    Legend
} from 'recharts';
import { Activity, Target, Bell, Share2 } from 'lucide-react';

const Analytics: React.FC = () => {
    // Mock Data
    const [trendData] = useState([
        { month: 'Apr', detected: 12, resolved: 8, ongoing: 4 },
        { month: 'May', detected: 19, resolved: 14, ongoing: 5 },
        { month: 'Jun', detected: 15, resolved: 10, ongoing: 5 },
        { month: 'Jul', detected: 22, resolved: 16, ongoing: 6 },
        { month: 'Aug', detected: 18, resolved: 12, ongoing: 6 },
        { month: 'Sep', detected: 25, resolved: 18, ongoing: 7 },
        { month: 'Oct', detected: 31, resolved: 22, ongoing: 9 },
    ]);

    const typeData = [
        { name: 'Rip Currents', value: 30, color: '#3b82f6' },
        { name: 'Algal Blooms', value: 20, color: '#ef4444' },
        { name: 'High Surf', value: 15, color: '#10b981' },
        { name: 'Tsunamis', value: 10, color: '#f59e0b' },
        { name: 'Oil Spills', value: 10, color: '#6366f1' },
        { name: 'Ocean Pollution', value: 10, color: '#8b5cf6' },
        { name: 'Others', value: 5, color: '#94a3b8' },
    ];

    // Toggle states for Line Chart
    const [visibleSeries, setVisibleSeries] = useState({
        detected: true,
        resolved: true,
        ongoing: true
    });

    const [hiddenTypes, setHiddenTypes] = useState<string[]>([]);

    const handleLegendClick = (e: any) => {
        const { dataKey, value } = e;
        // AreaChart uses dataKey in handleLegendClick sometimes, or value
        if (value === 'Ocean Hazards Detected' || dataKey === 'detected')
            setVisibleSeries(prev => ({ ...prev, detected: !prev.detected }));
        if (value === 'Ocean Hazards Resolved' || dataKey === 'resolved')
            setVisibleSeries(prev => ({ ...prev, resolved: !prev.resolved }));
        if (value === 'Ongoing Improvisation' || dataKey === 'ongoing')
            setVisibleSeries(prev => ({ ...prev, ongoing: !prev.ongoing }));
    };

    const toggleType = (name: string) => {
        setHiddenTypes(prev =>
            prev.includes(name)
                ? prev.filter(t => t !== name)
                : [...prev, name]
        );
    };

    // For the pie: hidden items = value 0.001 + transparent so recharts resizes naturally,
    // but we still know which names exist so the custom legend can toggle them back.
    const pieData = typeData.map(item => ({
        ...item,
        value: hiddenTypes.includes(item.name) ? 0.001 : item.value,
        displayColor: hiddenTypes.includes(item.name) ? 'transparent' : item.color
    }));

    return (
        <div className="min-h-screen bg-background p-6 lg:p-8 space-y-8">
            <h1 className="text-3xl font-heading font-bold text-center mb-8 text-primary">Analytics Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Hazards Detected', value: '>142', icon: <Activity />, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                    { label: 'Accuracy Rate', value: '78%', icon: <Target />, color: 'text-green-500', bg: 'bg-green-500/10' },
                    { label: 'Active Alerts', value: '24', icon: <Bell />, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
                    { label: 'Social Mentions', value: '3.2K', icon: <Share2 />, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-card p-6 rounded-2xl border border-border shadow-sm flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow"
                    >
                        <div className={`p-3 rounded-full ${stat.bg} ${stat.color} mb-4`}>
                            {stat.icon}
                        </div>
                        <h3 className={`text-4xl font-bold ${stat.color} mb-1`}>{stat.value}</h3>
                        <p className="text-sm font-medium text-foreground/60">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Trend Chart */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-lg"
            >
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
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            />
                            <Legend
                                onClick={handleLegendClick}
                                verticalAlign="top"
                                height={36}
                                iconType="rect"
                                wrapperStyle={{ paddingBottom: '20px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                                // @ts-ignore
                                payload={[
                                    { value: 'Ocean Hazards Detected', type: 'rect', id: 'detected', color: visibleSeries.detected ? '#3b82f6' : '#ccc', inactive: !visibleSeries.detected },
                                    { value: 'Ocean Hazards Resolved', type: 'rect', id: 'resolved', color: visibleSeries.resolved ? '#0f4c75' : '#ccc', inactive: !visibleSeries.resolved },
                                    { value: 'Ongoing Improvisation', type: 'rect', id: 'ongoing', color: visibleSeries.ongoing ? '#06b6d4' : '#ccc', inactive: !visibleSeries.ongoing },
                                ]}
                                formatter={(value, entry: any) => (
                                    <span style={{ color: entry.inactive ? '#ccc' : 'inherit' }}>{value}</span>
                                )}
                            />

                            <Area
                                name="Ocean Hazards Detected"
                                type="monotone"
                                dataKey="detected"
                                stroke="#3b82f6"
                                fillOpacity={1}
                                fill="url(#colorDetected)"
                                strokeWidth={3}
                                hide={!visibleSeries.detected}
                            />
                            <Area
                                name="Ocean Hazards Resolved"
                                type="monotone"
                                dataKey="resolved"
                                stroke="#0f4c75"
                                fillOpacity={1}
                                fill="url(#colorResolved)"
                                strokeWidth={3}
                                hide={!visibleSeries.resolved}
                            />
                            <Area
                                name="Ongoing Improvisation"
                                type="monotone"
                                dataKey="ongoing"
                                stroke="#06b6d4"
                                fillOpacity={1}
                                fill="url(#colorOngoing)"
                                strokeWidth={3}
                                hide={!visibleSeries.ongoing}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Type Chart */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-lg"
            >
                <h2 className="text-center font-heading font-bold text-lg mb-6">Hazards by Type</h2>
                <div className="h-[400px] w-full flex justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={100}
                                outerRadius={140}
                                paddingAngle={2}
                                dataKey="value"
                                animationDuration={500}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.displayColor}
                                        strokeWidth={0}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none' }}
                                formatter={(_value: any, name: any) =>
                                    hiddenTypes.includes(name as string) ? null : [typeData.find(t => t.name === name)?.value, name]
                                }
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                {/* Custom Legend */}
                <div className="flex flex-wrap justify-center gap-3 pt-2 pb-1">
                    {typeData.map((item) => {
                        const isHidden = hiddenTypes.includes(item.name);
                        return (
                            <button
                                key={item.name}
                                onClick={() => toggleType(item.name)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all"
                                style={{
                                    borderColor: isHidden ? '#cbd5e1' : item.color,
                                    color: isHidden ? '#94a3b8' : item.color,
                                    background: isHidden ? 'transparent' : `${item.color}15`,
                                    opacity: isHidden ? 0.5 : 1
                                }}
                            >
                                <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ background: isHidden ? '#cbd5e1' : item.color }}
                                />
                                {item.name}
                            </button>
                        );
                    })}
                </div>
            </motion.div>
        </div>
    );
};

export default Analytics;
