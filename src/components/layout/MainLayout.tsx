import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ChatBot from '../common/ChatBot';
import { motion, AnimatePresence } from 'framer-motion';

const MainLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    return (
        <div className="min-h-screen bg-background transition-colors duration-300 flex flex-col overflow-x-hidden">
            <Navbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <div
                className={`transition-all duration-300 min-h-screen flex flex-col font-body pt-[72px] ${isSidebarOpen ? 'lg:pl-[260px]' : 'lg:pl-[80px]'
                    }`}
            >
                <main className="flex-1 p-0">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={window.location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
            <ChatBot />
        </div>
    );
};

export default MainLayout;
