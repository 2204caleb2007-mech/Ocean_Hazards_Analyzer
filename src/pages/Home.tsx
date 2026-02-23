import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import LiquidEther from '../components/animations/LiquidEther';
import { Waves, TrendingUp, Bell, ArrowRight } from 'lucide-react';
import aboutImage from './Logos/SIMPLE.png';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    return (
        <div className="min-h-screen flex flex-col">
            {/* Hero Section with Liquid Ether Animation */}
            <section className="relative h-[600px] overflow-hidden bg-black">
                {/* Animated Background */}
                <div className="absolute inset-0 z-0">
                    <LiquidEther
                        colors={['#0B1A3A', '#2A6F97', '#64B5F6']} // Deep Navy, Glowing Teal, Electric Cyan
                        mouseForce={15}
                        cursorSize={80}
                        isViscous={false}
                        viscous={20}
                        iterationsViscous={16}
                        iterationsPoisson={16}
                        resolution={0.3}
                        isBounce={false}
                        autoDemo
                        autoSpeed={0.3}
                        autoIntensity={1.5}
                        takeoverDuration={0.2}
                        autoResumeDelay={2000}
                        autoRampDuration={0.4}
                    />
                </div>

                {/* Overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background z-10" />

                {/* Hero Content */}
                <div className="relative z-20 h-full flex items-center justify-center px-6">
                    <div className="max-w-4xl text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-4 drop-shadow-2xl">
                                {t('hero.title')}
                            </h1>
                            <p className="text-xl md:text-2xl text-white/90 font-bold mb-6 tracking-wider drop-shadow-lg">
                                {t('hero.subtitle')}
                            </p>
                            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto drop-shadow-md">
                                {t('hero.description')}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/reports')}
                                    className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-2xl shadow-primary/50 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
                                >
                                    {t('hero.cta2')}
                                    <ArrowRight size={20} />
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/monitor')}
                                    className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border-2 border-white/30 rounded-2xl font-bold shadow-2xl flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
                                >
                                    {t('hero.cta1')}
                                    <ArrowRight size={20} />
                                </motion.button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Key Features Section */}
            <section className="py-20 px-6 bg-background">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-heading font-bold mb-4 text-primary">
                            {t('features.title')}
                        </h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Feature 1: Real-time Detection */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            whileHover={{ y: -10 }}
                            className="bg-card p-8 rounded-3xl border border-border shadow-xl hover:shadow-2xl transition-all"
                        >
                            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                                <Waves size={32} className="text-primary" />
                            </div>
                            <h3 className="text-2xl font-heading font-bold mb-4 text-primary">
                                {t('features.realtime.title')}
                            </h3>
                            <p className="text-foreground/70 leading-relaxed">
                                {t('features.realtime.description')}
                            </p>
                        </motion.div>

                        {/* Feature 2: Trend Analysis */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            whileHover={{ y: -10 }}
                            className="bg-card p-8 rounded-3xl border border-border shadow-xl hover:shadow-2xl transition-all"
                        >
                            <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
                                <TrendingUp size={32} className="text-accent" />
                            </div>
                            <h3 className="text-2xl font-heading font-bold mb-4 text-primary">
                                {t('features.trends.title')}
                            </h3>
                            <p className="text-foreground/70 leading-relaxed">
                                {t('features.trends.description')}
                            </p>
                        </motion.div>

                        {/* Feature 3: Custom Alerts */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            whileHover={{ y: -10 }}
                            className="bg-card p-8 rounded-3xl border border-border shadow-xl hover:shadow-2xl transition-all"
                        >
                            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                                <Bell size={32} className="text-primary" />
                            </div>
                            <h3 className="text-2xl font-heading font-bold mb-4 text-primary">
                                {t('features.alerts.title')}
                            </h3>
                            <p className="text-foreground/70 leading-relaxed">
                                {t('features.alerts.description')}
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Alerts Section */}
            <AlertsSection />

            {/* About Us Section */}
            <section className="py-20 px-6 bg-stat-card relative">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Text Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6 text-primary">
                                {t('about.title')}
                            </h2>
                            <p className="text-foreground/80 text-lg leading-relaxed mb-6">
                                {t('about.description')}
                            </p>
                            <p className="text-foreground/70 leading-relaxed mb-4">
                                {t('about.mission')}
                            </p>
                            <p className="text-foreground/70 leading-relaxed">
                                {t('about.vision')}
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/monitor')}
                                className="mt-8 px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 hover:bg-primary/90 transition-all"
                            >
                                Learn More
                                <ArrowRight size={20} />
                            </motion.button>
                        </motion.div>

                        {/* Floating Image */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="relative"
                        >
                            <motion.div
                                animate={{ y: [0, -20, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="relative rounded-3xl overflow-hidden shadow-2xl"
                            >
                                <img
                                    src={aboutImage}
                                    alt="Ocean monitoring"
                                    className="w-full h-[400px] object-cover"
                                />
                            </motion.div>
                            {/* Decorative Elements */}
                            <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
                            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-accent/20 rounded-full blur-3xl" />
                        </motion.div>
                    </div>
                </div>
            </section>

        </div>
    );
};

export const defaultAlerts = [
    { id: 1, title: 'High Wave Alert', location: 'Chennai Coast', severity: 'high', time: '14/08/2025 09:15', category: 'High Surf', submittedAt: '14/08/2025 09:15', description: 'Waves exceeding 3m observed. Fishermen advised not to venture.' },
    { id: 2, title: 'Oil Spill Detected', location: 'Ennore Port', severity: 'critical', time: '03/10/2025 07:30', category: 'Oil Spills', submittedAt: '03/10/2025 07:30', description: 'Minor oil sheen visible near harbor entrance.' },
    { id: 3, title: 'Red Tide Warning', location: 'Marina Beach', severity: 'medium', time: '25/11/2025 13:20', category: 'Algal Blooms', submittedAt: '25/11/2025 13:20', description: 'Algal bloom detected. Avoid swimming.' },
    { id: 4, title: 'Cyclone Warning', location: 'Bay of Bengal', severity: 'high', time: '02/12/2025 05:00', category: 'Tsunamis', submittedAt: '02/12/2025 05:00', description: 'Depression forming 500km SE of Chennai.' },
    { id: 5, title: 'Rip Current', location: 'Kovalam Beach', severity: 'medium', time: '18/01/2026 08:45', category: 'Rip Currents', submittedAt: '18/01/2026 08:45', description: 'Strong currents reported near rocky areas.' },
    { id: 6, title: 'Water Quality Drop', location: 'Adyar Estuary', severity: 'low', time: '06/02/2026 11:30', category: 'Ocean Pollution', submittedAt: '06/02/2026 11:30', description: 'Dissolved oxygen levels below normal.' },
];

// Internal Alerts Component
const AlertsSection: React.FC = () => {
    const [startIndex, setStartIndex] = React.useState(0);
    const [alerts, setAlerts] = React.useState(() => {
        const saved = localStorage.getItem('ocean_hazard_alerts');
        return saved ? JSON.parse(saved) : defaultAlerts;
    });

    React.useEffect(() => {
        const fetchAlerts = () => {
            const saved = localStorage.getItem('ocean_hazard_alerts');
            setAlerts(saved ? JSON.parse(saved) : defaultAlerts);
        };
        const interval = setInterval(() => {
            fetchAlerts();
            setStartIndex((prev) => (prev + 3) % (alerts.length || 1));
        }, 10000); // Change every 10 seconds
        return () => clearInterval(interval);
    }, [alerts.length]);

    // Handle circular slicing
    const visibleAlerts = [];
    if (alerts.length > 0) {
        for (let i = 0; i < Math.min(3, alerts.length); i++) {
            visibleAlerts.push(alerts[(startIndex + i) % alerts.length]);
        }
    }

    return (
        <section className="pb-20 pt-10 px-6 bg-background">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-heading font-bold mb-4 text-primary">
                        Live Ocean Alerts
                    </h2>
                    <p className="text-foreground/60 max-w-2xl mx-auto">
                        Real-time updates on ocean hazards and safety warnings.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {visibleAlerts.map((alert) => (
                            <motion.div
                                key={`${alert.id}-${startIndex}`} // Force re-render for animation
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.5 }}
                                className="bg-card p-6 rounded-2xl border border-border shadow-lg relative overflow-hidden group hover:shadow-xl transition-all"
                            >
                                <div className={`absolute top-0 left-0 w-1 h-full ${alert.severity === 'critical' ? 'bg-red-600' :
                                    alert.severity === 'high' ? 'bg-orange-500' :
                                        alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                                    }`} />

                                <div className="flex justify-between items-start mb-4 pl-3">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${alert.severity === 'critical' ? 'bg-red-500/10 text-red-600' :
                                        alert.severity === 'high' ? 'bg-orange-500/10 text-orange-500' :
                                            alert.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-blue-500/10 text-blue-500'
                                        }`}>
                                        {alert.severity}
                                    </span>
                                    <span className="text-xs text-foreground/40 font-medium">{alert.time}</span>
                                </div>

                                <h3 className="text-xl font-bold font-heading mb-2 pl-3 text-foreground group-hover:text-primary transition-colors">
                                    {alert.title}
                                </h3>
                                <p className="text-sm text-foreground/60 mb-4 pl-3 min-h-[40px]">
                                    {alert.description}
                                </p>

                                <div className="pl-3 flex items-center gap-2 text-xs text-foreground/50 font-bold uppercase tracking-wide">
                                    <div className="w-2 h-2 rounded-full bg-foreground/30" />
                                    {alert.location}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
};

export default Home;
