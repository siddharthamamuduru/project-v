import React, { useState } from 'react';
import { Search, MapPin, MoreVertical, X, User, Users, UserPlus, Edit3, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const MlaList = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const storageKey = `digitalv_mlas_${user?.id}`;

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [selectedMla, setSelectedMla] = useState(null);
    const [mlas, setMlas] = useState(() => {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : [
            { id: 'MLA-001', name: 'Rajesh Sharma', constituency: 'Penamaluru', clusters: 12, status: 'Active' },
            { id: 'MLA-002', name: 'Srinivas Rao', constituency: 'Vijayawada East', clusters: 8, status: 'Active' },
            { id: 'MLA-003', name: 'Kiran Kumar', constituency: 'Gannavaram', clusters: 15, status: 'Active' },
        ];
    });

    React.useEffect(() => {
        if (user) {
            localStorage.setItem(storageKey, JSON.stringify(mlas));
        }
    }, [mlas, user, storageKey]);

    const [newMla, setNewMla] = useState({ name: '', constituency: '', clusters: '' });
    const [editMla, setEditMla] = useState({ name: '', constituency: '', clusters: '' });

    const handleAppoint = (e) => {
        e.preventDefault();
        const id = `MLA-${Math.floor(100 + Math.random() * 900)}`;
        setMlas([...mlas, { ...newMla, id, status: 'Active' }]);
        setNewMla({ name: '', constituency: '', clusters: '' });
        setShowAddModal(false);
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        setMlas(mlas.map(m => m.id === selectedMla.id ? { ...m, ...editMla } : m));
        setShowEditModal(false);
        setOpenMenuId(null);
    };

    const handleRemove = (id) => {
        setMlas(mlas.filter(m => m.id !== id));
        setOpenMenuId(null);
    };

    const openEdit = (mla) => {
        setSelectedMla(mla);
        setEditMla({ name: mla.name, constituency: mla.constituency, clusters: mla.clusters });
        setShowEditModal(true);
        setOpenMenuId(null);
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 relative" onClick={() => setOpenMenuId(null)}>
            <header className="flex justify-between items-end mb-12">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight text-white mb-2">MLA Management</h2>
                    <p className="text-lg text-slate-400 font-medium">Managing Members of Legislative Assembly and their constituencies.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/30 transition-all active:scale-95"
                >
                    <UserPlus size={18} /> Add New MLA
                </button>
            </header>

            <div className="glass rounded-[32px] overflow-hidden">
                <div className="p-8 border-b border-white/5 bg-white/5">
                    <div className="relative group">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search MLAs..."
                            className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5">
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">MLA ID</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">MLA Name</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Constituency</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Assigned Clusters</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {mlas.map((mla) => (
                                <tr key={mla.id} className="hover:bg-white/[0.03] transition-colors group">
                                    <td className="px-8 py-6">
                                        <button
                                            onClick={() => navigate('/', { state: { selectedView: 'MLA', selectedMla: mla } })}
                                            className="font-black text-indigo-400 tracking-tighter text-lg underline decoration-indigo-400/30 underline-offset-4 hover:text-indigo-300 transition-colors"
                                        >
                                            {mla.id}
                                        </button>
                                    </td>
                                    <td className="px-8 py-6">
                                        <button 
                                            onClick={() => navigate('/', { state: { selectedView: 'MLA', selectedMla: mla } })}
                                            className="flex items-center gap-4 hover:opacity-80 transition-all text-left"
                                        >
                                            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-500">
                                                <User size={20} />
                                            </div>
                                            <span className="font-black text-white hover:text-indigo-400 transition-colors">{mla.name}</span>
                                        </button>
                                    </td>
                                    <td className="px-8 py-6 text-slate-400 font-bold">{mla.constituency}</td>
                                    <td className="px-8 py-6 text-white font-black">{mla.clusters}</td>
                                    <td className="px-8 py-6">
                                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                                            {mla.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right relative">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenMenuId(openMenuId === mla.id ? null : mla.id);
                                            }}
                                            className="p-2.5 rounded-xl hover:bg-white/10 text-slate-500 hover:text-white transition-all shadow-sm active:scale-90"
                                        >
                                            <MoreVertical size={20} />
                                        </button>

                                        {openMenuId === mla.id && (
                                            <div className="absolute right-8 top-16 w-56 glass rounded-2xl shadow-2xl border border-white/20 z-[60] overflow-hidden animate-in fade-in zoom-in duration-200">
                                                <div className="p-2 space-y-1">
                                                    <button
                                                        onClick={() => openEdit(mla)}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white rounded-xl transition-all"
                                                    >
                                                        <Edit3 size={16} />
                                                        <span>Edit Details</span>
                                                    </button>
                                                    <button
                                                        onClick={() => navigate('/', { state: { selectedView: 'MLA', selectedMla: mla } })}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white rounded-xl transition-all"
                                                    >
                                                        <Eye size={16} />
                                                        <span>View Dashboard</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[40px] p-10 relative overflow-hidden shadow-2xl border-white/20">
                        <button onClick={() => setShowAddModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                        <div className="mb-8">
                            <h3 className="text-3xl font-black text-white tracking-tight mb-2">Add New MLA</h3>
                            <p className="text-slate-400 font-medium text-sm">Registering a new Member of Legislative Assembly.</p>
                        </div>
                        <form onSubmit={handleAppoint} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">MLA Name</label>
                                <input required type="text" placeholder="Enter full name..." value={newMla.name} onChange={(e) => setNewMla({ ...newMla, name: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Constituency</label>
                                <input required type="text" placeholder="e.g. Penamaluru..." value={newMla.constituency} onChange={(e) => setNewMla({ ...newMla, constituency: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Clusters</label>
                                <input required type="number" placeholder="Number of clusters..." value={newMla.clusters} onChange={(e) => setNewMla({ ...newMla, clusters: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black transition-all border border-white/5">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/30 transition-all">Confirm Details</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[40px] p-10 relative overflow-hidden shadow-2xl border-white/20">
                        <button onClick={() => setShowEditModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                        <div className="mb-8">
                            <h3 className="text-3xl font-black text-white tracking-tight mb-2">Edit MLA Details</h3>
                            <p className="text-slate-400 font-medium text-sm">Modifying details for {selectedMla?.id}.</p>
                        </div>
                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">MLA Name</label>
                                <input required type="text" value={editMla.name} onChange={(e) => setEditMla({ ...editMla, name: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Constituency</label>
                                <input required type="text" value={editMla.constituency} onChange={(e) => setEditMla({ ...editMla, constituency: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Clusters</label>
                                <input required type="number" value={editMla.clusters} onChange={(e) => setEditMla({ ...editMla, clusters: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold" />
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button type="button" onClick={() => {
                                    if (window.confirm('Are you sure you want to remove this MLA?')) {
                                        handleRemove(selectedMla.id);
                                        setShowEditModal(false);
                                    }
                                }} className="px-6 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl font-black transition-all border border-red-500/20 flex items-center gap-2">
                                    <X size={18} /> Delete
                                </button>
                                <div className="flex-1 flex gap-4">
                                    <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black transition-all border border-white/5">Cancel</button>
                                    <button type="submit" className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/30 transition-all">Save Changes</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MlaList;
