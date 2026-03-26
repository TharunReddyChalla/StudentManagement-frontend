import React from 'react';
import { useAuth } from '../App';
import { motion } from 'framer-motion';
import { LogOut, GraduationCap, ShieldCheck, Briefcase, Bell } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    const getIcon = () => {
        if (user.role === 'admin') return <ShieldCheck className="text-indigo-400" size={20} />;
        if (user.role === 'faculty') return <Briefcase className="text-emerald-400" size={20} />;
        return <GraduationCap className="text-rose-400" size={20} />;
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-40 bg-background/60 backdrop-blur-xl border-b border-white/5">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-black italic shadow-lg shadow-primary/20">E</div>
                    <span className="font-outfit font-bold text-xl tracking-tight hidden sm:block">EduFlow</span>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                        {getIcon()}
                        <span className="text-xs font-bold uppercase tracking-widest text-secondary">{user.role}</span>
                    </div>

                    <div className="h-6 w-px bg-white/10 hidden sm:block"></div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 hover:bg-white/5 rounded-full text-secondary hover:text-white transition-colors">
                            <Bell size={20} />
                        </button>
                        <button 
                            onClick={logout}
                            className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-4 py-1.5 rounded-xl text-sm font-bold transition-all border border-rose-500/20"
                        >
                            <LogOut size={16} />
                            <span className="hidden sm:block">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
