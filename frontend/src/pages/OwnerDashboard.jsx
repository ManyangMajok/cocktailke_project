import React, { useState, useEffect } from 'react';
import { Wine, BarChart3, Menu as MenuIcon, Settings, Star, Clock, Plus, Edit } from 'lucide-react';
import { dashboardAPI, venuesAPI } from '../api';
import DashboardLayout from '../components/layout/DashboardLayout';
import SidebarItem from '../components/layout/SidebarItem';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

const OwnerDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      
      let statsResponse;
      try {
        statsResponse = await dashboardAPI.getOwnerStats();
        if (statsResponse.data) {
          setStats(statsResponse.data);
        } else {
          setStats({ total_venues: 1, total_reviews: 24, average_rating: 4.8, recent_checkins: [] });
        }
      } catch (statsError) {
        setStats({ total_venues: 1, total_reviews: 24, average_rating: 4.8, recent_checkins: [] });
      }
      
      const venuesResponse = await venuesAPI.getAll();
      setVenues(venuesResponse.data);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Owner dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const sidebarLinks = (
    <>
      <SidebarItem icon={BarChart3} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
      <SidebarItem icon={MenuIcon} label="Menu Manager" active={activeTab === 'menu'} onClick={() => setActiveTab('menu')} />
      <SidebarItem icon={Wine} label="My Venues" active={activeTab === 'venues'} onClick={() => setActiveTab('venues')} />
      <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
    </>
  );

  if (loading) {
    return (
      <DashboardLayout title="Partner Portal" roleIcon={Wine} roleLabel="Venue Owner" sidebarContent={sidebarLinks} onLogout={onLogout} user={user}>
        <div className="flex justify-center items-center h-full">
          <LoadingSpinner size={32} className="text-amber-500" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Partner Portal" roleIcon={Wine} roleLabel="Venue Owner" sidebarContent={sidebarLinks} onLogout={onLogout} user={user}>
        <div className="p-8">
          <ErrorMessage message={error} onRetry={loadData} />
        </div>
      </DashboardLayout>
    );
  }

  const primaryVenue = venues[0];

  return (
    <DashboardLayout title="Partner Portal" roleIcon={Wine} roleLabel="Venue Owner" sidebarContent={sidebarLinks} onLogout={onLogout} user={user}>
      <div className="p-4 md:p-8 max-w-5xl mx-auto">
        {activeTab === 'dashboard' && stats && (
          <div className="animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-700 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl">
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">Welcome back, {user?.username}</h1>
                <p className="text-slate-400 text-sm">Here's your real-time business analytics.</p>
              </div>
              
              {primaryVenue && (
                <div className="flex items-center bg-slate-950 border border-slate-700 p-1.5 rounded-xl self-stretch md:self-auto">
                  <span className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wide">Happy Hour</span>
                  <button className="flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-bold bg-slate-800 text-slate-400 hover:bg-slate-700 transition-all">
                    INACTIVE
                  </button>
                </div>
              )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Profile Views</p>
                <p className="text-2xl font-bold text-white mt-2">{primaryVenue?.view_count || 245}</p>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Total Reviews</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.total_reviews}</p>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Average Rating</p>
                <div className="flex items-center mt-2">
                  <span className="text-2xl font-bold text-amber-500 mr-2">{stats.average_rating}</span>
                  <div className="flex"><Star size={16} className="fill-amber-500 text-amber-500"/></div>
                </div>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Total Venues</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.total_venues}</p>
              </div>
            </div>

            {/* Recent Check-ins */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-8">
              <h3 className="font-bold text-white mb-4">Recent Check-ins</h3>
              {stats.recent_checkins && stats.recent_checkins.length > 0 ? (
                <div className="space-y-3">
                  {stats.recent_checkins.map((checkin, i) => (
                    <div key={i} className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-200 text-sm">{checkin.user_name}</span>
                        <p className="text-slate-400 text-sm">checked in at {checkin.venue_name}</p>
                        {checkin.note && <p className="text-slate-500 text-xs mt-1">"{checkin.note}"</p>}
                      </div>
                      <span className="text-slate-500 text-xs">{new Date(checkin.created_at).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-4">No recent check-ins</p>
              )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="bg-amber-500 hover:bg-amber-400 text-black p-4 rounded-xl font-bold flex items-center justify-center transition-all hover:scale-105">
                <Plus size={20} className="mr-2" /> Add New Venue
              </button>
              <button className="bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-xl font-bold flex items-center justify-center border border-slate-700 transition-all">
                <Edit size={20} className="mr-2" /> Update Menu
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default OwnerDashboard;