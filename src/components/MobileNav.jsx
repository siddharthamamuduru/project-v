import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, ClipboardList, UserCheck, Menu, LogOut, Building, Layers, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MobileNav = () => {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const navItems = [
        { name: 'Home', path: '/', icon: LayoutDashboard },
        ...(profile?.role === 'MP' ? [{ name: 'MLAs', path: '/mlas', icon: User }] : []),
        ...(['MP', 'MLA'].includes(profile?.role || 'MLA') ? [{ name: 'Clusters', path: '/clusters', icon: Building }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Wards', path: '/wards', icon: Layers }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Units', path: '/units', icon: Shield }] : []),
        ...(!['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Survey', path: '/survey', icon: ClipboardList }] : []),
        { name: 'Map', path: '/map-view', icon: Map },
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE'].includes(profile?.role || 'MLA') ? [{ name: 'Agents', path: '/agents', icon: UserCheck }] : []),
    ];

    const filteredItems = navItems;

    return (
        <nav className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-white/5 flex items-center justify-around px-4 z-50 lg:hidden">
            {filteredItems.map((item) => (
                <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) => `
                        flex flex-col items-center gap-1 p-2 transition-all duration-300
                        ${isActive ? 'text-indigo-400' : 'text-slate-400'}
                    `}
                >
                    <item.icon size={24} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">{item.name}</span>
                </NavLink>
            ))}
            <button
                onClick={handleLogout}
                className="flex flex-col items-center gap-1 p-2 text-red-500/80"
            >
                <LogOut size={24} />
                <span className="text-[10px] font-bold uppercase tracking-wider">LogOut</span>
            </button>
        </nav>
    );
};

export default MobileNav;
