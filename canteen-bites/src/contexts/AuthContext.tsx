import React, { createContext, useState, useEffect, useContext } from "react";
import type { User, Session } from "@/types/auth";
import api from "@/lib/api";
import { useFavorites } from "@/hooks/useFavorites";

type AppRole = "admin" | "user";

interface Profile {
    id: string;
    username: string | null;
    avatar_url: string | null;
    phone: string | null;
}

interface AuthState {
    user: User | null;
    session: Session | null;
    profile: Profile | null;
    role: AppRole | null;
    isLoading: boolean;
}

interface AuthContextType extends AuthState {
    isAdmin: boolean;
    signUp: (email: string, password: string, username?: string) => Promise<{ data: { user: User } | null, error: any }>;
    signIn: (email: string, password: string) => Promise<{ data: { user: User } | null, error: any }>;
    signOut: () => Promise<{ error: any }>;
    updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>;
    refreshProfile: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        session: null,
        profile: null,
        role: null,
        isLoading: true,
    });

    const fetchProfile = async () => {
        const userInfo = localStorage.getItem("userInfo");
        if (userInfo) {
            try {
                const storedData = JSON.parse(userInfo);
                const { data } = await api.get('/users/profile');

                const user = { id: data._id, email: data.email };
                setAuthState({
                    user,
                    session: { user },
                    profile: {
                        id: data._id,
                        username: data.name || data.username,
                        avatar_url: null,
                        phone: data.phone
                    },
                    role: data.isAdmin ? "admin" : "user",
                    isLoading: false,
                });
                // Restore favourites from DB into local store
                if (data.favorites && data.favorites.length > 0) {
                    useFavorites.setState({ favorites: data.favorites.map((id: any) => id.toString()) });
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
                localStorage.removeItem("userInfo");
                setAuthState((prev) => ({ ...prev, user: null, role: null, isLoading: false }));
            }
        } else {
            setAuthState((prev) => ({ ...prev, isLoading: false }));
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const signUp = async (email: string, password: string, username: string = "User") => {
        try {
            const { data } = await api.post('/users', { email, password, username });
            localStorage.setItem("userInfo", JSON.stringify(data));

            const user = { id: data._id, email: data.email };
            setAuthState({
                user,
                session: { user },
                profile: {
                    id: data._id,
                    username: data.name || data.username,
                    avatar_url: null,
                    phone: data.phone
                },
                role: data.isAdmin ? "admin" : "user",
                isLoading: false,
            });
            return { data: { user }, error: null };
        } catch (error: any) {
            return { data: null, error: error.response?.data || { message: "Sign up failed" } };
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const { data } = await api.post('/users/login', { email, password });
            localStorage.setItem("userInfo", JSON.stringify(data));

            const user = { id: data._id, email: data.email };
            setAuthState({
                user,
                session: { user },
                profile: {
                    id: data._id,
                    username: data.name || data.username,
                    avatar_url: null,
                    phone: data.phone
                },
                role: data.isAdmin ? "admin" : "user",
                isLoading: false,
            });
            // Fetch full profile to get saved favourites
            try {
                const { data: profile } = await api.get('/users/profile');
                if (profile.favorites && profile.favorites.length > 0) {
                    useFavorites.setState({ favorites: profile.favorites.map((id: any) => id.toString()) });
                }
            } catch (_) {}
            return { data: { user }, error: null };
        } catch (error: any) {
            return { data: null, error: error.response?.data || { message: "Sign in failed" } };
        }
    };

    const signOut = async () => {
        localStorage.removeItem("userInfo");
        useFavorites.setState({ favorites: [] });
        setAuthState({
            user: null,
            session: null,
            profile: null,
            role: null,
            isLoading: false,
        });
        return { error: null };
    };

    const updateProfile = async (updates: Partial<Profile>) => {
        return { error: null };
    };

    const value = {
        ...authState,
        isAdmin: authState.role === "admin",
        signUp,
        signIn,
        signOut,
        updateProfile,
        refreshProfile: fetchProfile,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuthContext must be used within an AuthProvider");
    }
    return context;
};
