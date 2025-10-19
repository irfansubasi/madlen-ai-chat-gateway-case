import { useState, useEffect, useCallback } from 'react';

export function useDarkMode() {
    const [isDark, setIsDark] = useState(false);

    const applyDarkMode = (isDark: boolean) => {
        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const setDarkModeState = useCallback((isDark: boolean) => {
        setIsDark(isDark);
        localStorage.setItem('darkMode', isDark.toString());
        applyDarkMode(isDark);
    }, []);

    useEffect(() => {
        const savedDarkMode = localStorage.getItem('darkMode');
        const isDarkMode = savedDarkMode === 'true';
        setDarkModeState(isDarkMode);
    }, [setDarkModeState]);

    const toggleDarkMode = (checked: boolean) => {
        setDarkModeState(checked);
    };

    return { isDark, toggleDarkMode };
}
