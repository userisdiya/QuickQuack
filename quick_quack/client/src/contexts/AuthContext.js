import React, { createContext, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const AuthContext = createContext();
const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });

const fetchUser = async () => {
    try {
        const { data } = await api.get('/auth/profile');
        return data;
    } catch (error) {
        return null; // Not logged in
    }
}

export const AuthProvider = ({ children }) => {
    const queryClient = useQueryClient();
    const { data: user, isLoading, refetch } = useQuery({ queryKey: ['user'], queryFn: fetchUser });

    const logout = async () => {
        await api.post('/auth/logout');
        queryClient.setQueryData(['user'], null);
    };
    
    const refreshUser = () => {
        refetch();
    };
    
    return (
        <AuthContext.Provider value={{ user, isLoading, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);