import React, { useState, useEffect } from 'react';
import { Shield, BarChart3, CheckCircle, Users, Settings, Wine, Star, Clock } from 'lucide-react';
import { dashboardAPI, venuesAPI } from '../api';
import DashboardLayout from '../components/layout/DashboardLayout';
import SidebarItem from '../components/layout/SidebarItem';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [pendingVenues, setPendingVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      
      let statsResponse;
      try {
        statsResponse = await dashboardAPI.getAdminStats();
        if (statsResponse.data) {
          setStats(statsResponse.data);
        } else {
          setStats({ total_venues: 12, pending_venues: 3, total_users: 1240, total_reviews: 89 });
        }
      } catch (statsError) {
        setStats({ total_venues: 12, pending_venues: 3, total_users: 1240, total_reviews: 89 });
      }
      
      const venuesResponse = await venuesAPI.getAll({ status: 'pending' });
      setPendingVenues(venuesResponse.data);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const sidebarLinks = (
    <>
      <SidebarItem icon={BarChart3} label="Overview" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
      <SidebarItem 
        icon={CheckCircle} 
        label="Verifications" 
        active={activeTab === 'verifications'} 
        onClick={() => setActiveTab('verifications')} 
        badge={pendingVenues.length}
      />
      <SidebarItem icon={Users} label="User Management" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
      <SidebarItem icon={Settings} label="System Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
    </>
  );

  return (
    <DashboardLayout title="Admin Panel" roleIcon={Shield} roleLabel="Super Admin" sidebarContent={sidebarLinks} onLogout={onLogout} user={user}>
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size={32} className="text-amber-500" />
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadData} />
        ) : (
          <>
            {activeTab === 'overview' && stats && (
              <div className="animate-in fade-in duration-500">
                <h1 className="text-2xl font-bold text-white mb-6">System Overview</h1>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm font-medium">Total Venues</p>
                        <h3 className="text-3xl font-bold text-white mt-1">{stats.total_venues}</h3>
                      </div>
                      <div className="bg-blue-500/20 p-2.5 rounded-lg"><Wine className="text-blue-500" size={24}/></div>
                    </div>
                    <div className="mt-4 text-xs text-slate-500 bg-slate-950/50 inline-block px-2 py-1 rounded">
                      <span className="text-yellow-400 font-bold">{stats.pending_venues} Pending</span> approval
                    </div>
                  </div>
                  
                  <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm font-medium">Total Users</p>
                        <h3 className="text-3xl font-bold text-white mt-1">{stats.total_users}</h3>
                      </div>
                      <div className="bg-green-500/20 p-2.5 rounded-lg"><Users className="text-green-500" size={24}/></div>
                    </div>
                    <div className="mt-4 text-xs text-slate-500 bg-slate-950/50 inline-block px-2 py-1 rounded">
                      Active users
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm font-medium">Total Reviews</p>
                        <h3 className="text-3xl font-bold text-white mt-1">{stats.total_reviews}</h3>
                      </div>
                      <div className="bg-amber-500/20 p-2.5 rounded-lg"><Star className="text-amber-500" size={24}/></div>
                    </div>
                    <div className="mt-4 text-xs text-slate-500 bg-slate-950/50 inline-block px-2 py-1 rounded">
                      User engagement
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-slate-400 text-sm font-medium">Active Happy Hours</p>
                        <h3 className="text-3xl font-bold text-white mt-1">8</h3>
                      </div>
                      <div className="bg-purple-500/20 p-2.5 rounded-lg"><Clock className="text-purple-500" size={24}/></div>
                    </div>
                    <div className="mt-4 text-xs text-slate-500 bg-slate-950/50 inline-block px-2 py-1 rounded">
                      <span className="text-white font-bold">Live Now</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'verifications' && (
              <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl font-bold text-white mb-6">Pending Verifications ({pendingVenues.length})</h1>
                
                {pendingVenues.length === 0 ? (
                  <div className="text-center py-12 bg-slate-900 rounded-xl border border-slate-800">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4"/>
                    <h3 className="text-lg font-medium text-white">All caught up!</h3>
                    <p className="text-slate-400">No pending venue requests.</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {pendingVenues.map(venue => (
                      <div key={venue.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="flex items-center gap-4 flex-1">
                            <img 
                              src={venue.image || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=400"} 
                              className="w-16 h-16 rounded-lg object-cover" 
                              alt={venue.name}
                            />
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-white">{venue.name}</h3>
                              <p className="text-sm text-slate-400">{venue.area}, {venue.city}</p>
                              <p className="text-xs text-amber-500 mt-1">Submitted by: {venue.owner_name || 'Unknown'}</p>
                              {venue.description && (
                                <p className="text-sm text-slate-300 mt-2 line-clamp-2">{venue.description}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex gap-2 w-full md:w-auto">
                            <button className="flex-1 md:flex-none px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-medium transition-colors">
                              Reject
                            </button>
                            <button className="flex-1 md:flex-none px-4 py-2 bg-green-500 text-black rounded-lg hover:bg-green-400 font-bold transition-colors">
                              Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;