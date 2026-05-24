"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import Cookies from "js-cookie";

interface User {
    full_name: string;
    email: string;
    // Add other user properties as needed
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    logout: () => void;
    refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const readUserFromCookie = () => {
        const userCookie = Cookies.get("user");
        if (userCookie) {
            try {
                const userData = JSON.parse(userCookie);
                console.log("AuthProvider: User cookie found", userData);
                setUser(userData);
            } catch (error) {
                console.error("Error parsing user cookie:", error);
                setUser(null);
            }
        } else {
            console.log("AuthProvider: No user cookie found");
            setUser(null);
        }
        setIsLoading(false);
    };

    const logout = () => {
        // Clear cookies
        Cookies.remove("user");
        Cookies.remove("token");
        setUser(null);
    };

    const refreshAuth = () => {
        readUserFromCookie();
    };

    useEffect(() => {
        // Initial read
        readUserFromCookie();

        // Set up periodic check for cookie changes (every 2 seconds)
        const interval = setInterval(readUserFromCookie, 2000);

        // Listen for storage events (when cookies change in other tabs)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === null) {
                // Cookie change detected
                readUserFromCookie();
            }
        };

        // Listen for focus events (when user returns to tab)
        const handleFocus = () => {
            readUserFromCookie();
        };

        // Listen for visibility change events
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                readUserFromCookie();
            }
        };

        // Listen for custom auth events
        const handleAuthEvent = () => {
            console.log("AuthProvider: Custom auth event received");
            readUserFromCookie();
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('auth-state-changed', handleAuthEvent);

        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('auth-state-changed', handleAuthEvent);
        };
    }, []);

    const value: AuthContextType = {
        user,
        isLoading,
        isAuthenticated: !!user,
        logout,
        refreshAuth,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
} 