import React, { useState } from 'react';
import { Search, Layers, MoreVertical, X, UserPlus, Edit3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UnitInchargeList = () => {
    const { user } = useAuth();
    const storageKey = `digitalv_units_${user?.id}`;

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [units, setUnits] = useState(() => {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : [
            { id: 'UN-101', name: 'Unit A', incharge: 'B. Suresh', households: 450, status: 'Active' },
            { id: 'UN-102', name: 'Unit B', incharge: 'T. Anita', households: 380, status: 'Active' },
            { id: 'UN-103', name: 'Unit C', incharge: 'G. Rajesh', households: 520, status: 'Active' },
        ];
    });

    React.useEffect(() => {
        if (user) {
            localStorage.setItem(storageKey, JSON.stringify(units));
        }
    }, [units, user, storageKey]);

    const [newUnit, setNewUnit] = useState({ name: '', incharge: '', households: '' });
    const [editUnit, setEditUnit] = useState({ name: '', incharge: '', households: '' });

    const handleAppoint = (e) => {
        e.preventDefault();
        const id = `UN-${Math.floor(100 + Math.random() * 900)}`;
        setUnits([...units, { ...newUnit, id, status: 'Active' }]);
        setNewUnit({ name: '', incharge: '', households: '' });
        setShowAddModal(false);
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        setUnits(units.map(u => u.id === selectedUnit.id ? { ...u, ...editUnit } : u));
        setShowEditModal(false);
        setOpenMenuId(null);
    };

    const handleRemove = (id) => {
        setUnits(units.filter(u => u.id !== id));
        setOpenMenuId(null);
    };

    const openEdit = (unit) => {
        setSelectedUnit(unit);
        setEditUnit({ name: unit.name, incharge: unit.incharge, households: unit.households });
        setShowEditModal(true);
        setOpenMenuId(null);
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 relative" onClick={() => setOpenMenuId(null)}>
            <header className="flex justify-between items-end mb-12">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                        <span className="text-[10px] font-black text-purple-500 uppercase tracking-[0.3em]">Operational Unit</span>
                    </div>
                    <h2 className="text-4xl font-extrabold tracking-tight text-white mb-2">Unit Intelligence</h2>
                    <p className="text-lg text-slate-400 font-medium">Monitoring and managing unit-level incharges at the ground level.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black shadow-lg shadow-purple-500/30 transition-all active:scale-95"
                >
                    <UserPlus size={18} /> Appoint Unit Incharge
                </button>
            </header>

            <div className="glass rounded-[32px] overflow-hidden">
                <div className="p-8 border-b border-white/5 bg-white/5">
                    <div className="relative group">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search units by name or incharge..."
                            className="w-full bg-slate-950 border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5">
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Unit ID</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Unit Detail</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Incharge</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Households</th>
                                <th className="px-8 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {units.map((unit) => (
                                <tr key={unit.id} className="hover:bg-white/[0.03] transition-colors group">
                                    <td className="px-8 py-6 font-black text-purple-400 tracking-tighter text-lg underline decoration-purple-400/30 underline-offset-4">{unit.id}</td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                                                <Layers size={20} />
                                            </div>
                                            <span className="font-black text-white">{unit.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-slate-400 font-bold">{unit.incharge}</td>
                                    <td className="px-8 py-6 text-white font-black">{unit.households}</td>
                                    <td className="px-8 py-6">
                                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-500 border border-purple-500/20">
                                            {unit.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right relative">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenMenuId(openMenuId === unit.id ? null : unit.id);
                                            }}
                                            className="p-2.5 rounded-xl hover:bg-white/10 text-slate-500 hover:text-white transition-all shadow-sm active:scale-90"
                                        >
                                            <MoreVertical size={20} />
                                        </button>

                                        {openMenuId === unit.id && (
                                            <div className="absolute right-8 top-16 w-56 glass rounded-2xl shadow-2xl border border-white/20 z-[60] overflow-hidden animate-in fade-in zoom-in duration-200">
                                                <div className="p-2 space-y-1">
                                                    <button
                                                        onClick={() => openEdit(unit)}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white rounded-xl transition-all"
                                                    >
                                                        <Edit3 size={16} />
                                                        <span>Edit Unit Details</span>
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
                            <h3 className="text-3xl font-black text-white tracking-tight mb-2">Appoint Unit Incharge</h3>
                            <p className="text-slate-400 font-medium text-sm">Designating a new ground-level operational unit incharge.</p>
                        </div>
                        <form onSubmit={handleAppoint} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Incharge Name</label>
                                <input required type="text" placeholder="Enter full name..." value={newUnit.incharge} onChange={(e) => setNewUnit({ ...newUnit, incharge: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Unit Name/Number</label>
                                <input required type="text" placeholder="e.g. Unit A, Block 1..." value={newUnit.name} onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Household Coverage</label>
                                <input required type="number" placeholder="Number of households..." value={newUnit.households} onChange={(e) => setNewUnit({ ...newUnit, households: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-slate-700" />
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black transition-all border border-white/5">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black shadow-lg shadow-purple-500/30 transition-all">Confirm Appointment</button>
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
                            <h3 className="text-3xl font-black text-white tracking-tight mb-2">Edit Unit</h3>
                            <p className="text-slate-400 font-medium text-sm">Modifying operational details for {selectedUnit?.id}.</p>
                        </div>
                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Incharge Name</label>
                                <input required type="text" value={editUnit.incharge} onChange={(e) => setEditUnit({ ...editUnit, incharge: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Unit Name/Number</label>
                                <input required type="text" value={editUnit.name} onChange={(e) => setEditUnit({ ...editUnit, name: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Household Coverage</label>
                                <input required type="number" value={editUnit.households} onChange={(e) => setEditUnit({ ...editUnit, households: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold" />
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button type="button" onClick={() => {
                                    if (window.confirm('Are you sure you want to remove this unit incharge?')) {
                                        handleRemove(selectedUnit.id);
                                        setShowEditModal(false);
                                    }
                                }} className="px-6 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl font-black transition-all border border-red-500/20 flex items-center gap-2">
                                    <X size={18} /> Delete
                                </button>
                                <div className="flex-1 flex gap-4">
                                    <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black transition-all border border-white/5">Cancel</button>
                                    <button type="submit" className="flex-1 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black shadow-lg shadow-purple-500/30 transition-all">Save Changes</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UnitInchargeList;
