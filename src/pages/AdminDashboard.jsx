import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, GraduationCap, Building2, UserPlus, Search, Edit2, Trash2, X, AlertCircle } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8081/api';

const AdminDashboard = () => {
    const [view, setView] = useState('students');
    const [data, setData] = useState([]);
    const [stats, setStats] = useState({ totalStudents: 0, totalCourses: 0, graduatedStudents: 0 });
    const [search, setSearch] = useState('');
    const [filterBranch, setFilterBranch] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({});
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setError(null);
            const endpoint = view === 'students' ? '/students' : '/faculty';
            const res = await axios.get(`${API_BASE}${endpoint}`);
            setData(Array.isArray(res.data) ? res.data : []);
            
            if (view === 'students') {
                const statsRes = await axios.get(`${API_BASE}/students/stats`);
                if (statsRes.data) {
                    setStats(prev => ({ ...prev, ...statsRes.data }));
                }
            }
        } catch (err) {
            console.error("Error fetching data:", err);
            setError("Could not connect to backend. Showing demo view.");
            setData([]);
        }
    };

    useEffect(() => { fetchData(); }, [view]);

    const filteredData = (data || []).filter(item => {
        if (!item) return false;
        const nameStr = (item.firstName ? `${item.firstName} ${item.lastName}` : (item.name || '')).toLowerCase();
        const emailStr = (item.email || '').toLowerCase();
        const matchesSearch = nameStr.includes(search.toLowerCase()) || emailStr.includes(search.toLowerCase());
        const itemBranch = item.branch || item.department || '';
        const matchesBranch = filterBranch === 'All' || itemBranch === filterBranch;
        return matchesSearch && matchesBranch;
    });

    const branches = ['All', 'Computer Science', 'Electrical', 'Mechanical', 'Civil', 'Electronics'];

    const handleEdit = (item) => {
        setFormData({ ...item });
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`Are you sure you want to delete this ${view === 'students' ? 'student' : 'faculty'}?`)) return;
        try {
            const endpoint = view === 'students' ? '/students' : '/faculty';
            await axios.delete(`${API_BASE}${endpoint}/${id}`);
            fetchData();
        } catch (err) {
            alert("Error deleting: " + (err.response?.data?.message || err.message));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const endpoint = view === 'students' ? '/students' : '/faculty';
            if (isEditing) {
                await axios.put(`${API_BASE}${endpoint}/${formData.id}`, formData);
            } else {
                await axios.post(`${API_BASE}${endpoint}`, formData);
            }
            setShowModal(false);
            fetchData();
        } catch (err) {
            alert("Error saving: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl flex items-center gap-3 text-rose-400 text-sm">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard icon={Users} label="Total Students" value={stats.totalStudents || 0} color="text-indigo-400" />
                <StatCard icon={Building2} label="Branches" value={stats.totalCourses || 5} color="text-emerald-400" />
                <StatCard icon={GraduationCap} label="Graduated" value={stats.graduatedStudents || 0} color="text-rose-400" />
            </div>

            <div className="glass-card rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/[0.02]">
                    <div className="flex bg-surface p-1 rounded-xl w-fit border border-white/5 shadow-inner">
                        <button 
                            onClick={() => setView('students')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'students' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:text-white'}`}
                        >
                            Students
                        </button>
                        <button 
                            onClick={() => setView('faculty')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'faculty' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-secondary hover:text-white'}`}
                        >
                            Faculty
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none" size={16} />
                            <select 
                                value={filterBranch}
                                onChange={(e) => setFilterBranch(e.target.value)}
                                className="pl-10 pr-8 py-2 bg-surface border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer hover:bg-white/[0.05]"
                            >
                                {branches.map(b => <option key={b} value={b}>{b}</option>)}
                            </select>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                            <input 
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-surface border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all w-64"
                            />
                        </div>
                        <button 
                            onClick={() => { setFormData({}); setIsEditing(false); setShowModal(true); }}
                            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/20"
                        >
                            <UserPlus size={18} />
                            Register
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/[0.03] text-secondary text-xs font-bold uppercase tracking-widest">
                                <th className="px-6 py-5">Name</th>
                                <th className="px-6 py-5">Email</th>
                                <th className="px-6 py-5">{view === 'students' ? 'Branch' : 'Department'}</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredData.length > 0 ? filteredData.map((item, idx) => (
                                <tr key={item?.id || idx} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                                            {(item?.firstName || item?.name || 'U')[0]}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">{item?.firstName ? `${item.firstName} ${item.lastName}` : item?.name}</span>
                                            <span className="text-[10px] text-secondary font-medium uppercase tracking-tighter">ID: #{item?.id || '---'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-secondary text-sm font-medium">{item?.email}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 rounded-lg bg-surface border border-white/10 text-[11px] font-bold text-secondary tracking-tight">
                                            {item?.branch || item?.department || 'General'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${item?.status === 'ACTIVE' || !item?.status ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'} border border-current/20`}>
                                            {item?.status || 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => handleEdit(item)}
                                                className="p-2 hover:bg-white/5 rounded-xl text-secondary hover:text-white transition-all"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 hover:bg-rose-500/10 rounded-xl text-secondary hover:text-rose-400 transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-secondary">
                                        <div className="flex flex-col items-center gap-2">
                                            <Users size={40} className="text-white/5" />
                                            <p className="font-medium">No records found</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowModal(false)} />
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-lg bg-surface border border-white/10 rounded-[2rem] p-10 shadow-3xl">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-bold font-outfit">
                                    {isEditing ? 'Edit' : 'New'} {view === 'students' ? 'Student' : 'Faculty'}
                                </h3>
                                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors"><X size={24}/></button>
                            </div>
                            <form onSubmit={handleSave} className="space-y-5">
                                {view === 'students' ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-5">
                                            <FormInput label="First Name" value={formData.firstName} onChange={v => setFormData({...formData, firstName: v})} />
                                            <FormInput label="Last Name" value={formData.lastName} onChange={v => setFormData({...formData, lastName: v})} />
                                        </div>
                                        <FormInput label="Email" type="email" value={formData.email} onChange={v => setFormData({...formData, email: v})} />
                                        <div className="grid grid-cols-2 gap-5">
                                            <FormInput label="Branch" value={formData.branch} onChange={v => setFormData({...formData, branch: v})} />
                                            <FormInput label="Course" value={formData.course} onChange={v => setFormData({...formData, course: v})} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-5">
                                            <FormInput label="Phone" value={formData.phoneNumber} onChange={v => setFormData({...formData, phoneNumber: v})} />
                                            <FormInput label="DOB" type="date" value={formData.dateOfBirth} onChange={v => setFormData({...formData, dateOfBirth: v})} />
                                        </div>
                                        <FormInput label="Enrollment Year" type="number" value={formData.enrollmentYear} onChange={v => setFormData({...formData, enrollmentYear: v})} />
                                    </>
                                ) : (
                                    <>
                                        <FormInput label="Full Name" value={formData.name} onChange={v => setFormData({...formData, name: v})} />
                                        <FormInput label="Email Address" type="email" value={formData.email} onChange={v => setFormData({...formData, email: v})} />
                                        <div className="grid grid-cols-2 gap-5">
                                            <FormInput label="Department" value={formData.department} onChange={v => setFormData({...formData, department: v})} />
                                            <FormInput label="Phone Number" value={formData.phoneNumber} onChange={v => setFormData({...formData, phoneNumber: v})} />
                                        </div>
                                    </>
                                )}
                                <button type="submit" className="w-full bg-primary py-4 rounded-2xl font-bold mt-6 shadow-xl shadow-primary/30 hover:shadow-primary/40 transition-all active:scale-[0.98]">
                                    {isEditing ? 'Save Changes' : 'Complete Registration'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

function StatCard({ icon: Icon, label, value, color }) {
    return (
        <div className="glass-card p-7 rounded-[2rem] flex items-center gap-6 border-white/5 hover:border-white/10 transition-all group">
            <div className={`p-4 rounded-2xl bg-white/5 border border-white/5 ${color} group-hover:bg-white/10 transition-all`}>
                <Icon size={28} />
            </div>
            <div>
                <p className="text-secondary text-xs font-bold uppercase tracking-widest">{label}</p>
                <p className="text-3xl font-bold font-outfit mt-1">{value}</p>
            </div>
        </div>
    );
}

function FormInput({ label, type="text", value, onChange }) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-secondary ml-1 uppercase tracking-widest">{label}</label>
            <input 
                type={type}
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-surface border border-white/10 rounded-xl px-5 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-white/10"
                required
            />
        </div>
    );
}

export default AdminDashboard;
