import { useEffect, useState } from 'react';
import { Database } from 'lucide-react';
import logo from '../../pages/Logos/user.png';

const LoadingScreen = () => {
    const [dots, setDots] = useState('');

    useEffect(() => {
        const interval = setInterval(() => {
            setDots(prev => prev.length >= 3 ? '' : prev + '.');
        }, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-white p-2 rounded-2xl text-white shadow-xl shadow-primary/30 mb-6 animate-pulse overflow-hidden">
                    <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-foreground mb-2">
                    Ocean Hazards Analyzer
                </h2>
                <p className="text-foreground/60">
                    Loading{dots}
                </p>
            </div>
        </div>
    );
};

export default LoadingScreen;
