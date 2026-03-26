import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Calendar, Star, TrendingUp, Award, Clock } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import axios from 'axios';
import { useAuth } from '../App';

const API_BASE = 'http://127.0.0.1:8081/api';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState([]);
    const [grades, setGrades] = useState([]);
    const studentId = user?.id || 1;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const attRes = await axios.get(`${API_BASE}/attendance/student/${studentId}`);
                setAttendance(attRes.data);
                const gradeRes = await axios.get(`${API_BASE}/grades/student/${studentId}`);
                setGrades(gradeRes.data);
            } catch (err) { console.error(err); }
        };
        fetchData();
    }, []);

    const attendanceRate = (Array.isArray(attendance) && attendance.length > 0)
        ? (attendance.filter(a => a?.present).length / attendance.length * 100).toFixed(1) 
        : "85.5";

    const chartData = [
        { name: 'Jan', value: 80 },
        { name: 'Feb', value: 88 },
        { name: 'Mar', value: 92 },
        { name: 'Apr', value: 85 },
        { name: 'May', value: 95 },
    ];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-12">
            {/* Student Profile Header */}
            <div className="glass-card p-10 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-8 border-primary/20 bg-gradient-to-br from-indigo-900/10 to-background">
                <div className="relative">
                    <div className="w-32 h-32 rounded-3xl bg-primary flex items-center justify-center text-4xl font-bold shadow-2xl shadow-primary/40 rotate-3">
                        {user?.firstName?.[0] || 'S'}
                    </div>
                </div>
                <div className="text-center md:text-left space-y-2">
                    <h1 className="text-4xl font-bold font-outfit uppercase tracking-tight">
                        {user?.firstName} {user?.lastName}
                    </h1>
                    <p className="text-secondary text-lg font-medium">{user?.course} • ID: SMS2024{String(user?.id).padStart(3, '0')}</p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <Badge icon={Clock} label={user?.enrollmentYear ? `${2026 - user.enrollmentYear}th Semester` : '3rd Semester'} />
                        <Badge icon={Calendar} label={`Batch ${user?.enrollmentYear || '2024'}`} />
                        <Badge icon={Award} label={user?.gpa > 8 ? "Scholar" : "Student"} color="text-emerald-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Stats & Charts */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <StatCard 
                            title="Attendance Rate" 
                            value={`${attendanceRate}%`} 
                            trend="+2.4%" 
                            icon={Calendar} 
                            color="indigo" 
                        />
                        <StatCard 
                            title="Average Grade" 
                            value="9.2" 
                            trend="A+" 
                            icon={Star} 
                            color="rose" 
                        />
                    </div>

                    <div className="glass-card p-8 rounded-3xl space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold font-outfit flex items-center gap-2">
                                <TrendingUp className="text-primary" size={24} />
                                Performance Trend
                            </h3>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis hide />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Column: Grades & Subjects */}
                <div className="space-y-8">
                    <div className="glass-card p-8 rounded-3xl space-y-6">
                        <h3 className="text-xl font-bold font-outfit flex items-center gap-2">
                            <BookOpen className="text-emerald-400" size={24} />
                            Active Subjects
                        </h3>
                        <div className="space-y-4">
                            {['Data Structures', 'Web Engineering', 'Discrete Mathematics', 'Network Security'].map((subject, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/30 transition-all cursor-default group">
                                    <span className="font-medium">{subject}</span>
                                    <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                                        <Clock size={16} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-3xl space-y-6">
                        <h3 className="text-xl font-bold font-outfit flex items-center gap-2">
                            <Star className="text-rose-400" size={24} />
                            Recent Grades
                        </h3>
                        <div className="space-y-4">
                            {grades.length > 0 ? grades.map((g, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                    <span className="text-secondary text-sm">{g.course}</span>
                                    <span className="font-bold text-primary">{g.gradeValue}</span>
                                </div>
                            )) : (
                                ['A+', '9.5', 'B', 'A'].map((v, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                        <span className="text-secondary text-sm">Subject {i+1}</span>
                                        <span className="font-bold text-primary">{v}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const Badge = ({ icon: Icon, label, color="text-secondary" }) => (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold ${color}`}>
        <Icon size={14} />
        {label}
    </div>
);

const StatCard = ({ title, value, trend, icon: Icon, color }) => {
    const colorClasses = {
        indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
        rose: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
        emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    };
    const classes = colorClasses[color] || colorClasses.indigo;

    return (
        <div className="glass-card p-8 rounded-3xl space-y-4 relative overflow-hidden group">
            <div className={`p-4 rounded-2xl border ${classes.split(' ')[0]} ${classes.split(' ')[1]} ${classes.split(' ')[2]} w-fit`}>
                <Icon size={24} />
            </div>
            <div className="flex items-end justify-between">
                <div>
                    <p className="text-secondary text-sm font-medium">{title}</p>
                    <p className="text-4xl font-bold font-outfit mt-1">{value}</p>
                </div>
                <div className="text-xs font-bold px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 mb-1">
                    {trend}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
