import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, Users, Layers, UserCheck, LogOut, Shield, ClipboardList, User, Building } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        ...(profile?.role === 'MP' ? [{ name: 'MLAs', path: '/mlas', icon: User }] : []),
        ...(['MP', 'MLA'].includes(profile?.role || 'MLA') ? [{ name: 'Cluster Incharge', path: '/clusters', icon: Building }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Ward Incharge', path: '/wards', icon: Layers }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Unit Incharge', path: '/units', icon: Shield }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Booth Agents', path: '/agents', icon: UserCheck }] : []),
        { name: 'Voter List', path: '/voters', icon: Users },
        { name: 'Map View', path: '/map-view', icon: Map },
        ...(!['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Voter Survey', path: '/survey', icon: ClipboardList }] : []),
    ];

    // Multi-MLA support: Dashboard is filtered by logged-in user in the backend/context
    const filteredItems = navItems;

    return (
        <aside className="fixed left-0 top-0 w-72 h-screen glass m-0 rounded-none border-r border-white/5 hidden lg:flex flex-col p-6 pb-8 z-50">
            <div className="flex items-center gap-3 mb-8 px-2">
                <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
                    <Shield className="text-white" size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-black tracking-tighter text-white">DIGITAL V</h1>
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Management Suite</p>
                </div>
            </div>

            {/* MLA Profile Section */}
            <div className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                        <User size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Logged in as</p>
                        <p className="text-sm font-black text-white truncate max-w-[150px]">
                            {profile?.role || 'MLA'} {profile?.full_name || 'User'}
                        </p>
                    </div>
                </div>
                <div className="pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <p className="text-[10px] font-bold text-slate-400">
                            {profile?.constituency_name || 'Constituency'}
                        </p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 space-y-2 overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300
                            ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                        `}
                    >
                        <item.icon size={20} />
                        <span className="font-bold tracking-tight">{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="mt-auto border-t border-white/10 pt-6 shrink-0">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/20 transition-all font-black uppercase tracking-wider text-sm"
                >
                    <LogOut size={20} className="stroke-[2.5]" />
                    <span>Secure Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
