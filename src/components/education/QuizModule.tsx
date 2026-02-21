import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, RefreshCw, Trophy, ChevronRight } from 'lucide-react';

interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
}

const questions: Question[] = [
    {
        id: 1,
        question: "What is the primary goal of SDG 14?",
        options: [
            "Life on Land",
            "Life Below Water",
            "Clean Water and Sanitation",
            "Climate Action"
        ],
        correctAnswer: 1,
        explanation: "SDG 14 is titled 'Life Below Water' and aims to conserve and sustainably use the oceans, seas, and marine resources."
    },
    {
        id: 2,
        question: "Which of the following is a major cause of ocean acidification?",
        options: [
            "Plastic pollution",
            "Overfishing",
            "Carbon dioxide absorption",
            "Oil spills"
        ],
        correctAnswer: 2,
        explanation: "The ocean absorbs about 30% of carbon dioxide produced by humans, leading to a chemical reaction that increases acidity."
    },
    {
        id: 3,
        question: "What percentage of the Earth's surface is covered by oceans?",
        options: [
            "50%",
            "60%",
            "71%",
            "85%"
        ],
        correctAnswer: 2,
        explanation: "The ocean covers approximately 71% of the Earth's surface and contains 97% of the Earth's water."
    },
    {
        id: 4,
        question: "Blue carbon ecosystems include which of the following?",
        options: [
            "Coral reefs",
            "Mangroves and seagrasses",
            "Deep sea vents",
            "Sandy beaches"
        ],
        correctAnswer: 1,
        explanation: "Mangroves, salt marshes, and seagrasses are known as 'blue carbon' ecosystems for their ability to sequester large amounts of carbon."
    },
    {
        id: 5,
        question: "What is the 'Great Pacific Garbage Patch'?",
        options: [
            "A landfill in California",
            "A marine protected area",
            "A large accumulation of ocean plastic",
            "A recycling initiative"
        ],
        correctAnswer: 2,
        explanation: "It is a massive zone in the North Pacific Ocean where ocean currents concentrate marine debris, mostly plastics."
    },
    {
        id: 6,
        question: "What should you do if caught in a rip current?",
        options: [
            "Swim directly toward shore as hard as you can",
            "Swim parallel to shore until you're out of the current",
            "Float on your back and wait for rescue",
            "Dive underwater to escape the current"
        ],
        correctAnswer: 1,
        explanation: "Swimming parallel to the shore is the most effective way to escape a rip current's pull without exhausting yourself."
    },
    {
        id: 7,
        question: "Which of these is NOT a typical sign of a harmful algal bloom?",
        options: [
            "Discolored water",
            "Foam or scum on the water surface",
            "Dead fish washing ashore",
            "Clear, calm water with no waves"
        ],
        correctAnswer: 3,
        explanation: "Harmful algal blooms usually result in visible changes like discoloration or surface scum, not clear water."
    },
    {
        id: 8,
        question: "If you feel an earthquake at the coast, what should you do?",
        options: [
            "Wait to see if a tsunami warning is issued",
            "Immediately move to higher ground",
            "Go to the beach to watch for waves",
            "Get in your car and drive inland"
        ],
        correctAnswer: 1,
        explanation: "A strong earthquake near the coast is a natural warning sign of a tsunami; you should move to higher ground immediately."
    },
    {
        id: 9,
        question: "What does a red beach flag typically indicate?",
        options: [
            "Safe swimming conditions",
            "High surf and dangerous currents",
            "Jellyfish in the water",
            "The beach is closed"
        ],
        correctAnswer: 1,
        explanation: "A red flag is a high-hazard warning indicating strong currents and dangerous surf conditions."
    },
    {
        id: 10,
        question: "Which of these materials takes the longest to decompose in the ocean?",
        options: [
            "Paper",
            "Aluminum can",
            "Plastic bottle",
            "Glass bottle"
        ],
        correctAnswer: 2,
        explanation: "Plastic bottles can take up to 450 years or more to break down into microplastics in the ocean."
    },
    {
        id: 11,
        question: "What is the primary cause of marine heatwaves?",
        options: [
            "Increased rainfall",
            "Climate change and global warming",
            "Underwater volcanic activity",
            "Changes in the Earth's rotation"
        ],
        correctAnswer: 1,
        explanation: "Human-induced climate change is the main driver behind the increasing frequency and intensity of marine heatwaves."
    },
    {
        id: 12,
        question: "Which of these is a natural warning sign of a potential tsunami?",
        options: [
            "Sudden withdrawal of water from the shoreline",
            "A flock of birds flying inland",
            "An unusually hot day",
            "High tide"
        ],
        correctAnswer: 0,
        explanation: "A rapidly receding shoreline often precedes the arrival of a tsunami wave."
    },
    {
        id: 13,
        question: "What should you do if you see someone caught in a rip current?",
        options: [
            "Jump in immediately to rescue them",
            "Throw them a flotation device and call for help",
            "Swim out with a rope tied to shore",
            "Wave your arms to get their attention"
        ],
        correctAnswer: 1,
        explanation: "Never enter the water without a flotation device; throw them something that floats and alert a lifeguard immediately."
    },
    {
        id: 14,
        question: "Which of these marine animals is most affected by plastic pollution?",
        options: [
            "Sea turtles",
            "Sharks",
            "Dolphins",
            "All of the above"
        ],
        correctAnswer: 3,
        explanation: "Almost all marine life categories, from tiny plankton to large whales, are impacted by plastic ingestion or entanglement."
    },
    {
        id: 15,
        question: "How often should you reapply sunscreen at the beach?",
        options: [
            "Once in the morning",
            "Every 2 hours and after swimming",
            "Only if you feel sunburned",
            "Once at midday"
        ],
        correctAnswer: 1,
        explanation: "Sunscreen wears off due to sweat, water, and time; reapplication every 2 hours is essential for protection."
    },
    {
        id: 16,
        question: "What is the main danger of swimming during a harmful algal bloom?",
        options: [
            "Increased risk of shark attacks",
            "Respiratory irritation and skin rashes",
            "Stronger currents than usual",
            "Colder water temperatures"
        ],
        correctAnswer: 1,
        explanation: "HABs produce toxins that can cause skin irritation and respiratory problems when inhaled in sea spray."
    },
    {
        id: 17,
        question: "Which of these is the safest place during a tsunami?",
        options: [
            "A beachfront hotel room",
            "High ground or an upper floor of a sturdy building",
            "Inside a car parked on the beach",
            "A coastal evacuation shelter at sea level"
        ],
        correctAnswer: 1,
        explanation: "Vertical evacuation to high ground or reinforced tall buildings is the best defense against tsunami waves."
    },
    {
        id: 18,
        question: "What is the best way to avoid stingray injuries?",
        options: [
            "Wear bright-colored swimwear",
            "Swim only during high tide",
            "Shuffle your feet when wading",
            "Avoid swimming altogether"
        ],
        correctAnswer: 2,
        explanation: "Doing the 'stingray shuffle' alerts rays to your presence so they can swim away before you step on them."
    },
    {
        id: 19,
        question: "How can you help reduce marine pollution?",
        options: [
            "Use reusable bags and containers",
            "Participate in beach cleanups",
            "Properly dispose of fishing line and gear",
            "All of the above"
        ],
        correctAnswer: 3,
        explanation: "Combining waste reduction, active cleanup, and proper gear disposal is the most effective individual approach."
    },
    {
        id: 20,
        question: "What does a purple beach flag indicate?",
        options: [
            "Dangerous marine life present",
            "Water is closed to the public",
            "Strong currents and high surf",
            "Swimming area for children only"
        ],
        correctAnswer: 0,
        explanation: "Purple flags warn beachgoers of dangerous marine life such as jellyfish or stingrays in the area."
    },
    {
        id: 21,
        question: "What are microplastics?",
        options: [
            "Large plastic containers",
            "Small plastic pieces less than 5mm long",
            "A type of marine plant",
            "Biodegradable fishing nets"
        ],
        correctAnswer: 1,
        explanation: "Microplastics are tiny plastic particles that result from the breakdown of larger products or are manufactured for use in cosmetics."
    },
    {
        id: 22,
        question: "Which habitat acts as a natural buffer against storm surges and tsunamis?",
        options: [
            "Sandy beaches",
            "Mangrove forests",
            "Open ocean",
            "Deep sea trenches"
        ],
        correctAnswer: 1,
        explanation: "Mangroves have dense root systems that trap sediment and absorb wave energy, protecting coastal communities."
    },
    {
        id: 23,
        question: "What is 'Ghost Fishing'?",
        options: [
            "Fishing for rare deep-sea species",
            "Abandoned nets that continue to trap marine life",
            "A myth about haunted ships",
            "Fishing during the night"
        ],
        correctAnswer: 1,
        explanation: "Ghost fishing occurs when lost or discarded fishing gear continues to trap and kill marine animals indefinitely."
    },
    {
        id: 24,
        question: "Which gas is primarily responsible for the warming of the oceans?",
        options: [
            "Oxygen",
            "Nitrogen",
            "Carbon Dioxide",
            "Helium"
        ],
        correctAnswer: 2,
        explanation: "Carbon dioxide traps heat in the atmosphere, about 90% of which is absorbed by the world's oceans."
    },
    {
        id: 25,
        question: "What is a 'Marine Dead Zone'?",
        options: [
            "A place where no ships can sail",
            "An area with low oxygen where life cannot survive",
            "A graveyard for whales",
            "A part of the ocean with no water"
        ],
        correctAnswer: 1,
        explanation: "Dead zones are hypoxic (low-oxygen) areas often caused by nutrient pollution from agricultural runoff."
    },
    {
        id: 26,
        question: "Which of these is the main source of synthetic microfibers in the ocean?",
        options: [
            "Car tires",
            "Washing synthetic clothing",
            "Plastic bags",
            "Fishing boats"
        ],
        correctAnswer: 1,
        explanation: "Washing machines release millions of tiny synthetic fibers from clothes like polyester and nylon into our waterways."
    },
    {
        id: 27,
        question: "How does noise pollution affect whales and dolphins?",
        options: [
            "It makes them swim faster",
            "It has no effect on them",
            "It interferes with communication and navigation",
            "It helps them find food"
        ],
        correctAnswer: 2,
        explanation: "Marine mammals rely on sound for echolocation and communication; ship noise and sonar can disorient and harm them."
    },
    {
        id: 28,
        question: "What is 'Overfishing'?",
        options: [
            "Catching too many squid",
            "Catching fish faster than they can reproduce",
            "Fishing only during breeding season",
            "Using small boats for fishing"
        ],
        correctAnswer: 1,
        explanation: "Overfishing depletes fish stocks to levels where they cannot replenish themselves, threatening food security and ecosystems."
    },
    {
        id: 29,
        question: "What is the 'Abyssal Zone' of the ocean?",
        options: [
            "The very top layer",
            "The area where coral reefs grow",
            "The deep, dark layer near the ocean floor",
            "The beach shoreline"
        ],
        correctAnswer: 2,
        explanation: "The Abyssal zone is the layer of the ocean between 4,000 and 6,000 meters deep, characterized by perpetual darkness and cold."
    },
    {
        id: 30,
        question: "What is 'Coral Bleaching'?",
        options: [
            "Painting coral reefs white",
            "Corals losing their symbiotic algae due to heat stress",
            "A natural way for coral to grow",
            "The death of fish living in reefs"
        ],
        correctAnswer: 1,
        explanation: "When water is too warm, corals expel the colorful algae living in their tissues, turning white and becoming vulnerable."
    }
];

interface QuizModuleProps {
    questions?: Question[];
    onComplete?: (score: number, total: number) => void;
    onClose?: () => void;
}

const QuizModule: React.FC<QuizModuleProps> = ({ questions: providedQuestions, onComplete, onClose }) => {
    const quizQuestions = providedQuestions || questions.slice(0, 10);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const currentQuestion = quizQuestions[currentQuestionIndex];

    const handleOptionSelect = (index: number) => {
        if (isAnswered) return;
        setSelectedOption(index);
        setIsAnswered(true);

        if (index === currentQuestion.correctAnswer) {
            setScore(prev => prev + 1);
        }
    };

    const handleNext = () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResults(true);
            if (onComplete) onComplete(score + (selectedOption === currentQuestion.correctAnswer ? 0 : 0), quizQuestions.length);
        }
    };

    const resetQuiz = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setShowResults(false);
        setSelectedOption(null);
        setIsAnswered(false);
    };

    if (showResults) {
        return (
            <div className="bg-card p-8 rounded-3xl border border-border shadow-xl text-center max-w-lg mx-auto">
                <div className="w-20 h-20 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto mb-6 text-yellow-500">
                    <Trophy size={40} />
                </div>
                <h2 className="text-3xl font-heading font-bold mb-2">Quiz Completed!</h2>
                <p className="text-foreground/60 mb-8">You scored <span className="text-primary font-bold text-xl">{score}</span> out of <span className="font-bold text-xl">{quizQuestions.length}</span></p>

                <div className="space-y-3">
                    <button
                        onClick={resetQuiz}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-bold hover:scale-[1.02] transition-transform"
                    >
                        <RefreshCw size={18} /> Retry Quiz
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="w-full py-3 bg-card border border-border rounded-xl font-bold hover:bg-stat-card transition-colors"
                        >
                            Return to Education Hub
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-card p-6 md:p-10 rounded-3xl border border-border shadow-xl max-w-2xl mx-auto">
            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-xs font-bold text-foreground/40 mb-2 uppercase tracking-widest">
                    <span>Question {currentQuestionIndex + 1} / {quizQuestions.length}</span>
                    <span>Score: {score}</span>
                </div>
                <div className="h-2 bg-stat-card rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
                        className="h-full bg-primary"
                    />
                </div>
            </div>

            {/* Question */}
            <h3 className="text-xl md:text-2xl font-heading font-bold mb-6 leading-tight">
                {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="space-y-3 mb-8">
                {currentQuestion.options.map((option, index) => {
                    let optionClass = "border-border hover:border-primary/50 hover:bg-primary/5";
                    let icon = null;

                    if (isAnswered) {
                        if (index === currentQuestion.correctAnswer) {
                            optionClass = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                            icon = <CheckCircle2 size={18} className="text-green-500" />;
                        } else if (index === selectedOption) {
                            optionClass = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";
                            icon = <XCircle size={18} className="text-red-500" />;
                        } else {
                            optionClass = "border-border opacity-50";
                        }
                    } else if (selectedOption === index) {
                        optionClass = "border-primary bg-primary/10 ring-1 ring-primary";
                    }

                    return (
                        <motion.button
                            key={index}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleOptionSelect(index)}
                            disabled={isAnswered}
                            className={`w-full text-left p-4 rounded-xl border-2 font-medium transition-all flex items-center justify-between ${optionClass}`}
                        >
                            <span>{option}</span>
                            {icon}
                        </motion.button>
                    );
                })}
            </div>

            {/* Explanation & Next Button */}
            <AnimatePresence mode="wait">
                {isAnswered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                    >
                        <div className="p-4 bg-stat-card rounded-xl text-sm leading-relaxed border border-border">
                            <span className="font-bold block mb-1">Explanation:</span>
                            {currentQuestion.explanation}
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={handleNext}
                                className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                            >
                                {currentQuestionIndex === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default QuizModule;
