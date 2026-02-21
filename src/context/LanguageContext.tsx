import { createContext, useContext, useState, useEffect } from 'react';
import type { FC, ReactNode } from 'react';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: FC<{ children: ReactNode }> = ({ children }) => {
    console.log('LanguageProvider initializing...'); // Debug log
    const [language, setLanguageState] = useState<Language>(() => {
        try {
            const saved = localStorage.getItem('language');
            return (saved as Language) || 'en';
        } catch (e) {
            console.error('Error reading from localStorage', e);
            return 'en';
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('language', language);
        } catch (e) {
            console.error('Error writing to localStorage', e);
        }
    }, [language]);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
    };

    const t = (key: string): string => {
        if (!translations[language]) {
            console.warn(`Translation for language ${language} not found`);
            return key;
        }

        try {
            const keys = key.split('.');
            let value: any = translations[language];

            for (const k of keys) {
                if (value && typeof value === 'object' && k in value) {
                    value = value[k];
                } else {
                    return key; // Return key if translation not found
                }
            }

            return typeof value === 'string' ? value : key;
        } catch (e) {
            console.error('Translation error', e);
            return key;
        }
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
