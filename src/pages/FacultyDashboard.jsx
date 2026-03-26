import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, UserCheck, BarChart3, Search, Check, X, Save, Calendar, Star } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../App';

const API_BASE = 'http://127.0.0.1:8081/api';

const FacultyDashboard = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [action, setAction] = useState('attendance'); // 'attendance' | 'grades'
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
    const [isPresent, setIsPresent] = useState(true);
    const [gradeValue, setGradeValue] = useState('');
    const [courseName, setCourseName] = useState('Data Structures');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await axios.get(`${API_BASE}/students`);
                setStudents(res.data);
            } catch (err) { console.error(err); }
        };
        fetchStudents();
    }, []);

    const filteredStudents = students.filter(s => 
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase())
    );

    const handleSaveAttendance = async () => {
        if (!selectedStudent) return;
        setIsLoading(true);
        try {
            await axios.post(`${API_BASE}/attendance`, {
                student: { id: selectedStudent.id },
                course: courseName,
                date: attendanceDate,
                present: isPresent
            });
            alert("Attendance marked successfully!");
        } catch (err) { alert("Error: " + err.message); }
        finally { setIsLoading(false); }
    };

    const handleSaveGrade = async () => {
        if (!selectedStudent || !gradeValue) {
            alert("Please enter a grade!");
            return;
        }
        setIsLoading(true);
        try {
            await axios.post(`${API_BASE}/grades`, {
                student: { id: selectedStudent.id },
                course: courseName,
                gradeValue: gradeValue
            });
            setGradeValue('');
            alert("Grade updated successfully!");
        } catch (err) { alert("Error: " + err.message); }
        finally { setIsLoading(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Student List Sidebar */}
            <div className="lg:col-span-1 glass-card rounded-3xl overflow-hidden flex flex-col h-[700px]">
                <div className="p-6 border-b border-white/5 space-y-4 bg-gradient-to-br from-primary/5 to-transparent">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20">
                            {user?.name?.[0] || 'F'}
                        </div>
                        <div>
                            <h2 className="font-bold text-sm leading-tight">{user?.name}</h2>
                            <p className="text-[10px] text-primary font-bold uppercase tracking-widest">{user?.department || 'Faculty'}</p>
                        </div>
                    </div>
                    <h2 className="text-xl font-bold font-outfit flex items-center gap-2 pt-2 border-t border-white/5">
                        <UserCheck className="text-secondary" size={20} />
                        My Students
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                        <input 
                            type="text"
                            placeholder="Find a student..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {filteredStudents.map(student => (
                        <button
                            key={student.id}
                            onClick={() => setSelectedStudent(student)}
                            className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all ${selectedStudent?.id === student.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-white/5 text-secondary hover:text-white'}`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border ${selectedStudent?.id === student.id ? 'border-white/20 bg-white/10' : 'border-white/10 bg-surface'}`}>
                                {student.firstName[0]}
                            </div>
                            <div className="text-left">
                                <p className="font-semibold text-sm">{student.firstName} {student.lastName}</p>
                                <p className={`text-xs ${selectedStudent?.id === student.id ? 'text-white/70' : 'text-secondary'}`}>{student.branch}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Action Area */}
            <div className="lg:col-span-2 space-y-8">
                {selectedStudent ? (
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        className="glass-card rounded-3xl p-8 h-full"
                    >
                        <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-primary/20 text-primary flex items-center justify-center text-2xl font-bold">
                                    {selectedStudent.firstName[0]}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold font-outfit">{selectedStudent.firstName} {selectedStudent.lastName}</h2>
                                    <p className="text-secondary">{selectedStudent.email} • {selectedStudent.course}</p>
                                </div>
                            </div>
                            <div className="flex bg-surface p-1 rounded-xl border border-white/5">
                                <button 
                                    onClick={() => setAction('attendance')}
                                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${action === 'attendance' ? 'bg-primary text-white' : 'text-secondary'}`}
                                >
                                    Attendance
                                </button>
                                <button 
                                    onClick={() => setAction('grades')}
                                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${action === 'grades' ? 'bg-primary text-white' : 'text-secondary'}`}
                                >
                                    Grades
                                </button>
                            </div>
                        </div>

                        {action === 'attendance' ? (
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold flex items-center gap-2"><Calendar className="text-secondary" size={20}/> Mark Attendance</h3>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-secondary uppercase ml-1">Course</label>
                                        <input 
                                            type="text" 
                                            value={courseName}
                                            onChange={(e) => setCourseName(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-secondary uppercase ml-1">Date</label>
                                            <input 
                                                type="date" 
                                                value={attendanceDate}
                                                onChange={(e) => setAttendanceDate(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-secondary uppercase ml-1">Status</label>
                                            <div className="flex gap-4">
                                                <button 
                                                    onClick={() => setIsPresent(true)}
                                                    className={`flex-1 py-4 rounded-2xl border flex items-center justify-center gap-2 transition-all ${isPresent ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 font-bold' : 'bg-surface border-white/10 text-secondary'}`}
                                                >
                                                    <Check size={20}/> Present
                                                </button>
                                                <button 
                                                    onClick={() => setIsPresent(false)}
                                                    className={`flex-1 py-4 rounded-2xl border flex items-center justify-center gap-2 transition-all ${!isPresent ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 font-bold' : 'bg-surface border-white/10 text-secondary'}`}
                                                >
                                                    <X size={20}/> Absent
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleSaveAttendance}
                                    disabled={isLoading}
                                    className={`w-full bg-primary py-4 rounded-2xl font-bold mt-8 flex items-center justify-center gap-2 shadow-lg shadow-primary/30 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01]'}`}
                                >
                                    <Save size={20}/> {isLoading ? 'Submitting...' : 'Submit Record'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold flex items-center gap-2"><Star className="text-secondary" size={20}/> Update Grade</h3>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-secondary uppercase ml-1">Course</label>
                                        <input 
                                            type="text" 
                                            value={courseName}
                                            onChange={(e) => setCourseName(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-secondary uppercase ml-1">Grade (A+, B, 9.5 etc.)</label>
                                        <input 
                                            type="text" 
                                            value={gradeValue}
                                            onChange={(e) => setGradeValue(e.target.value)}
                                            placeholder="Enter grade..."
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                </div>
                                <button 
                                    onClick={handleSaveGrade}
                                    disabled={isLoading}
                                    className={`w-full bg-primary py-4 rounded-2xl font-bold mt-8 flex items-center justify-center gap-2 shadow-lg shadow-primary/30 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01]'}`}
                                >
                                    <Save size={20}/> {isLoading ? 'Saving...' : 'Save Grade'}
                                </button>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <div className="glass-card rounded-3xl p-12 h-full flex flex-col items-center justify-center text-center space-y-6 border-dashed">
                        <div className="p-6 rounded-full bg-white/5 border border-white/10 text-secondary">
                            <BookOpen size={48} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold font-outfit">Select a Student</h3>
                            <p className="text-secondary max-w-xs mx-auto">Choose a student from the sidebar to start recording attendance or grades.</p>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default FacultyDashboard;
