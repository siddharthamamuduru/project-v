import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, Tooltip } from 'react-leaflet';
import { Search, MapPin, Phone, User, Home, Shield, Loader2, MapPinned, FileText, X, Users } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: null, // Removed shadow to prevent "double icon" confusion
});

// Custom highlighted icon (Red) - without shadow
const highlightIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});

// Component to handle map view changes (zoom & center)
const MapHandler = ({ targetPos, zoomLevel }) => {
    const map = useMap();
    useEffect(() => {
        if (targetPos) {
            map.flyTo(targetPos, zoomLevel || 18, {
                animate: true,
                duration: 1.5
            });
        }
    }, [targetPos, zoomLevel, map]);
    return null;
};

// Fix for Leaflet initialization in dynamic containers
const InvalidateSize = () => {
    const map = useMap();
    useEffect(() => {
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 500);
        return () => clearTimeout(timer);
    }, [map]);
    return null;
};

const MapView = () => {
    const { user } = useAuth();
    const [surveys, setSurveys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredSurveys, setFilteredSurveys] = useState([]);
    const [selectedSurvey, setSelectedSurvey] = useState(null);
    const [mapCenter, setMapCenter] = useState([16.5062, 80.6480]);
    const markerRefs = useRef({});

    useEffect(() => {
        fetchSurveys();
    }, []);

    const fetchSurveys = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('voter_surveys')
                .select('*')
                .eq('mla_id', user.id);

            if (error) throw error;

            // Filter and cast coordinates strictly
            const validSurveys = (data || []).filter(s =>
                s.latitude !== null && s.longitude !== null &&
                !isNaN(parseFloat(s.latitude)) && !isNaN(parseFloat(s.longitude)) &&
                parseFloat(s.latitude) !== 0 && parseFloat(s.longitude) !== 0
            ).map(s => ({
                ...s,
                latitude: parseFloat(s.latitude),
                longitude: parseFloat(s.longitude)
            }));

            setSurveys(validSurveys);
            setFilteredSurveys(validSurveys);

            // Auto-center on average of captured data
            if (validSurveys.length > 0) {
                const avgLat = validSurveys.reduce((acc, s) => acc + s.latitude, 0) / validSurveys.length;
                const avgLng = validSurveys.reduce((acc, s) => acc + s.longitude, 0) / validSurveys.length;
                setMapCenter([avgLat, avgLng]);
            }
        } catch (error) {
            console.error('Error fetching surveys:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.trim() === '') {
            setFilteredSurveys(surveys);
            return;
        }

        const filtered = surveys.filter(s =>
            s.head_of_household?.toLowerCase().includes(query.toLowerCase()) ||
            s.voter_name?.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredSurveys(filtered);

        // ONLY auto-focus if there is exactly one result (high confidence)
        if (filtered.length === 1) {
            focusOnMarker(filtered[0]);
        }
    };

    const focusOnMarker = (survey) => {
        setSelectedSurvey(survey);
    };

    useEffect(() => {
        if (selectedSurvey && markerRefs.current[selectedSurvey.id]) {
            markerRefs.current[selectedSurvey.id].openPopup();
        }
    }, [selectedSurvey]);

    if (loading) {
        return (
            <div className="h-[calc(100vh-64px)] w-full flex flex-col items-center justify-center bg-slate-950">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full"></div>
                    <Loader2 size={64} className="text-indigo-500 animate-spin relative z-10" />
                </div>
                <p className="mt-6 text-slate-400 font-black tracking-widest uppercase animate-pulse">Synchronizing Geographical Data...</p>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-theme(spacing.32))] min-h-[600px] flex flex-col gap-6 animate-in fade-in duration-700">
            {/* Header / Stats row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">Geographical View</h2>
                    <p className="text-slate-400 font-medium mt-1 uppercase text-xs tracking-[0.2em]">Visualizing Survey Distribution</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="glass px-6 py-3 rounded-2xl border border-white/5 flex items-center gap-4">
                        <div className="flex items-center gap-2 pr-4 border-r border-white/10">
                            <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Active Survey Region</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-indigo-400">{surveys.length}</span>
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Houses Surveyed</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-h-0 flex flex-col glass rounded-[32px] border border-white/10 shadow-2xl overflow-hidden relative">
                {/* Search Bar Floating Overlay */}
                <div className="absolute top-6 left-6 right-6 z-[1000] flex items-center justify-center">
                    <div className="w-full max-w-2xl glass rounded-2xl p-1.5 flex items-center shadow-2xl border border-white/10 group focus-within:border-indigo-500/50 transition-all duration-500 bg-white shadow-xl">
                        <div className="p-3 bg-indigo-600 rounded-[14px] shadow-lg shadow-indigo-600/30">
                            <Search size={18} className="text-white" />
                        </div>
                        <input
                            type="text"
                            placeholder="Find household by name..."
                            value={searchQuery}
                            onChange={handleSearch}
                            className="flex-1 bg-transparent border-none text-slate-900 font-bold placeholder:text-slate-400 focus:outline-none focus:ring-0 py-2.5 px-4"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => { setSearchQuery(''); setFilteredSurveys(surveys); }}
                                className="p-2 text-slate-500 hover:text-white transition-colors mr-2"
                            >
                                <X size={18} />
                            </button>
                        )}
                        {searchQuery && filteredSurveys.length > 0 && (
                            <div className="mr-3 px-3 py-1 bg-indigo-600/20 rounded-lg text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
                                {filteredSurveys.length} Matches
                            </div>
                        )}
                    </div>

                    {/* Search Results Dropdown */}
                    {searchQuery && filteredSurveys.length > 0 && filteredSurveys.length > 1 && (
                        <div className="absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-[1001] max-h-64 overflow-y-auto animate-in slide-in-from-top-2 duration-300">
                            {filteredSurveys.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => {
                                        focusOnMarker(s);
                                        setSearchQuery(s.head_of_household);
                                        setFilteredSurveys([s]);
                                    }}
                                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-indigo-600/10 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                            <User size={16} />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-slate-900 font-bold">{s.head_of_household}</p>
                                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{s.house_number} • {s.address?.slice(0, 40)}...</p>
                                        </div>
                                    </div>
                                    <MapPin size={16} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Map Area */}
                <div className="flex-1 relative min-h-0 z-0">
                    <MapContainer
                        key={`${surveys.length}-${mapCenter[0]}`}
                        center={mapCenter}
                        zoom={15}
                        zoomControl={false}
                        attributionControl={true}
                        className="h-full w-full"
                        style={{ height: '100%', width: '100%', zIndex: 1 }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {surveys.map((survey) => (
                            <Marker
                                key={survey.id}
                                position={[survey.latitude, survey.longitude]}
                                icon={selectedSurvey?.id === survey.id ? highlightIcon : new L.Icon.Default()}
                                ref={(el) => (markerRefs.current[survey.id] = el)}
                                eventHandlers={{
                                    click: () => setSelectedSurvey(survey)
                                }}
                            >
                                <Tooltip
                                    permanent
                                    direction="top"
                                    offset={[0, -32]}
                                    className="custom-marker-tooltip"
                                >
                                    <span className="font-black text-[10px] uppercase tracking-wider text-slate-900 bg-white/90 px-2 py-1 rounded-md shadow-lg border border-slate-200 backdrop-blur-sm">
                                        {survey.head_of_household}
                                    </span>
                                </Tooltip>
                                <Popup minWidth={220} maxWidth={280} className="custom-leaflet-popup">
                                    <div className="p-3 space-y-3">
                                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-2">
                                            <div className="p-1.5 bg-indigo-500 rounded-lg text-white shadow-sm">
                                                <Home size={16} />
                                            </div>
                                            <div>
                                                <h4 className="font-black text-slate-900 text-sm leading-tight uppercase tracking-tight">{survey.head_of_household}</h4>
                                                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">House: {survey.house_number}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Phone size={12} className="text-indigo-400" />
                                                <span className="text-[11px] font-bold text-slate-600">{survey.mobile_number}</span>
                                            </div>
                                            <div className="flex items-start gap-2">
                                                <MapPin size={12} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                                                <span className="text-[10px] font-medium text-slate-500 leading-tight">{survey.address?.slice(0, 60)}...</span>
                                            </div>
                                        </div>

                                        <div className="pt-1">
                                            <div className="bg-indigo-50 rounded-lg p-2 flex items-center justify-between border border-indigo-100/50">
                                                <div className="flex items-center gap-1.5">
                                                    <Users size={12} className="text-indigo-500" />
                                                    <span className="text-[9px] text-indigo-700 font-black uppercase tracking-widest">Residents</span>
                                                </div>
                                                <span className="text-[10px] font-black text-indigo-700">{survey.family_members}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}

                        {/* Map Utilities */}
                        <MapHandler
                            targetPos={selectedSurvey ? [selectedSurvey.latitude, selectedSurvey.longitude] : null}
                            zoomLevel={19}
                        />
                        <InvalidateSize />
                        <ZoomControl position="topleft" />
                    </MapContainer>
                </div>

                {/* Legend Bottom Row (matching first image's footer vibe but in a card) */}
                <div className="bg-slate-950 p-6 border-t border-white/5 flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="h-4 w-4 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.5)] border-2 border-white/20"></div>
                            <span className="text-[11px] font-black text-white uppercase tracking-widest">Surveyed Markers</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-4 w-4 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)] border-2 border-white/20"></div>
                            <span className="text-[11px] font-black text-white uppercase tracking-widest">Selected Household</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] border-r border-white/10 pr-6">Population Insights</div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black text-white">{surveys.reduce((acc, curr) => acc + (parseInt(curr.family_members) || 0), 0)}</span>
                            <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Total Residents Reach</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MapView;
