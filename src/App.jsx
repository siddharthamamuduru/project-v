import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AgentList from './pages/AgentList';
import VoterList from './pages/VoterList';
import ClusterList from './pages/ClusterList';
import WardInchargeList from './pages/WardInchargeList';
import UnitInchargeList from './pages/UnitInchargeList';
import VoterSurvey from './pages/VoterSurvey';
import MapView from './pages/MapView';
import MlaList from './pages/MlaList';
import MobileNav from './components/MobileNav';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <div className="flex min-h-screen bg-slate-950">
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route
                            path="/*"
                            element={
                                <ProtectedRoute>
                                    <div className="flex w-full min-h-screen">
                                        <Sidebar />
                                        <main className="flex-1 p-4 lg:p-8 lg:ml-72 pb-24 lg:pb-8 overflow-auto">
                                            <Routes>
                                                <Route path="/" element={<Dashboard />} />
                                                <Route path="/mlas" element={<MlaList />} />
                                                <Route path="/clusters" element={<ClusterList />} />
                                                <Route path="/wards" element={<WardInchargeList />} />
                                                <Route path="/units" element={<UnitInchargeList />} />
                                                <Route path="/agents" element={<AgentList />} />
                                                <Route path="/voters" element={<VoterList />} />
                                                <Route path="/survey" element={<VoterSurvey />} />
                                                <Route path="/map-view" element={<MapView />} />
                                                <Route path="*" element={<Navigate to="/" />} />
                                            </Routes>
                                        </main>
                                        <MobileNav />
                                    </div>
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
};

export default App;
