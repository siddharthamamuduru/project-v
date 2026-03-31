import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, CheckCircle, Activity, TrendingUp, Building, MapPin, Layers, Shield, ChevronDown, Eye, Search, User, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Line, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const Dashboard = () => {
    const { profile } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [selectedView, setSelectedView] = useState(location.state?.selectedView || profile?.role || 'MLA');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedMla, setSelectedMla] = useState(location.state?.selectedMla || null);
    const [mlaSearch, setMlaSearch] = useState('');
    const dropdownRef = useRef(null);

    // Sync with location state (essential for clicking "View Dashboard" from MLA list)
    useEffect(() => {
        if (location.state?.selectedView) {
            setSelectedView(location.state.selectedView);
        }
        if (location.state?.selectedMla) {
            setSelectedMla(location.state.selectedMla);
        }
    }, [location.state]);

    const mlaName = selectedMla?.name || profile?.full_name || 'User';
    const constituency = selectedMla?.constituency || profile?.constituency_name || 'Constituency';

    const effectiveRole = selectedView;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const allViews = [
        { id: 'MP', label: 'MP Dashboard', desc: 'Parliamentary Overview', icon: Shield, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
        { id: 'MLA', label: 'MLA Dashboard', desc: 'Constituency Management', icon: Shield, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        { id: 'CLUSTER_INCHARGE', label: 'Cluster Dashboard', desc: 'Regional Operations', icon: Building, color: 'text-rose-500', bg: 'bg-rose-500/10' },
        { id: 'WARD_INCHARGE', label: 'Ward Dashboard', desc: 'Division Analytics', icon: MapPin, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        { id: 'UNIT_INCHARGE', label: 'Unit Dashboard', desc: 'Sub-Division Metrics', icon: Layers, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { id: 'BOOTH_AGENT', label: 'Booth Agent Dashboard', desc: 'Field Operations', icon: Activity, color: 'text-sky-500', bg: 'bg-sky-500/10' },
    ];

    // Build dropdown options: only show subordinate roles
    const roleHierarchy = ['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE', 'BOOTH_AGENT'];
    const userRoleIndex = roleHierarchy.indexOf(profile?.role || 'MLA');
    const availableViews = allViews.filter((_, i) => i > userRoleIndex);
    const hasDropdown = availableViews.length > 0;
    const currentView = allViews.find(v => v.id === selectedView) || allViews[1];

    // Load MLAs from localStorage for the sub-picker
    const storedMlas = (() => {
        try {
            const username = sessionStorage.getItem('ui_mock_username');
            const key = `digitalv_mlas_${username}`;
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : [
                { id: 'MLA-001', name: 'Rajesh Sharma', constituency: 'Penamaluru' },
                { id: 'MLA-002', name: 'Srinivas Rao', constituency: 'Vijayawada East' },
                { id: 'MLA-003', name: 'Kiran Kumar', constituency: 'Gannavaram' },
            ];
        } catch { return []; }
    })();
    const filteredMlas = storedMlas.filter(m =>
        m.name.toLowerCase().includes(mlaSearch.toLowerCase()) ||
        m.constituency.toLowerCase().includes(mlaSearch.toLowerCase())
    );

    const counts = {
        clusters: JSON.parse(localStorage.getItem('digitalv_clusters') || '[]').length || 3,
        wards: JSON.parse(localStorage.getItem('digitalv_wards') || '[]').length || 3,
        units: JSON.parse(localStorage.getItem('digitalv_units') || '[]').length || 3,
        agents: JSON.parse(localStorage.getItem('digitalv_agents') || '[]').length || 4,
    };

    const stats = [
        { title: `Total Houses in ${constituency}`, value: '12,480', icon: Home, color: 'text-indigo-500', trend: '+12%' },
        { title: `Total Voters in ${constituency}`, value: '45,920', icon: Users, color: 'text-emerald-500', trend: '+5.4%' },
        ...(effectiveRole === 'MP' ? [{ title: 'MLAs', value: '7', icon: Shield, color: 'text-indigo-400', trend: 'Live' }] : []),
        ...(['MP', 'MLA'].includes(effectiveRole) ? [{ title: 'Cluster Incharge', value: counts.clusters.toString(), icon: Building, color: 'text-rose-500', trend: 'Live' }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE'].includes(effectiveRole) ? [{ title: 'Ward Incharge', value: counts.wards.toString(), icon: MapPin, color: 'text-amber-500', trend: 'Live' }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE'].includes(effectiveRole) ? [{ title: 'Unit Incharge', value: counts.units.toString(), icon: Layers, color: 'text-purple-500', trend: 'Live' }] : []),
        ...(['MP', 'MLA', 'CLUSTER_INCHARGE', 'WARD_INCHARGE', 'UNIT_INCHARGE'].includes(effectiveRole) ? [{ title: 'Active Booth Agents', value: counts.agents.toString(), icon: Activity, color: 'text-sky-500', trend: '+24' }] : []),
        { title: 'Compliance Rate', value: '98.2%', icon: CheckCircle, color: 'text-indigo-500', trend: 'Solid' },
    ];

    const filteredStats = stats;

    const numCards = filteredStats.length;
    let gridCols = 'md:grid-cols-2 lg:grid-cols-4';
    if (numCards === 8) gridCols = 'md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4';
    else if (numCards === 7) gridCols = 'md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4';
    else if (numCards === 6) gridCols = 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3';
    else if (numCards === 5) gridCols = 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3';
    else if (numCards === 4) gridCols = 'md:grid-cols-2 lg:grid-cols-4';
    else if (numCards === 3) gridCols = 'md:grid-cols-2 lg:grid-cols-3';
    else if (numCards <= 2) gridCols = 'md:grid-cols-2';

    return (
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-700">
            <header className="mb-10">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Operational Overview</span>
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-4">
                            {selectedMla && (
                                <button
                                    onClick={() => { setSelectedMla(null); setSelectedView(profile?.role || 'MP'); }}
                                    className="p-2.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 transition-all border border-indigo-600/20 shadow-lg shadow-indigo-600/5 group"
                                    title="Back to my overview"
                                >
                                    <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" />
                                </button>
                            )}
                            <h2 className="text-4xl font-black tracking-tight text-white line-clamp-1">
                                {selectedMla ? `MLA ${selectedMla.name}` : `Welcome, ${profile?.role || 'MLA'} ${profile?.full_name || 'User'}`}
                            </h2>
                        </div>
                        <p className="text-lg text-slate-400 font-medium">
                            {selectedMla ? `Currently viewing statistics for ` : `Monitoring constituency data for `}
                            <span className="text-white font-bold">{constituency}</span>.
                        </p>
                    </div>

                    {hasDropdown && (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.07] transition-all group min-w-[240px]"
                            >
                                <div className={`w-8 h-8 rounded-xl ${currentView.bg} flex items-center justify-center ${currentView.color}`}>
                                    <currentView.icon size={16} />
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Viewing As</p>
                                    <p className="text-sm font-black text-white truncate">
                                        {currentView.label}
                                        {selectedView === 'MLA' && selectedMla && profile?.role === 'MP' && (
                                            <span className="text-indigo-400"> — {selectedMla.name}</span>
                                        )}
                                    </p>
                                </div>
                                <ChevronDown size={16} className={`text-slate-500 transition-transform duration-300 ${dropdownOpen ? 'rotate-180 text-indigo-400' : ''}`} />
                            </button>

                            {dropdownOpen && (
                                <div className="absolute right-0 top-full mt-2 w-[300px] bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="p-3 border-b border-white/5">
                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                                            <Eye size={10} className="text-indigo-400" /> Switch Dashboard View
                                        </p>
                                    </div>
                                    <div className="p-2 max-h-[320px] overflow-y-auto">
                                        {availableViews.map((view) => (
                                            <button
                                                key={view.id}
                                                onClick={() => {
                                                    setSelectedView(view.id);
                                                    if (view.id !== 'MLA') {
                                                        setDropdownOpen(false);
                                                        setSelectedMla(null);
                                                    }
                                                }}
                                                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group/item ${selectedView === view.id
                                                    ? 'bg-indigo-600/15 border border-indigo-500/30'
                                                    : 'hover:bg-white/5 border border-transparent'
                                                    }`}
                                            >
                                                <div className={`w-9 h-9 rounded-xl ${view.bg} flex items-center justify-center ${view.color} transition-transform group-hover/item:scale-110`}>
                                                    <view.icon size={16} />
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <p className={`text-xs font-black ${selectedView === view.id ? 'text-white' : 'text-slate-300'}`}>{view.label}</p>
                                                    <p className="text-[10px] font-bold text-slate-500">{view.desc}</p>
                                                </div>
                                                {selectedView === view.id && (
                                                    <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)] animate-pulse"></div>
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* MLA Sub-Picker: shown when MP selects MLA Dashboard */}
                                    {selectedView === 'MLA' && profile?.role === 'MP' && (
                                        <div className="border-t border-white/5 animate-in fade-in slide-in-from-top-1 duration-200">
                                            <div className="p-3 pb-2">
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5 mb-2">
                                                    <User size={10} className="text-indigo-400" /> Select Specific MLA
                                                </p>
                                                <div className="relative">
                                                    <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search by name or constituency..."
                                                        value={mlaSearch}
                                                        onChange={(e) => setMlaSearch(e.target.value)}
                                                        className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-8 pr-3 text-[11px] text-white font-bold placeholder:text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="px-2 pb-2 max-h-[180px] overflow-y-auto space-y-0.5">
                                                {filteredMlas.length === 0 ? (
                                                    <p className="text-center text-slate-600 text-[10px] font-bold py-3">No MLAs found</p>
                                                ) : (
                                                    filteredMlas.map((mla) => (
                                                        <button
                                                            key={mla.id}
                                                            onClick={() => {
                                                                setSelectedMla(mla);
                                                                setDropdownOpen(false);
                                                                setMlaSearch('');
                                                            }}
                                                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${selectedMla?.id === mla.id
                                                                ? 'bg-indigo-600/15 border border-indigo-500/30'
                                                                : 'hover:bg-white/5 border border-transparent'
                                                                }`}
                                                        >
                                                            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                                                <User size={13} />
                                                            </div>
                                                            <div className="flex-1 text-left">
                                                                <p className={`text-[11px] font-black ${selectedMla?.id === mla.id ? 'text-white' : 'text-slate-300'}`}>{mla.name}</p>
                                                                <p className="text-[9px] font-bold text-slate-500">{mla.constituency}</p>
                                                            </div>
                                                            {selectedMla?.id === mla.id && (
                                                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.6)] animate-pulse"></div>
                                                            )}
                                                        </button>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </header>

            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${gridCols} gap-4 mb-10`}>
                {filteredStats.map((stat, i) => (
                    <div key={i} className="glass card hover:bg-white/[0.07] transition-all cursor-pointer group !p-5">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2.5 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors ${stat.color}`}>
                                <stat.icon size={22} />
                            </div>
                            <span className="text-[10px] font-black px-1.5 py-0.5 bg-white/5 rounded-md text-slate-400 tracking-widest uppercase">{stat.trend}</span>
                        </div>
                        <h3 className="text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1 leading-tight">{stat.title}</h3>
                        <p className="text-xl font-black text-white">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
                <div className="md:col-span-2 glass card h-[350px] lg:h-[380px] flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg lg:text-xl font-black tracking-tight text-white">Voter Survey Velocity</h3>
                        <span className="flex items-center gap-2 text-[10px] lg:text-xs font-bold text-emerald-500 px-2 lg:px-3 py-1 bg-emerald-500/10 rounded-full">
                            <TrendingUp size={14} /> +12.5% vs Last Period
                        </span>
                    </div>
                    <div className="flex-1 w-full min-h-0">
                        <Line
                            data={{
                                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                                datasets: [{
                                    label: 'Surveys',
                                    data: [120, 420, 240, 890, 1100, 1500],
                                    borderColor: '#6366f1',
                                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                    tension: 0.4,
                                    fill: true,
                                    pointBackgroundColor: '#6366f1',
                                    pointBorderWidth: 4,
                                    pointRadius: 6,
                                }]
                            }}
                            options={{
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, border: { display: false }, ticks: { color: '#64748b' } },
                                    x: { grid: { display: false }, ticks: { color: '#64748b' } }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="glass card flex flex-col h-[350px] lg:h-[380px]">
                    <h3 className="text-lg lg:text-xl font-black mb-4 text-white">Target Status</h3>
                    <div className="flex-1 relative min-h-[140px] mb-4">
                        <Doughnut
                            data={{
                                labels: ['Verified', 'Pending'],
                                datasets: [{
                                    data: [85, 15],
                                    backgroundColor: ['#6366f1', 'rgba(255, 255, 255, 0.05)'],
                                    borderWidth: 0,
                                    hoverOffset: 10
                                }]
                            }}
                            options={{ maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } }}
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <p className="text-3xl lg:text-5xl font-black text-white">85%</p>
                            <p className="text-[10px] lg:text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Achieved</p>
                        </div>
                    </div>
                    <div className="mt-auto space-y-2 lg:space-y-4">
                        <div className="flex justify-between items-center p-3 lg:p-4 bg-white/5 rounded-2xl">
                            <span className="text-xs lg:text-sm font-bold text-slate-400">Total Households</span>
                            <span className="text-sm lg:text-base font-black text-white">12,480</span>
                        </div>
                        <div className="flex justify-between items-center p-3 lg:p-4 bg-indigo-600/20 border border-indigo-600/30 rounded-2xl">
                            <span className="text-xs lg:text-sm font-bold text-indigo-400">Verified Voters</span>
                            <span className="text-sm lg:text-base font-black text-indigo-400">45,920</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
