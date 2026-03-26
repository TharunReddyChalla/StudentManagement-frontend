import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, GraduationCap, Briefcase, ChevronRight, ArrowLeft, User, Search } from 'lucide-react';
import { useAuth } from '../App';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8081/api';

const roles = [
  { id: 'admin', name: 'Administrator', icon: ShieldCheck, color: 'bg-indigo-500', desc: 'Manage students, faculty and branch data' },
  { id: 'faculty', name: 'Faculty', icon: Briefcase, color: 'bg-emerald-500', desc: 'Update attendance, grades and course materials' },
  { id: 'student', name: 'Student', icon: GraduationCap, color: 'bg-rose-500', desc: 'View attendance, grades and personal progress' },
];

const Login = () => {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const handleRoleClick = async (roleId) => {
    if (roleId === 'admin') {
      login({ role: 'admin', name: 'System Admin' });
      return;
    }
    
    setSelectedRole(roleId);
    setLoading(true);
    try {
      const endpoint = roleId === 'faculty' ? '/faculty' : '/students';
      const res = await axios.get(`${API_BASE}${endpoint}`);
      setOptions(res.data);
    } catch (err) {
      console.error(err);
      alert("Could not fetch options. Is the backend running?");
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  };

  const filteredOptions = options.filter(opt => {
    const name = opt.name || `${opt.firstName} ${opt.lastName}`;
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-5xl font-bold font-outfit tracking-tight">
              Welcome to <span className="text-primary">EduFlow</span>
            </h1>
            <p className="mt-4 text-secondary text-lg max-w-sm">
              The next generation student management platform designed for efficiency and clarity.
            </p>
          </motion.div>

          <div className="flex -space-x-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-surface flex items-center justify-center text-xs font-medium">
                {String.fromCharCode(64 + i)}
              </div>
            ))}
            <div className="w-10 h-10 rounded-full border-2 border-background bg-primary flex items-center justify-center text-xs font-medium">
              +5k
            </div>
          </div>
          <p className="text-secondary text-sm italic">Trusted by thousands of educational institutions worldwide.</p>
        </div>

        <div className="glass-card p-8 rounded-3xl min-h-[500px] flex flex-col justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            {!selectedRole ? (
              <motion.div 
                key="roles"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-semibold font-outfit">Select Your Role</h2>
                  <p className="text-secondary text-sm">Choose your access level to continue</p>
                </div>

                <div className="space-y-4">
                  {roles.map((role) => (
                    <motion.button
                      key={role.id}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleRoleClick(role.id)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-left group"
                    >
                      <div className={`p-3 rounded-xl ${role.color} bg-opacity-20 text-white`}>
                        <role.icon size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{role.name}</h3>
                        <p className="text-xs text-secondary">{role.desc}</p>
                      </div>
                      <ChevronRight className="text-secondary group-hover:text-white transition-colors" size={20} />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="selection"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setSelectedRole(null)}
                    className="p-2 hover:bg-white/5 rounded-full transition-colors text-secondary hover:text-white"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h2 className="text-xl font-semibold font-outfit capitalize">Select {selectedRole}</h2>
                    <p className="text-secondary text-xs">Verify your identity to proceed</p>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
                  <input 
                    type="text"
                    placeholder="Search by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                  />
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {loading ? (
                    <div className="py-20 text-center text-secondary animate-pulse text-sm font-medium">Loading options...</div>
                  ) : filteredOptions.length > 0 ? (
                    filteredOptions.map(opt => (
                      <motion.button
                        key={opt.id}
                        whileHover={{ scale: 1.01, x: 2 }}
                        onClick={() => login({ ...opt, role: selectedRole, name: opt.name || `${opt.firstName} ${opt.lastName}` })}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                            {(opt.name || opt.firstName)[0]}
                          </div>
                          <span className="text-sm font-medium">{opt.name || `${opt.firstName} ${opt.lastName}`}</span>
                        </div>
                        <ChevronRight className="text-white/5 group-hover:text-primary transition-colors" size={16} />
                      </motion.button>
                    ))
                  ) : (
                    <div className="py-20 text-center text-secondary text-sm">No results found</div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="pt-8 text-center border-t border-white/5 mt-auto">
            <p className="text-[10px] text-secondary uppercase tracking-[0.2em]">
              Powered by EduFlow Intelligence
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
