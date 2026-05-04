import { createContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const userInfo = localStorage.getItem('userInfo');
            if (!userInfo) return null;
            const parsed = JSON.parse(userInfo);
            if (parsed._id && typeof parsed._id === 'string' && parsed._id.length === 24) {
                console.log('Clearing stale MongoDB token');
                localStorage.removeItem('userInfo');
                return null;
            }
            return parsed;
        } catch {
            localStorage.removeItem('userInfo');
            return null;
        }
    });
    const loading = false;

    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', { email, password });
            // Save to localStorage FIRST before anything else
            localStorage.setItem('userInfo', JSON.stringify(data));
            setUser(data);
            return { success: true, user: data };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (name, email, password, department) => {
        try {
            const { data } = await api.post('/auth/register', { name, email, password, department });
            localStorage.setItem('userInfo', JSON.stringify(data));
            setUser(data);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('userInfo');
    };

    const updateBalance = (newBalance) => {
        if (user) {
            const updatedUser = { ...user, balance: newBalance };
            setUser(updatedUser);
            localStorage.setItem('userInfo', JSON.stringify(updatedUser));
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, updateBalance }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
