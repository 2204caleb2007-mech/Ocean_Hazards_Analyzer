import React, { useState, useEffect } from 'react';
import { FileText, Download, HelpCircle, X, ChevronRight, ArrowRight, Timer } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import QuizModule from '../components/education/QuizModule';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { recordUserAction } from '../utils/userActions';

// Import PDF resources
import ripCurrentsPdf from './pdfs/rip-currents-safety.pdf';
import tsunamiPdf from './pdfs/Tsunami-Preparedness.pdf';
import beachSafetyPdf from './pdfs/Beach-Safety-Checklist.pdf';
import coastalHazardsPdf from './pdfs/coastalhaz_ms.pdf';

interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
}

interface EducationModule {
    id: string; // Keep as string to match educationModulesData keys
    title: string;
    description: string;
    duration: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    image?: string;
    youtubeId?: string;
    quizQuestions: Question[];
}

export const educationModulesData: Record<string, { title: string; content: string; youtubeId: string; questions: Question[] }> = {
    "rip-currents": {
        title: "Rip Currents: Identification and Safety",
        youtubeId: "RJ4hcaJ91TY",
        questions: [
            { id: 1, question: "What is a rip current?", options: ["A large ocean wave", "A powerful, channeled current of water flowing away from shore", "A warm water current", "A whirlpool"], correctAnswer: 1, explanation: "Rip currents are powerful, narrow channels of fast-moving water that move from the shore to the sea." },
            { id: 2, question: "Where do rip currents typically form?", options: ["Deep ocean only", "At any beach with breaking waves", "In calm lakes", "Only in tropical regions"], correctAnswer: 1, explanation: "Rip currents can occur at any beach with breaking waves, including the Great Lakes." },
            { id: 3, question: "What is a sign of a rip current?", options: ["Calm, clear water", "A channel of churning, choppy water", "Bright blue water", "Many sea shells"], correctAnswer: 1, explanation: "Churning, choppy water is a common visual indicator of a rip current." },
            { id: 4, question: "How should you swim to escape a rip current?", options: ["Toward the shore", "Parallel to the shore", "Deeper into the ocean", "Straight against the current"], correctAnswer: 1, explanation: "Swimming parallel to the shore allows you to escape the narrow pull of the current." },
            { id: 5, question: "What should you do if you can't escape a rip current?", options: ["Panic and scream", "Float or tread water", "Diving underwater", "Swimming harder against it"], correctAnswer: 1, explanation: "If you can't escape, stay calm and float to save energy until the current weakens." },
            { id: 6, question: "Which flag color indicates a high hazard for rip currents?", options: ["Green", "Yellow", "Red", "Purple"], correctAnswer: 2, explanation: "Red flags indicate high hazards, including strong currents like rip currents." },
            { id: 7, question: "Can a rip current pull you underwater?", options: ["Yes, always", "No, they pull you away from shore, not under", "Only if you are small", "Only during high tide"], correctAnswer: 1, explanation: "Rip currents pull you away from the shore, but they do not pull you under the water." },
            { id: 8, question: "Where should you always swim to stay safe?", options: ["In deep water", "Near a lifeguard", "Alone", "At night"], correctAnswer: 1, explanation: "Swimming near a lifeguard significantly increases your safety at the beach." },
            { id: 9, question: "What should you do if you see someone caught in a rip current?", options: ["Jump in to save them", "Tell them to swim faster", "Call for help/alert a lifeguard", "Nothing"], correctAnswer: 2, explanation: "Don't become a victim yourself; alert professionals and throw a flotation device if possible." },
            { id: 10, question: "Rip currents are most common during which tides?", options: ["High tide", "Low tide", "They can happen at any tide", "Neap tide"], correctAnswer: 2, explanation: "While more common at low tide, rip currents can actually occur at any time." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">What Are Rip Currents?</h4>
                    <p class="mb-4">Rip currents are powerful, channeled currents of water flowing away from shore. They typically extend from the shoreline, through the surf zone, and past the line of breaking waves. In the United States, rip currents are responsible for over 100 drownings annually and account for more than 80% of rescues performed by surf lifeguards.</p>
                    <p>Unlike common myths, rip currents do not pull people underwater. They pull people away from the shore. They can be narrow (a few yards) or wide (hundreds of yards) and can move faster than an Olympic swimmer.</p>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">How to Identify Rip Currents</h4>
                    <p class="mb-4">Before entering the water, take a few minutes to observe the surf. Look for these visual cues:</p>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Channel of churning water:</strong> A fast-moving stream of water that looks choppy or bubbly.</li>
                        <li><strong>Different water color:</strong> An area that looks darker because it is deeper, or murkier because it is carrying sand seaward.</li>
                        <li><strong>Line of foam or debris:</strong> Seaweed or foam moving steadily away from the beach.</li>
                        <li><strong>Break in the wave pattern:</strong> Areas where waves are not breaking, as the returning water is suppressing the incoming waves.</li>
                    </ul>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">If Caught in a Rip Current</h4>
                    <div class="bg-primary/5 border-l-4 border-primary p-6 rounded-r-2xl mb-6">
                        <ol class="list-decimal pl-6 space-y-4">
                            <li><strong>Stay Calm:</strong> Relax and float. Do not try to swim against the current. Fighting the current will only lead to exhaustion.</li>
                            <li><strong>Swim Parallel:</strong> Escape the current by swimming sideways, parallel to the shoreline, until you are out of the pull.</li>
                            <li><strong>Face the Shore:</strong> Once you are out of the current, swim at an angle away from the current and toward the shore.</li>
                            <li><strong>Signal for Help:</strong> If you cannot escape, wave your arms and shout for assistance while floating or treading water.</li>
                        </ol>
                    </div>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">How to Help Others</h4>
                    <p class="mb-4">If you see someone in trouble, follow these steps to avoid becoming a victim yourself:</p>
                    <ul class="list-disc pl-6 space-y-2">
                        <li>Notify a lifeguard immediately.</li>
                        <li>If no lifeguard is present, call 911 (or local emergency services).</li>
                        <li>Yell instructions to the person on how to escape.</li>
                        <li>Throw the victim something that floats (like a life jacket, cooler, or ball).</li>
                        <li><strong>DO NOT</strong> enter the water unless you are a trained rescuer with a flotation device.</li>
                    </ul>
                </div>
            </div>
    `
    },
    "algal-blooms": {
        title: "Harmful Algal Blooms: Understanding and Safety",
        youtubeId: "mLbDbmmV6Qc",
        questions: [
            { id: 1, question: "What causes Harmful Algal Blooms (HABs)?", options: ["Overfishing", "Excessive growth of algae", "Underwater noise", "Moon phases"], correctAnswer: 1, explanation: "HABs occur when algae grow out of control while producing toxic or harmful effects." },
            { id: 2, question: "What is a common name for certain HABs?", options: ["Blue Tides", "Red Tides", "Green Waves", "Black Ocean"], correctAnswer: 1, explanation: "Certain HABs are often called 'red tides' because they can turn the water red or brown." },
            { id: 3, question: "Which of these is a sign of an Algal Bloom?", options: ["Clear water", "Discolored water (green, red, or brown)", "Extra salty water", "Cold water"], correctAnswer: 1, explanation: "Discoloration is a primary physical sign of an algal bloom." },
            { id: 4, question: "Is it safe to swim in water with a visible algal bloom?", options: ["Yes, always", "No, it can cause skin rashes and illness", "Only at night", "Only if you have a wetsuit"], correctAnswer: 1, explanation: "Contact with HAB-affected water can cause skin irritation, respiratory issues, and other illnesses." },
            { id: 5, question: "What should you do if your pet swims in an algal bloom?", options: ["Let them dry off", "Wash them immediately with fresh water", "Give them extra food", "Nothing"], correctAnswer: 1, explanation: "Pets can get very sick if they lick algae off their fur; wash them immediately." },
            { id: 6, question: "Can HABs affect the air near the beach?", options: ["No, only the water", "Yes, toxins can become airborne in sea spray", "Only during storms", "Only in winter"], correctAnswer: 1, explanation: "Toxins from some blooms, like Florida's Red Tide, can be inhaled and cause respiratory irritation." },
            { id: 7, question: "What contributes to the growth of HABs?", options: ["Nutrient pollution (like fertilizer)", "Ice melting", "Ship traffic", "Falling leaves"], correctAnswer: 0, explanation: "Nutrient pollution from farms and lawns often triggers these rapid algal growths." },
            { id: 8, question: "How can HABs affect marine life?", options: ["They provide more food", "They can create 'dead zones' with low oxygen", "They make fish swim faster", "They have no effect"], correctAnswer: 1, explanation: "Decomposing algae use up oxygen, creating dead zones where fish cannot survive." },
            { id: 9, question: "What should you check before going to the beach?", options: ["The price of ice cream", "Local water quality advisories", "The news for sports", "The color of your towel"], correctAnswer: 1, explanation: "Always check for HAB warnings from local health or environmental departments." },
            { id: 10, question: "Is it safe to eat shellfish from HAB-affected areas?", options: ["Yes", "No, toxins can accumulate in shellfish", "Only if cooked well", "Only if frozen"], correctAnswer: 1, explanation: "Shellfish can concentrate toxins from HABs, making them dangerous to eat even if cooked." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">What Are Harmful Algal Blooms (HABs)?</h4>
                    <p class="mb-4">Harmful algal blooms occur when colonies of algae—simple plants that live in the sea and fresh water—grow out of control and produce toxic or harmful effects on people, fish, shellfish, marine mammals and birds. While many algal blooms are harmless, some produce toxins that can be fatal to marine life and cause serious illness in humans.</p>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Common Visual Signs</h4>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Discolored Water:</strong> Water may appear green, blue-green, red, or brown. These are often referred to as "Red Tides."</li>
                        <li><strong>Surface Scum:</strong> Floating mats of algae that look like spilled green paint or thick foam.</li>
                        <li><strong>Foul Odors:</strong> Many blooms produce a strong, unpleasant smell resembling rotting vegetation or sulfur.</li>
                        <li><strong>Dead Marine Life:</strong> Dead fish or birds washed up on the shore can indicate a toxic bloom in the area.</li>
                    </ul>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Health Risks and Safety</h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div class="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl">
                            <h5 class="font-bold text-red-500 mb-2">For Humans</h5>
                            <p class="text-sm">Symptoms include skin irritation, respiratory issues from breathing sea spray, and gastrointestinal distress if water is swallowed. Eating contaminated shellfish can lead to paralytic or amnesic shellfish poisoning.</p>
                        </div>
                        <div class="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-2xl">
                            <h5 class="font-bold text-yellow-500 mb-2">For Pets</h5>
                            <p class="text-sm">Dogs are highly susceptible. They can ingest toxins by drinking the water or licking their fur after swimming. This can lead to seizures, liver failure, or death within hours.</p>
                        </div>
                    </div>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Prevention and Action</h4>
                    <ul class="list-disc pl-6 space-y-2">
                        <li><strong>Check Advisories:</strong> Always check local health department websites for water quality alerts before visiting the beach.</li>
                        <li><strong>Avoid Contact:</strong> If the water looks or smells bad, stay out. Keep children and pets away from the shoreline.</li>
                        <li><strong>Rinse Off:</strong> If you come into contact with a bloom, wash immediately with fresh, soapy water.</li>
                        <li><strong>Report Blooms:</strong> Use the Report section in this app to notify others about potential blooms you see.</li>
                    </ul>
                </div>
            </div>
    `
    },
    "tsunami-awareness": {
        title: "Tsunami Awareness and Preparedness",
        youtubeId: "Wx9vPv-T51I",
        questions: [
            { id: 1, question: "What is a tsunami?", options: ["A single big wave", "A series of ocean waves caused by large displacements", "A storm surge", "A tidal wave"], correctAnswer: 1, explanation: "A tsunami is a series of waves, often called a wave train, caused by a sudden disturbance like an earthquake." },
            { id: 2, question: "What is the most common cause of tsunamis?", options: ["Wind", "Earthquakes under the seafloor", "Moon gravity", "Heavy rain"], correctAnswer: 1, explanation: "Most tsunamis are triggered by large earthquakes on the ocean floor." },
            { id: 3, question: "What is a natural warning sign of an approaching tsunami?", options: ["Heavy snowfall", "Sudden withdrawal of the ocean from the shore", "Strong winds", "Bright sunlight"], correctAnswer: 1, explanation: "A drawback of the sea, exposing the seafloor, is a classic warning sign." },
            { id: 4, question: "If you feel a strong earthquake at the coast, what should you do?", options: ["Go to the beach to see what happens", "Stay where you are", "Move inland to high ground immediately", "Call your friends"], correctAnswer: 2, explanation: "The earthquake itself is your warning; don't wait for an official alert." },
            { id: 5, question: "How high should you go to be safe from a tsunami?", options: ["5 feet", "At least 100 feet above sea level", "Just off the sand", "10 feet"], correctAnswer: 1, explanation: "Experts recommend at least 100 feet in altitude or 2 miles inland." },
            { id: 6, question: "Is the first tsunami wave usually the largest?", options: ["Yes", "No, later waves are often much larger", "Always", "There is only one wave"], correctAnswer: 1, explanation: "A tsunami is a series of waves; the first is not necessarily the biggest or most dangerous." },
            { id: 7, question: "Can you outrun a tsunami?", options: ["Yes, if you're fast", "No, they move faster than a person can run", "Only on a bike", "Only in a fast car"], correctAnswer: 1, explanation: "Tsunami waves can travel at hundreds of miles per hour across the ocean." },
            { id: 8, question: "What should you do after the first wave passes?", options: ["Go back to the beach", "Stay on high ground until an official 'all clear' is given", "Start cleaning up", "Go swimming"], correctAnswer: 1, explanation: "Danger can last for hours as multiple waves arrive." },
            { id: 9, question: "What is a 'Tsunami Warning'?", options: ["A tsunami might happen", "A tsunami is imminent or occurring", "The weather is bad", "Testing the sirens"], correctAnswer: 1, explanation: "A warning means you must take action and evacuate immediately." },
            { id: 10, question: "Where are tsunamis most frequent?", options: ["Atlantic Ocean", "Pacific Ocean (Ring of Fire)", "The Mediterranean", "The Arctic"], correctAnswer: 1, explanation: "Most tsunamis occur in the Pacific Ocean due to high tectonic activity." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">What is a Tsunami?</h4>
                    <p class="mb-4">A tsunami is a series of ocean waves caused by a large, abrupt disturbance of the ocean, typically by underwater earthquakes, landslides, or volcanic eruptions. In the deep ocean, tsunami waves may be only a few inches high but can travel as fast as a jet plane (500-600 mph). As they reach shallow water, they slow down and grow into massive walls of water.</p>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Natural Warning Signs</h4>
                    <p class="mb-4">Sometimes there isn't time for an official warning. Nature provides its own signals:</p>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Strong Earthquake:</strong> If you are near the coast and feel the ground shake so strongly that you can't stand, a tsunami may be imminent.</li>
                        <li><strong>Rapid Sea Level Change:</strong> The ocean may suddenly retreat, exposing the seafloor, reefs, and fish. This is a primary warning—do not go out to look!</li>
                        <li><strong>Roaring Sound:</strong> Survivors often describe the sound of an approaching tsunami as similar to a freight train or a jet engine.</li>
                    </ul>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Safety and Preparedness</h4>
                    <div class="bg-primary/5 p-6 rounded-2xl mb-6">
                        <h5 class="font-bold text-primary mb-3">Evacuation Principles:</h5>
                        <ul class="list-disc pl-6 space-y-2">
                            <li><strong>Go High:</strong> Aim for at least 100 feet above sea level.</li>
                            <li><strong>Go Inland:</strong> If you can't reach high ground, move at least 2 miles away from the coast.</li>
                            <li><strong>Stay There:</strong> A tsunami is a "wave train." The first wave is rarely the largest, and more waves may arrive for several hours.</li>
                            <li><strong>Follow Signs:</strong> Look for blue and white Tsunami Evacuation Route signs.</li>
                        </ul>
                    </div>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Tsunami Alerts</h4>
                    <ul class="space-y-4">
                        <li className="flex gap-3">
                            <span className="w-2 h-2 rounded-full bg-red-500 mt-2 shrink-0"></span>
                            <div><strong>Warning:</strong> Imminent danger. Move to high ground immediately.</div>
                        </li>
                        <li className="flex gap-3">
                            <span className="w-2 h-2 rounded-full bg-yellow-500 mt-2 shrink-0"></span>
                            <div><strong>Watch:</strong> A tsunami has been triggered but its impact is still being calculated. Prepare to evacuate.</div>
                        </li>
                        <li className="flex gap-3">
                            <span className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0"></span>
                            <div><strong>Advisory:</strong> Strong currents and waves are expected. Stay out of the water.</div>
                        </li>
                    </ul>
                </div>
            </div>
    `
    },
    "marine-pollution": {
        title: "Marine Pollution: Sources and Solutions",
        youtubeId: "HQTUWK7CM-Y",
        questions: [
            { id: 1, question: "What is the most common type of trash found in the ocean?", options: ["Glass", "Plastic", "Metal", "Paper"], correctAnswer: 1, explanation: "Plastic is the dominant form of marine debris worldwide." },
            { id: 2, question: "What are microplastics?", options: ["Small plastic items for dolls", "Plastic pieces smaller than 5mm", "A new type of eco-plastic", "Giant plastic nets"], correctAnswer: 1, explanation: "Microplastics are tiny plastic particles that result from the breakdown of larger items." },
            { id: 3, question: "How does ocean plastic harm sea turtles?", options: ["It makes the water too warm", "They mistake plastic bags for jellyfish and eat them", "It helps them swim faster", "It has no effect"], correctAnswer: 1, explanation: "Turtles often ingest plastic bags, which can cause blockages and death." },
            { id: 4, question: "What is 'Ghost Fishing'?", options: ["Fishing for glowing fish", "Lost fishing gear that continues to catch animals", "A myth told by sailors", "Fishing in the dark"], correctAnswer: 1, explanation: "Abandoned nets and lines continue to trap and kill marine life for years." },
            { id: 5, question: "Where does most ocean plastic come from?", options: ["Boats", "Land-based sources (rivers, littering)", "Airplanes", "Deep sea vents"], correctAnswer: 1, explanation: "About 80% of marine debris comes from land-based activities." },
            { id: 6, question: "What is an 'Ocean Gyre'?", options: ["A type of sea monster", "A large system of circulating ocean currents", "A volcanic island", "A deep trench"], correctAnswer: 1, explanation: "Gyres trap plastic into massive patches, like the 'Great Pacific Garbage Patch'." },
            { id: 7, question: "How can you help reduce marine pollution?", options: ["By using more plastic", "By recycling and using reusable items", "By throwing trash in rivers", "By ignoring the problem"], correctAnswer: 1, explanation: "Reducing single-use plastic is the most effective way to prevent pollution." },
            { id: 8, question: "What is nutrient pollution?", options: ["Too many fish", "Excess nitrogen and phosphorus entering the water", "More vitamins in the ocean", "Clean water"], correctAnswer: 1, explanation: "Runoff from fertilizers can cause harmful algal blooms and dead zones." },
            { id: 9, question: "How long does a plastic bottle take to decompose in the ocean?", options: ["1 year", "10 years", "Up to 450 years", "Forever"], correctAnswer: 2, explanation: "Plastic doesn't truly disappear; it just breaks into smaller and smaller pieces over centuries." },
            { id: 10, question: "What is a beach cleanup?", options: ["When the ocean cleans the sand", "Volunteers picking up litter from the shore", "A type of storm", "A way to wash the ocean"], correctAnswer: 1, explanation: "Beach cleanups help remove trash before it enters the global ocean system." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Types of Marine Pollution</h4>
                    <p class="mb-4">Marine pollution is a combination of chemicals and trash, most of which comes from land sources and is washed into the ocean. This pollution results in damage to the environment, to the health of all organisms, and to economic structures worldwide.</p>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">The Plastic Problem</h4>
                    <p class="mb-4">Plastic is the most common form of marine debris. It doesn't biodegrade; instead, it breaks down into tiny pieces called <strong>microplastics</strong> (less than 5mm). These particles are ingested by marine life, entering the global food chain.</p>
                    <ul class="list-disc pl-6 space-y-2 mb-6">
                        <li><strong>Ghost Gear:</strong> Abandoned fishing nets and lines continue to "fish" and kill animals for centuries.</li>
                        <li><strong>Ingestion:</strong> Animals like sea turtles mistake plastic bags for jellyfish, causing internal blockages.</li>
                        <li><strong>Entanglement:</strong> Marine mammals can become trapped in plastic rings and loops, leading to injury or drowning.</li>
                    </ul>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Chemical and Nutrient Pollution</h4>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Nutrient Runoff:</strong> Excess nitrogen and phosphorus from fertilizers cause massive algal blooms, creating "dead zones" where no oxygen exists for fish to survive.</li>
                        <li><strong>Toxic Chemicals:</strong> Heavy metals and industrial chemicals accumulate in the fatty tissues of large predators like tuna and sharks.</li>
                        <li><strong>Oil Spills:</strong> Even small, frequent leaks from boats create a chronic toxic environment for coastal ecosystems.</li>
                    </ul>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">What You Can Do</h4>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="p-4 bg-stat-card rounded-2xl text-center">
                            <div class="font-bold text-primary mb-1">Reduce</div>
                            <div class="text-xs">Limit single-use plastics and packaging.</div>
                        </div>
                        <div class="p-4 bg-stat-card rounded-2xl text-center">
                            <div class="font-bold text-primary mb-1">Reuse</div>
                            <div class="text-xs">Opt for durable bottles, bags, and straws.</div>
                        </div>
                        <div class="p-4 bg-stat-card rounded-2xl text-center">
                            <div class="font-bold text-primary mb-1">Clean</div>
                            <div class="text-xs">Participate in local beach or river cleanups.</div>
                        </div>
                    </div>
                </div>
            </div>
    `
    },
    "marine-heatwaves": {
        title: "Marine Heatwaves: Causes and Consequences",
        youtubeId: "zhjzQ0pmgnE",
        questions: [
            { id: 1, question: "What is a marine heatwave?", options: ["A sunny day at the beach", "A prolonged period of abnormally high ocean temperatures", "A warm breeze", "A tropical storm"], correctAnswer: 1, explanation: "Marine heatwaves are defined as periods of extreme ocean warming." },
            { id: 2, question: "What is a major cause of increasing marine heatwaves?", options: ["Overfishing", "Global climate change", "Ship traffic", "Falling stars"], correctAnswer: 1, explanation: "Rising greenhouse gas levels are warming the world's oceans." },
            { id: 3, question: "How do heatwaves affect coral reefs?", options: ["They help them grow", "They cause coral bleaching", "They make them more colorful", "They have no impact"], correctAnswer: 1, explanation: "Extreme heat causes corals to expel their algae, turning them white and vulnerable." },
            { id: 4, question: "Can marine heatwaves affect weather on land?", options: ["No", "Yes, they can intensify storms and change patterns", "Only in summer", "Only in Antarctica"], correctAnswer: 1, explanation: "Warmer oceans provide more energy for hurricanes and can disrupt atmospheric cycles." },
            { id: 5, question: "What happens to fish during a marine heatwave?", options: ["They swim faster", "They may migrate to cooler waters or die", "They grow larger", "They sleep more"], correctAnswer: 1, explanation: "Fish often move towards the poles or into deeper, cooler water to survive." },
            { id: 6, question: "How long can a marine heatwave last?", options: ["Minutes", "From days to several months or even years", "Exactly one week", "Only one hour"], correctAnswer: 1, explanation: "Some heatwaves can persist for very long durations, causing massive ecosystem damage." },
            { id: 7, question: "What is the 'Blob'?", options: ["A sea monster", "A massive marine heatwave in the North Pacific", "A type of jellyfish", "A deep sea rock"], correctAnswer: 1, explanation: "The 'Blob' was a record-breaking heatwave that occurred from 2013-2016." },
            { id: 8, question: "Do marine heatwaves occur in winter?", options: ["No, only summer", "Yes, they are relative to the normal temp for that time", "Only at the equator", "Never"], correctAnswer: 1, explanation: "A heatwave is defined as a temperature significantly above the average for that specific date." },
            { id: 9, question: "How do scientists monitor ocean temperatures?", options: ["Diving with thermometers", "Satellites and ocean buoys", "By looking at the water color", "Asking fishermen"], correctAnswer: 1, explanation: "Global satellite data and buoy networks like Argo provide constant monitoring." },
            { id: 10, question: "What can we do to reduce marine heatwaves?", options: ["Put ice in the ocean", "Reduce carbon emissions", "Paint the ocean white", "Nothing"], correctAnswer: 1, explanation: "Addressing the root cause of global warming is the only long-term solution." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">What Are Marine Heatwaves?</h4>
                    <p class="mb-4">A marine heatwave (MHW) occurs when ocean temperatures are much warmer than usual for an extended period of time. Just like heatwaves on land, they can occur during both summer and winter, and can last for days, weeks, or even years.</p>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Drivers of Warming</h4>
                    <p class="mb-4">While natural cycles like El Niño contribute to warming, the primary driver for the increasing frequency and intensity of MHWs is human-caused climate change. The oceans have absorbed over 90% of the excess heat from greenhouse gas emissions.</p>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Ecosystem Impacts</h4>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Coral Bleaching:</strong> Corals are highly sensitive to temperature. High heat causes them to expel the symbiotic algae that live in their tissues, turning them white and often leading to mass mortality.</li>
                        <li><strong>Habitat Shifts:</strong> Marine species (like fish, crabs, and whales) are forced to migrate to cooler waters near the poles, disrupting traditional fisheries and local ecosystems.</li>
                        <li><strong>Toxic Blooms:</strong> Warmer water provides the perfect environment for harmful algal blooms to thrive and persist for longer periods.</li>
                    </ul>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Monitoring the Ocean</h4>
                    <p>Scientists use a combination of satellite data, ocean buoys (like the Argo network), and underwater gliders to track MHWs in real-time. This helps coastal communities prepare for changes in fish populations and potential weather impacts on land.</p>
                </div>
            </div>
    `
    },
    "beach-safety": {
        title: "Beach Safety Basics",
        youtubeId: "Xh-xXYpjDWY",
        questions: [
            { id: 1, question: "What does a yellow flag mean?", options: ["Safe to swim", "Medium hazard - moderate surf", "High danger", "Jellyfish present"], correctAnswer: 1, explanation: "Yellow flags indicate moderate surf and/or currents; stay alert." },
            { id: 2, question: "What should you do if there are no flags or lifeguards?", options: ["Go anyway", "Swim with caution and stay in shallow water", "Only go if you are a pro", "Never swim alone or without knowing conditions"], correctAnswer: 3, explanation: "Unpatrolled beaches are significantly more dangerous." },
            { id: 3, question: "Why should you wear sunscreen at the beach?", options: ["To look good", "To protect against UV radiation and skin cancer", "To keep sand off your skin", "To stay cool"], correctAnswer: 1, explanation: "UV rays from the sun cause painful burns and long-term skin damage." },
            { id: 4, question: "How often should you reapply sunscreen?", options: ["Once a day", "Every 2 hours and after swimming", "Every 10 minutes", "Only if you turn red"], correctAnswer: 1, explanation: "Sunscreen washes off and degrades over time; frequent reapplication is key." },
            { id: 5, question: "What is the 'Stingray Shuffle'?", options: ["A dance", "Shuffling your feet in the sand to alert rays", "A way to catch fish", "Swimming like a fish"], correctAnswer: 1, explanation: "Shuffling your feet warns buried rays so they can swim away peacefully." },
            { id: 6, question: "What should you do if you get a jellyfish sting?", options: ["Rub sand on it", "Rinse with vinegar (for most types) or salt water", "Pee on it", "Use fresh water"], correctAnswer: 1, explanation: "Vinegar helps neutralize the stinging cells of many common jellyfish." },
            { id: 7, question: "Is it safe to drink ocean water?", options: ["Yes, it's natural", "No, it causes dehydration and illness", "Only if you're thirsty", "If you boil it"], correctAnswer: 1, explanation: "The high salt content is dangerous for humans to ingest." },
            { id: 8, question: "What is the best way to avoid a sunburn?", options: ["Stay in the water", "Use shade, hats, and SPF 30+", "Drink lots of juice", "Swim at noon"], correctAnswer: 1, explanation: "A combination of physical barriers and sunscreen is most effective." },
            { id: 9, question: "What should you do if you see a shark?", options: ["Scream and splash", "Stay calm and move slowly toward the shore", "Try to touch it", "Dive deeper"], correctAnswer: 1, explanation: "Avoid sudden movements that might trigger a predatory response." },
            { id: 10, question: "Who should you listen to for beach safety advice?", options: ["The internet only", "Local lifeguards and beach patrol", "Your friends", "Tourists"], correctAnswer: 1, explanation: "Lifeguards are trained experts on local water conditions." }
        ],
        content: `
    <div class="module-content leading-relaxed text-foreground/80">
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">General Safety Principles</h4>
                    <ul class="list-disc pl-6 space-y-3 mb-6">
                        <li><strong>Swim Near a Lifeguard:</strong> Your chances of drowning at a beach with a lifeguard are 1 in 18 million.</li>
                        <li><strong>Never Swim Alone:</strong> Use the buddy system. Even great swimmers can have unexpected cramps or medical issues.</li>
                        <li><strong>Check Conditions:</strong> Look at the flag system before entering the water.</li>
                    </ul>
                </div>
                
                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">The Beach Flag System</h4>
                    <div className="space-y-4 mb-6">
                        <div className="flex items-center gap-4 bg-green-500/5 p-3 rounded-xl border border-green-500/10 text-sm">
                            <div className="w-8 h-8 bg-green-500 rounded-lg shadow-lg shrink-0"></div>
                            <div><strong>Green Flag:</strong> Low Hazard. Calm conditions, but still exercise caution.</div>
                        </div>
                        <div className="flex items-center gap-4 bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/10 text-sm">
                            <div className="w-8 h-8 bg-yellow-500 rounded-lg shadow-lg shrink-0"></div>
                            <div><strong>Yellow Flag:</strong> Medium Hazard. Moderate surf and/or currents. Weak swimmers should stay in shallow water.</div>
                        </div>
                        <div className="flex items-center gap-4 bg-red-500/5 p-3 rounded-xl border border-red-500/10 text-sm">
                            <div className="w-8 h-8 bg-red-500 rounded-lg shadow-lg shrink-0"></div>
                            <div><strong>Red Flag:</strong> High Hazard. Strong surf and currents. Swimming is discouraged.</div>
                        </div>
                        <div className="flex items-center gap-4 bg-purple-500/5 p-3 rounded-xl border border-purple-500/10 text-sm">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg shadow-lg shrink-0"></div>
                            <div><strong>Purple Flag:</strong> Dangerous Marine Life. Jellyfish, stingrays, or other hazardous organisms present.</div>
                        </div>
                    </div>
                </div>

                <div class="module-section mb-8">
                    <h4 class="text-xl font-bold mb-4 text-primary">Protecting Your Health</h4>
                    <p class="mb-4">The beach environment can be harsh. Ensure you are prepared for the sun and heat:</p>
                    <ul class="list-disc pl-6 space-y-2">
                        <li><strong>Sunscreen:</strong> Apply SPF 30+ 15 minutes before going out and reapply every 2 hours.</li>
                        <li><strong>Hydration:</strong> Drink plenty of fresh water. Do not drink ocean water.</li>
                        <li><strong>The Shuffle:</strong> When entering the water, shuffle your feet in the sand to alert stingrays of your presence.</li>
                    </ul>
                </div>
            </div>
    `
    }
};

const Education: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null); // Changed back to string to match educationModulesData keys
    const [isQuizActive, setIsQuizActive] = useState(false);
    const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[] | undefined>();
    const [activeModuleForQuiz, setActiveModuleForQuiz] = useState<string | null>(null); // Changed to string

    const [completedModules, setCompletedModules] = useState<string[]>(() => { // Changed to string[]
        const saved = localStorage.getItem(`completed_${user?.email || 'guest'} `);
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        if (user) {
            const saved = localStorage.getItem(`completed_${user.email} `);
            setCompletedModules(saved ? JSON.parse(saved) : []);
        } else {
            setCompletedModules([]);
        }
    }, [user]);

    // Track when video has been watched (just checking if they opened module and now click quiz)
    // To strictly follow "watching video and attending quiz" we will assume starting the quiz 
    // means they watched the material. Once they complete the quiz, module is saved as complete.

    const handleAccessModule = (moduleId: string) => { // Changed to string
        if (!user) {
            navigate('/login');
            return;
        }
        setSelectedModuleId(moduleId);
    };

    const handleQuizCompletion = (score: number, total: number) => {
        console.log(`Quiz completed: ${score}/${total}`);
        if (user && activeModuleForQuiz !== null) {
            const updated = [...completedModules];
            if (!updated.includes(activeModuleForQuiz)) {
                updated.push(activeModuleForQuiz);
                setCompletedModules(updated);
                localStorage.setItem(`completed_${user.email}`, JSON.stringify(updated));

                const moduleTitle = educationModulesData[activeModuleForQuiz]?.title || 'module';
                recordUserAction(user, `Completed education module: ${moduleTitle}`);
            }
        }
    };

    const modules: EducationModule[] = [
        {
            id: 'rip-currents',
            title: 'Rip Currents',
            description: 'Learn how to identify, avoid, and escape dangerous rip currents - the leading surf hazard for beachgoers.',
            duration: '15 min',
            level: 'Beginner',
            image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800',
            youtubeId: educationModulesData['rip-currents'].youtubeId,
            quizQuestions: educationModulesData['rip-currents'].questions
        },
        {
            id: 'algal-blooms',
            title: 'Harmful Algal Blooms',
            description: 'Understand red tides and other harmful algal blooms, their causes, effects, and safety precautions.',
            duration: '20 min',
            level: 'Intermediate',
            image: 'https://images.unsplash.com/photo-1744968777132-0f856bc353d6?q=80&w=1098&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            youtubeId: educationModulesData['algal-blooms'].youtubeId,
            quizQuestions: educationModulesData['algal-blooms'].questions
        },
        {
            id: 'tsunami-awareness',
            title: 'Tsunami Awareness',
            description: 'Learn about tsunami formation, warning signs, evacuation procedures, and survival strategies.',
            duration: '25 min',
            level: 'Intermediate',
            image: 'https://images.unsplash.com/photo-1663086799993-8abf18491260?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            youtubeId: educationModulesData['tsunami-awareness'].youtubeId,
            quizQuestions: educationModulesData['tsunami-awareness'].questions
        },
        {
            id: 'marine-pollution',
            title: 'Marine Pollution',
            description: 'Explore different types of ocean pollution, their impacts on marine ecosystems, and prevention methods.',
            duration: '30 min',
            level: 'Beginner',
            image: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            youtubeId: educationModulesData['marine-pollution'].youtubeId,
            quizQuestions: educationModulesData['marine-pollution'].questions
        },
        {
            id: 'marine-heatwaves',
            title: 'Marine Heatwaves',
            description: 'Understand the causes and consequences of marine heatwaves and their effects on ocean life.',
            duration: '20 min',
            level: 'Advanced',
            image: 'https://images.unsplash.com/photo-1740560516658-5a94b0b715ed?q=80&w=1115&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            youtubeId: educationModulesData['marine-heatwaves'].youtubeId,
            quizQuestions: educationModulesData['marine-heatwaves'].questions
        },
        {
            id: 'beach-safety',
            title: 'Beach Safety Basics',
            description: 'Essential knowledge for safe beach visits including flag systems, sun protection, and marine life hazards.',
            duration: '15 min',
            level: 'Beginner',
            image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
            youtubeId: educationModulesData['beach-safety'].youtubeId,
            quizQuestions: educationModulesData['beach-safety'].questions
        }
    ];

    const allModuleQuestions = modules.flatMap(m => m.quizQuestions);
    const mainQuizQuestions = allModuleQuestions.sort(() => 0.5 - Math.random()).slice(0, 10);

    const pdfResources = [
        { title: 'Rip Currents Safety Guide', desc: 'Complete guide to identifying and escaping rip currents', file: ripCurrentsPdf },
        { title: 'Tsunami Preparedness Handbook', desc: 'Emergency procedures and evacuation plans', file: tsunamiPdf },
        { title: 'Beach Safety Checklist', desc: 'Essential items and safety tips for beach visits', file: beachSafetyPdf },
        { title: 'Hurricanes & Coastal Erosion', desc: 'General impacts of hurricanes and coastal erosion', file: coastalHazardsPdf }
    ];

    const handleDownload = (fileUrl: string, fileName: string) => {
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 pb-10 px-6 lg:px-12 pt-6">
            <AnimatePresence>
                {selectedModuleId && educationModulesData[selectedModuleId] && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setSelectedModuleId(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] border border-border overflow-hidden flex flex-col shadow-2xl"
                        >
                            <div className="p-8 border-b border-border flex items-center justify-between bg-stat-card/50">
                                <div>
                                    <h2 className="text-3xl font-heading font-bold text-foreground dark:text-white">
                                        {educationModulesData[selectedModuleId].title}
                                    </h2>
                                    <div className="flex items-center gap-4 mt-2 text-xs font-bold text-foreground/40 uppercase tracking-widest">
                                        <span className="flex items-center gap-1"><Timer size={14} /> {modules.find(m => m.id === selectedModuleId)?.duration}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedModuleId(null)}
                                    className="p-3 bg-card border border-border rounded-2xl hover:bg-stat-card transition-all text-foreground/60"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-8 lg:p-12 custom-scrollbar">
                                <div className="mb-8">

                                    {/* YouTube Player */}
                                    {educationModulesData[selectedModuleId].youtubeId && (
                                        <div className="relative pt-[56.25%] rounded-2xl overflow-hidden shadow-2xl mb-8 bg-black">
                                            <iframe
                                                className="absolute inset-0 w-full h-full"
                                                src={`https://www.youtube.com/embed/${educationModulesData[selectedModuleId].youtubeId}`}
                                                title="YouTube video player"
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            ></iframe>
                                        </div>
                                    )}

                                    <div
                                        className="prose prose-invert max-w-none"
                                        dangerouslySetInnerHTML={{ __html: educationModulesData[selectedModuleId].content }}
                                    />
                                </div>

                                <div className="pt-8 border-t border-border flex flex-col md:flex-row gap-4 items-center justify-between">
                                    <div className="text-foreground/60 text-sm italic">
                                        Ready to test your understanding of this module?
                                    </div>
                                    <button
                                        onClick={() => {
                                            setActiveQuizQuestions(educationModulesData[selectedModuleId!].questions);
                                            setActiveModuleForQuiz(selectedModuleId);
                                            setSelectedModuleId(null);
                                            setIsQuizActive(true);
                                        }}
                                        className="px-8 py-3 bg-accent text-white rounded-xl font-bold hover:bg-accent/90 transition-all flex items-center gap-2"
                                    >
                                        Take Module Quiz
                                        <HelpCircle size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header section - Filtering removed as requested */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2 border-b border-border/50">
                <div>
                    <h1 className="text-4xl font-heading font-bold mb-2 text-primary">Education Hub</h1>
                    <p className="text-foreground/60 font-medium">Comprehensive library for ocean hazards, identification, and safety protocols.</p>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {isQuizActive ? (
                    <motion.div
                        key="quiz"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="mb-4">
                            <button
                                onClick={() => {
                                    setIsQuizActive(false);
                                    setActiveQuizQuestions(undefined);
                                }}
                                className="text-sm font-bold text-primary hover:underline flex items-center gap-1"
                            >
                                <ChevronRight className="rotate-180" size={16} /> Back to Hub
                            </button>
                        </div>
                        <QuizModule
                            questions={activeQuizQuestions}
                            onClose={() => {
                                setIsQuizActive(false);
                                setActiveQuizQuestions(undefined);
                                setActiveModuleForQuiz(null);
                            }}
                            onComplete={handleQuizCompletion}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    >
                        {/* Main Content Area */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Modules Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {modules.map((module) => (
                                    <motion.div
                                        key={module.id}
                                        whileHover={{ y: -5 }}
                                        className="relative group"
                                    >
                                        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-accent/20 rounded-[2.5rem] blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                                        <div className="relative bg-card rounded-[2.5rem] border border-border overflow-hidden shadow-lg hover:shadow-xl transition-all h-full flex flex-col group">
                                            <div className="h-56 overflow-hidden relative">
                                                <img
                                                    src={module.image}
                                                    alt={module.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                            </div>

                                            <div className="p-8 flex-1 flex flex-col">
                                                <h3 className="text-2xl font-heading font-bold text-foreground mb-3 group-hover:text-primary transition-colors tracking-tight">
                                                    {module.title}
                                                </h3>
                                                <p className="text-foreground/60 text-sm mb-6 line-clamp-2 leading-relaxed font-medium">
                                                    {module.description}
                                                </p>

                                                <div className="mt-auto pt-6 border-t border-border/50">
                                                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                                                        <span className="flex items-center gap-1.5 text-foreground/40"><Timer size={14} className="text-primary" /> {module.duration}</span>
                                                        <span className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
                                                            {module.level}
                                                        </span>
                                                    </div>

                                                    {completedModules.includes(module.id) ? (
                                                        <button
                                                            onClick={() => handleAccessModule(module.id)}
                                                            className="w-full mt-6 py-4 bg-stat-card/50 border border-border text-foreground/40 rounded-2xl font-bold text-sm hover:translate-y-[-2px] hover:shadow-[0_0_20px_rgba(29,161,242,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 group/btn"
                                                        >
                                                            Learn Again
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleAccessModule(module.id)}
                                                            className="w-full mt-6 py-4 bg-primary text-white rounded-2xl font-bold text-sm hover:translate-y-[-2px] hover:shadow-[0_0_20px_rgba(29,161,242,0.5)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 group/btn"
                                                        >
                                                            Access Module
                                                            <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Sidebar area */}
                        <div className="space-y-8">
                            {/* Quiz/Assessment Card */}
                            <div className="bg-card rounded-[2.5rem] border border-border overflow-hidden shadow-lg hover:shadow-xl transition-all group">
                                <div className="bg-gradient-to-br from-primary to-accent p-8 relative overflow-hidden">
                                    <div className="relative z-10 flex items-center gap-4">
                                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                                            <HelpCircle className="text-white" size={28} />
                                        </div>
                                        <h3 className="text-2xl font-heading font-bold text-white tracking-tight">Main Quiz</h3>
                                    </div>
                                    <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
                                </div>
                                <div className="p-8">
                                    <p className="text-foreground/60 text-base mb-8 font-medium leading-relaxed">
                                        Test your overall ocean literacy. This quiz pulls 10 random questions from all modules above.
                                    </p>
                                    <button
                                        onClick={() => {
                                            setActiveQuizQuestions(mainQuizQuestions);
                                            setIsQuizActive(true);
                                        }}
                                        className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-sm hover:translate-y-[-2px] hover:shadow-xl hover:shadow-primary/20 transition-all active:scale-[0.98]"
                                    >
                                        Start Main Quiz
                                    </button>
                                </div>
                            </div>

                            {/* Download Resources */}
                            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                <div className="flex items-center gap-3 mb-6">
                                    <Download className="text-primary" size={24} />
                                    <h3 className="font-heading font-bold">PDF Library</h3>
                                </div>
                                <div className="space-y-4">
                                    {pdfResources.map((pdf, i) => (
                                        <div
                                            key={i}
                                            onClick={() => handleDownload(pdf.file, pdf.title.replace(/\s+/g, '-') + '.pdf')}
                                            className="p-4 rounded-2xl bg-stat-card/50 border border-border/50 hover:bg-stat-card transition-all group cursor-pointer"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
                                                    <FileText size={20} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm mb-1 group-hover:text-primary transition-colors">{pdf.title}</h4>
                                                    <p className="text-xs text-foreground/50 mb-2">{pdf.desc}</p>
                                                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                                                        Download Guide <ArrowRight size={10} />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Education;
