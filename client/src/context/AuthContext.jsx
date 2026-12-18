import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from './auth-context';
import { API_BASE_URL } from '../config/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const checkAuth = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            return null;
        }

        try {
            const res = await axios.get(`${API_BASE_URL}/api/auth/me`, {
                headers: {
                    'x-auth-token': token
                }
            });
            setUser(res.data);
            setIsAuthenticated(true);
            setLoading(false);
            return res.data;
        } catch (err) {
            console.error(err);
            localStorage.removeItem('token');
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            return null;
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        const initAuth = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                if (!cancelled) setLoading(false);
                return;
            }
            try {
                const res = await axios.get(`${API_BASE_URL}/api/auth/me`, {
                    headers: { 'x-auth-token': token }
                });
                if (!cancelled) {
                    setUser(res.data);
                    setIsAuthenticated(true);
                }
            } catch (err) {
                console.error(err);
                localStorage.removeItem('token');
                if (!cancelled) {
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        initAuth();
        return () => { cancelled = true; };
    }, []);

    const login = async (formData) => {
        const res = await axios.post(`${API_BASE_URL}/api/auth/login`, formData);
        localStorage.setItem('token', res.data.token);
        if (res.data.user) {
            setUser(res.data.user);
            setIsAuthenticated(true);
            setLoading(false);
            return res.data.user;
        }
        return checkAuth();
    };

    const register = async (formData) => {
        const res = await axios.post(`${API_BASE_URL}/api/auth/register`, formData);
        localStorage.setItem('token', res.data.token);
        if (res.data.user) {
            setUser(res.data.user);
            setIsAuthenticated(true);
            setLoading(false);
            return res.data.user;
        }
        return checkAuth();
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, checkAuth }}>
            {children}
        </AuthContext.Provider>
    );
};
