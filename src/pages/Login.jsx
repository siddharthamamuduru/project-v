import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Lock, Fingerprint, ShieldOff, ArrowRight, Loader2, Users, Map, UserCheck, UserPlus, LogIn, Layers, ClipboardList, AlertCircle, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const VoterSurveyLoading = () => {
    const [msgIndex, setMsgIndex] = React.useState(0);
    const messages = [
        "Initializing Secure Handshake...",
        "Fetching Household Records...",
        "Synchronizing GPS Coordinates...",
        "Updating Voter Registry...",
        "Verifying Booth Credentials...",
        "Access Granted. Redirecting..."
    ];

    React.useEffect(() => {
        const interval = setInterval(() => {
            setMsgIndex((prev) => (prev < messages.length - 1 ? prev + 1 : prev));
        }, 850);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6 overflow-hidden">
            <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-[120px] animate-pulse"></div>

            <div className="w-full max-w-md space-y-12 relative animate-in fade-in zoom-in-95 duration-700">
                <div className="flex flex-col items-center gap-8">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-indigo-500/20 rounded-[40px] blur-2xl animate-pulse"></div>
                        <div className="w-24 h-24 bg-slate-900 border-2 border-indigo-500/30 rounded-[32px] flex items-center justify-center relative z-10 shadow-2xl overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/10 to-transparent w-full h-[200%] -top-full animate-[scan_3s_linear_infinite] pointer-events-none"></div>
                            <div className="relative">
                                <ClipboardList className="text-indigo-400 animate-[bounce_2s_infinite]" size={40} />
                                <div className="absolute -top-1 -right-1 flex">
                                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping absolute"></div>
                                    <div className="w-3 h-3 bg-emerald-500 rounded-full relative border-2 border-slate-900"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-center space-y-4">
                        <div className="h-8 flex items-center justify-center">
                            <p className="text-xl font-black text-white tracking-tight animate-in slide-in-from-bottom-2 fade-in duration-500">
                                {messages[msgIndex]}
                            </p>
                        </div>
                        <p className="text-slate-500 text-xs font-black uppercase tracking-[0.3em] opacity-60">System Synchronizing</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                        <div
                            className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${(msgIndex + 1) * (100 / messages.length)}%` }}
                        ></div>
                    </div>

                    <div className="flex justify-between items-center px-1">
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">Voter Core v2.0</span>
                        <span className="text-[10px] font-mono text-indigo-400/60 font-black">
                            {Math.round(((msgIndex + 1) / messages.length) * 100)}%
                        </span>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes scan {
                    0% { transform: translateY(-100%); }
                    100% { transform: translateY(100%); }
                }
            `}} />
        </div>
    );
};

const Login = () => {
    const { signIn } = useAuth();
    const navigate = useNavigate();
    const [isSignup, setIsSignup] = useState(false);
    const [credentials, setCredentials] = useState({ username: '', password: '', confirmPassword: '', fullName: '' });
    const [selectedRole, setSelectedRole] = useState('MLA');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const roles = [
        { id: 'MP', title: 'MP', subtitle: 'Parliamentary', icon: Landmark, color: 'text-indigo-400' },
        { id: 'MLA', title: 'MLA', subtitle: 'Main Admin', icon: Shield, color: 'text-indigo-500' },
        { id: 'CLUSTER_INCHARGE', title: 'Cluster', subtitle: 'Regional', icon: Map, color: 'text-emerald-500' },
        { id: 'WARD_INCHARGE', title: 'Ward Incharge', subtitle: 'Division', icon: Users, color: 'text-amber-500' },
        { id: 'UNIT_INCHARGE', title: 'Unit Incharge', subtitle: 'Sub-Division', icon: Layers, color: 'text-purple-500' },
        { id: 'BOOTH_AGENT', title: 'Booth Agent', subtitle: 'Field', icon: UserCheck, color: 'text-sky-500' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (isSignup) {
            // Sign up is not explicitly requested as a functional requirement for this task,
            // but we'll leave the UI for now. Real implementation would use supabase.auth.signUp
            setError("Sign up is restricted to administrators.");
            setIsLoading(false);
        } else {
            const { error } = await signIn(credentials.username, credentials.password, selectedRole);
            if (error) {
                setError(error.message);
                setIsLoading(false);
            } else {
                navigate('/');
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 font-sans">
            {isLoading && !isSignup && <VoterSurveyLoading />}
            <div className="w-full max-w-5xl animate-in fade-in zoom-in duration-700">

                <div className="flex flex-col items-center mb-8">
                    <div className="w-14 h-14 bg-indigo-600 rounded-[22px] flex items-center justify-center shadow-2xl shadow-indigo-500/40 mb-3 rotate-2 transition-transform hover:rotate-0 duration-500">
                        <Shield className="text-white" size={28} />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter text-white mb-0.5 italic">DIGITAL V</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.25em] text-[9px]">Secured Infrastructure v2.5</p>
                </div>

                <div className="grid lg:grid-cols-[1fr_450px] gap-8">
                    {/* Role Selection Side */}
                    <div className="space-y-4">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black text-white mb-1">Administrative Cluster</h2>
                                <p className="text-slate-400 text-sm font-medium">Select tier to {isSignup ? 'register' : 'authorize'}.</p>
                            </div>
                            <button
                                onClick={() => setIsSignup(!isSignup)}
                                className="px-4 py-2 rounded-xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600/20 transition-all flex items-center gap-2"
                            >
                                {isSignup ? <LogIn size={14} /> : <UserPlus size={14} />}
                                {isSignup ? 'Switch to Login' : 'Need Signup?'}
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {roles.map((role) => (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRole(role.id)}
                                    className={`
                                        p-6 rounded-[32px] border transition-all duration-500 text-left relative overflow-hidden group
                                        ${selectedRole === role.id
                                            ? 'bg-indigo-600/10 border-indigo-500/50 shadow-2xl shadow-indigo-500/10'
                                            : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'}
                                    `}
                                >
                                    <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 ${role.color}`}>
                                        <role.icon size={22} />
                                    </div>
                                    <div>
                                        <p className={`text-sm font-black uppercase tracking-widest mb-1 ${selectedRole === role.id ? 'text-white' : 'text-slate-400'}`}>
                                            {role.title}
                                        </p>
                                        <p className="text-xs font-bold text-slate-500 leading-tight">{role.subtitle} Interface</p>
                                    </div>
                                    {selectedRole === role.id && (
                                        <div className="absolute top-6 right-6 w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Dynamic Auth Form */}
                    <div className={`glass rounded-[40px] p-10 border-white/10 relative overflow-hidden h-fit transition-all duration-500 ${isSignup ? 'bg-indigo-900/5' : ''}`}>
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-30"></div>

                        <div className="mb-8">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                                    {selectedRole.replace('_', ' ')} {isSignup ? 'SIGNUP' : 'LOGIN'}
                                </h3>
                            </div>
                            <p className="text-slate-400 text-xs font-bold tracking-tight">
                                {isSignup ? 'Create your secure administrative profile' : 'Enter your secure credentials below'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {isSignup && (
                                <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                    <div className="space-y-1.5 group/input">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-500 transition-colors">Full Name</label>
                                        <div className="relative">
                                            <User size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-indigo-400 transition-colors" />
                                            <input
                                                required
                                                type="text"
                                                placeholder="Enter full name..."
                                                className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-800 text-sm tracking-wide"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <AlertCircle size={18} />
                                    <p className="text-xs font-bold">{error}</p>
                                </div>
                            )}

                            <div className="space-y-1.5 group/input">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-500 transition-colors">Username</label>
                                <div className="relative">
                                    <User size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-indigo-400 transition-colors" />
                                    <input
                                        required
                                        type="text"
                                        value={credentials.username}
                                        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                                        placeholder="Enter your username..."
                                        className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-800 text-sm tracking-wide"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5 group/input relative">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-500 transition-colors">Password</label>
                                <div className="relative">
                                    <Lock size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-indigo-400 transition-colors pointer-events-none" />
                                    <input
                                        required
                                        type={showPassword ? "text" : "password"}
                                        value={credentials.password}
                                        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                        placeholder="••••••••"
                                        className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-12 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-800 text-sm tracking-widest"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={`absolute right-4 top-1/2 -translate-y-1/2 transition-all z-10 p-1 rounded-lg hover:bg-white/5 ${showPassword ? 'text-indigo-400 hover:text-indigo-300' : 'text-slate-600 hover:text-indigo-400'}`}
                                        title={showPassword ? 'Lock password' : 'Scan to reveal'}
                                    >
                                        {showPassword ? <ShieldOff size={16} /> : <Fingerprint size={16} />}
                                    </button>
                                </div>
                            </div>

                            {isSignup && (
                                <div className="space-y-1.5 group/input animate-in slide-in-from-top-2 duration-300">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-500 transition-colors">Confirm Password</label>
                                    <div className="relative">
                                        <Lock size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-indigo-400 transition-colors" />
                                        <input
                                            required
                                            type="password"
                                            placeholder="••••••••"
                                            className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-800 text-sm tracking-widest"
                                        />
                                    </div>
                                </div>
                            )}

                            <button
                                disabled={isLoading}
                                type="submit"
                                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-xl shadow-indigo-500/30 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 mt-2"
                            >
                                {isLoading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        <span className="text-xs tracking-widest font-black uppercase">
                                            {isSignup ? 'Complete Registration' : 'Secure Login'}
                                        </span>
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-6 border-t border-white/5 text-center">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em] leading-relaxed">
                                {isSignup
                                    ? 'Registration subjects user to system vetting'
                                    : 'Authorized Access Only • Session Monitoring Active'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
