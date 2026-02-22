import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import {
    Building2, Users, Key, AlertCircle, Activity, Globe
} from 'lucide-react';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [data, setData] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Fetch dashboard data
        const fetchDashboard = async () => {
            try {
                const response = await api.get('/analytics/overview');
                setData(response.data.data);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            }
        };

        // In a real app, un-comment this
        // fetchDashboard();

        // Mock data for demo
        setData({
            totalRequests: 12543,
            avgLatency: 45,
            errorRate: 0.12,
            activeServices: 4,
            chartData: [
                { name: '00:00', requests: 400 },
                { name: '04:00', requests: 300 },
                { name: '08:00', requests: 1200 },
                { name: '12:00', requests: 2500 },
                { name: '16:00', requests: 2100 },
                { name: '20:00', requests: 800 },
            ]
        });
    }, []);

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50">
            {/* Navbar */}
            <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex justify-between items-center fixed w-full top-0 z-50">
                <div className="flex items-center space-x-3">
                    <Globe className="w-8 h-8 text-primary-600" />
                    <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">GateHub</span>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 font-bold">
                            {user.firstName[0]}
                        </div>
                        <span className="font-medium">{user.firstName} {user.lastName}</span>
                    </div>
                    <button
                        onClick={logout}
                        className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-24 px-6 pb-12 max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-2">Dashboard Overview</h1>
                    <p className="text-slate-500 dark:text-slate-400">Welcome back! Here's what's happening today.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        title="Total Requests"
                        value={data?.totalRequests.toLocaleString()}
                        icon={<Activity className="text-blue-500" />}
                        change="+12.5%"
                        isPositive={true}
                    />
                    <StatCard
                        title="Avg Latency"
                        value={`${data?.avgLatency}ms`}
                        icon={<Activity className="text-green-500" />}
                        change="-5ms"
                        isPositive={true}
                    />
                    <StatCard
                        title="Error Rate"
                        value={`${data?.errorRate}%`}
                        icon={<AlertCircle className="text-red-500" />}
                        change="+0.02%"
                        isPositive={false}
                    />
                    <StatCard
                        title="Active Services"
                        value={data?.activeServices}
                        icon={<Building2 className="text-purple-500" />}
                        change="+1"
                        isPositive={true}
                    />

                </div>

                {/* Chart Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold mb-6">Traffic Analysis (24h)</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Bar dataKey="requests" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <ActionButton
                                label="Create New Service"
                                icon={<Building2 size={18} />}
                                onClick={() => navigate('/services/new')}
                            />
                            <ActionButton
                                label="Generate API Key"
                                icon={<Key size={18} />}
                                onClick={() => navigate('/api-keys/new')}
                            />
                            <ActionButton
                                label="Invite Team Member"
                                icon={<Users size={18} />}
                                onClick={() => navigate('/team/invite')}
                            />
                        </div>

                        <div className="mt-8">
                            <h3 className="text-lg font-semibold mb-4">System Status</h3>
                            <div className="flex items-center space-x-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                <span>All Systems Operational</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StatCard({ title, value, icon, change, isPositive }: any) {
    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
                    <h3 className="text-2xl font-bold mt-1">{value}</h3>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    {icon}
                </div>
            </div>
            <div className={`text-xs font-medium flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <span>{change}</span>
                <span className="ml-1 text-slate-400">vs last period</span>
            </div>
        </div>
    );
}

function ActionButton({ label, icon, onClick }: any) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 transition-all group"
        >
            <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-200 font-medium">
                {icon}
                <span>{label}</span>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                →
            </div>
        </button>
    );
}
