import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'bot';
}

const generateBotResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes('feature') || lowerInput.includes('functionality') || lowerInput.includes('what can this app do') || lowerInput.includes('app')) {
        return "This app offers several key features:\n- Monitor: Real-time interactive ocean map with ESRI and precise weather telemetry (Haversine distance tool included).\n- Dashboard: A live coordination chat and active incident tracker. Admins can manage incidents here.\n- Reports: Users can submit and track local hazard complaints.\n- Education: Detailed modules about various ocean hazards, complete with quizzes and downloadable PDFs.\n- Analytics: Visual summaries of ocean hazards by type and location over time.";
    }
    if (lowerInput.includes('rip current') || lowerInput.includes('rip')) {
        return "Rip currents are powerful, channeled currents of water flowing away from shore. If caught in one, stay calm and swim parallel to the shore until you are out of its pull, then head back at an angle. Never fight it directly.";
    }
    if (lowerInput.includes('tsunami')) {
        return "A tsunami is a series of large ocean waves usually caused by underwater earthquakes or landslides. If you feel a strong earthquake near the coast or see the ocean receding unusually fast, seek higher ground immediately. Follow local evacuation routes.";
    }
    if (lowerInput.includes('alga') || lowerInput.includes('red tide') || lowerInput.includes('bloom')) {
        return "Harmful Algal Blooms (HABs) occur when algae grow out of control. They can produce toxic effects, turn water red/brown, and be fatal to marine life or cause human illness. Avoid swimming and consuming local shellfish if a bloom is active in your area.";
    }
    if (lowerInput.includes('heatwave') || lowerInput.includes('heat wave') || lowerInput.includes('marine temperature')) {
        return "Marine heatwaves are periods of unusually high ocean temperatures. They severely impact marine ecosystems, causing coral bleaching and disrupting fisheries. Our Monitor page provides real-time sea surface temperatures.";
    }
    if (lowerInput.includes('pollution') || lowerInput.includes('plastic') || lowerInput.includes('spill')) {
        return "Marine pollution consists of chemicals, plastics, and industrial waste entering the ocean. If you spot an oil spill or severe debris, please log a complaint via our Reports page so authorities can take action.";
    }
    if (lowerInput.includes('oil spill') || lowerInput.includes('oil slick')) {
        return "During an oil spill, avoid contact with the water. Alert local coast guard and environmental agencies immediately. Do not attempt to clean up the spill yourself as the chemicals can be toxic. Log the incident in our Reports section so it gets escalated.";
    }
    if (lowerInput.includes('report') || lowerInput.includes('complaint') || lowerInput.includes('submit')) {
        return "You can report a hazard by going to the Reports page. Click 'Submit Report', fill in the title, location, severity, and description – then upload any evidence photo. Your report will be emailed to our team and shown in the Recent Complaints section.";
    }
    if (lowerInput.includes('coral') || lowerInput.includes('bleaching') || lowerInput.includes('reef')) {
        return "Coral bleaching occurs when water temperatures rise and corals expel their algae, turning white. If temperatures don't normalize, the coral dies. Bleaching events are tracked closely as they indicate broader ocean health deterioration.";
    }
    if (lowerInput.includes('storm surge') || lowerInput.includes('storm wave') || lowerInput.includes('cyclone')) {
        return "Storm surges are abnormal coastal flooding caused by cyclones or strong storms pushing seawater inland. Stay away from coastal areas when a cyclone warning is issued. Our Dashboard provides real-time alerts and incident tracking.";
    }
    if (lowerInput.includes('jellyfish') || lowerInput.includes('sting')) {
        return "Jellyfish populations increase during warm water periods. If stung, avoid rubbing the area – rinse with seawater, remove tentacles using a card, and apply vinegar if available. Seek medical attention for severe reactions.";
    }
    if (lowerInput.includes('sea level') || lowerInput.includes('rising sea') || lowerInput.includes('climate')) {
        return "Sea level rise is caused by melting ice caps and the thermal expansion of warming ocean water. It threatens low-lying coastal communities, increases flooding risks, and contributes to the displacement of millions. SDG 14 aims to protect these communities.";
    }
    if (lowerInput.includes('sdg') || lowerInput.includes('sdg 14') || lowerInput.includes('life below water') || lowerInput.includes('sustainable')) {
        return "SDG 14 – Life Below Water – is one of the UN's 17 Sustainable Development Goals. It aims to conserve and sustainably use the oceans, seas, and marine resources. This app directly contributes to SDG 14 by monitoring ocean hazards and promoting coastal safety.";
    }
    if (lowerInput.includes('lakshadweep') || lowerInput.includes('island')) {
        return "Lakshadweep Islands and Andaman & Nicobar Islands are now tracked on our Monitor page! Click on their map markers to see real-time weather telemetry, wave heights, UV index, and local hazard alerts specific to island conditions.";
    }
    if (lowerInput.includes('ocean') || lowerInput.includes('hazard') || lowerInput.includes('safety')) {
        return "Ocean hazards pose serious risks to coastal communities. Always monitor local alerts, follow safety flags at the beach, and avoid entering the water during severe weather conditions.";
    }

    return "I am a versatile Ocean Hazards Assistant! I can help you understand specific hazards, explain app features, or guide you through coastal safety. Please ask me about anything related to the ocean, marine life, or navigating this platform.";
};

const allSampleQuestions = [
    "What features exist in this app?",
    "How to survive a rip current?",
    "What causes a tsunami?",
    "Explain marine heatwaves.",
    "What to do during an oil spill?",
    "How to report a hazard?",
    "What is coral bleaching?",
    "What is a storm surge?",
    "How do jellyfish stings happen?",
    "What is sea level rise?",
    "What is SDG 14?",
    "Info on Lakshadweep Islands?",
    "What is a harmful algal bloom?",
    "How does marine pollution occur?"
];

const ChatBot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Hello! I am your Ocean Hazards Assistant. Ask me anything about ocean safety or how to use this app.", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Pick 4 random prompts once on mount
    const randomPrompts = React.useMemo(() => {
        const shuffled = [...allSampleQuestions].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, 4);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now(),
            text: input,
            sender: 'user'
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');

        // Simulate network delay
        setTimeout(() => {
            const botResponse: Message = {
                id: Date.now() + 1,
                text: generateBotResponse(userMessage.text),
                sender: 'bot'
            };
            setMessages(prev => [...prev, botResponse]);
        }, 1000);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute bottom-16 right-0 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col mb-4"
                        style={{ height: '500px', maxHeight: '80vh' }}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#1da1f2] to-[#0f4c75] p-4 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bot size={24} />
                                <span className="font-bold font-heading">Ocean Assistant</span>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-white/80 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50 custom-scrollbar">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex max-w-[80%] gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'user' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'}`}>
                                            {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
                                        </div>
                                        <div
                                            className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.sender === 'user'
                                                ? 'bg-accent text-white rounded-tr-none'
                                                : 'bg-card border border-border text-foreground rounded-tl-none'
                                                }`}
                                        >
                                            {msg.text}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Sample Questions */}
                        {messages.length <= 1 && (
                            <div className="p-3 bg-card border-t border-border flex flex-wrap gap-2 justify-center shrink-0">
                                {randomPrompts.map((question: string, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setInput(question)}
                                        className="px-3 py-1.5 bg-stat-card border border-border text-foreground/80 hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all rounded-full text-[10px] font-bold"
                                    >
                                        {question}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Input Area */}
                        <div className="p-4 bg-card pt-2">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type your message..."
                                    className="w-full bg-stat-card border border-border rounded-full py-3 pl-4 pr-12 outline-none focus:border-primary transition-all text-sm"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim()}
                                    className="absolute right-2 p-2 bg-primary text-white rounded-full hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send size={16} className="-ml-0.5" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 bg-gradient-to-r from-[#1da1f2] to-[#0f4c75] text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(29,161,242,0.5)] hover:shadow-[0_0_30px_rgba(29,161,242,0.8)] transition-all border-2 border-white/20"
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
            </motion.button>
        </div>
    );
};

export default ChatBot;
