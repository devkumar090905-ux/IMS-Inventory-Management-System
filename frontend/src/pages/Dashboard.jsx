import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import {
    LayoutDashboard,
    TrendingUp,
    RotateCcw,
    DollarSign,
    Timer,
    AlertTriangle,
    CheckCircle2,
    Loader2,
    ChevronDown,
    ChevronRight,
    BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedRow, setExpandedRow] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        const fetchStats = async () => {
            const config = { headers: { 'x-auth-token': user.token } };
            try {
                const res = await axios.get(`${API_BASE_URL}/dashboard/stats`, config);
                setStats(res.data);
            } catch (err) {
                console.error('Error fetching dashboard stats', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user.token]);

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    const cards = [
        { title: 'Total Inventory Value', value: `₹${stats.totalValue.toLocaleString()}`, icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { title: 'Sales (30 Days)', value: stats.totalRecentSales, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { title: 'Returns (30 Days)', value: stats.totalRecentReturns, icon: RotateCcw, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <LayoutDashboard className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                    Analytics Dashboard
                </h1>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {cards.map((card, i) => (
                    <div key={i} className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                        <div className={`p-3 sm:p-4 rounded-xl ${card.bg}`}>
                            <card.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${card.color}`} />
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm font-medium text-slate-500">{card.title}</p>
                            <p className="text-xl sm:text-2xl font-bold text-slate-900">{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Depletion Forecast Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center gap-2">
                    <Timer className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800">Stock Depletion Forecast</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Product Name</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Current Stock</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Avg. Daily Sales</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base text-center">Returns</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Days Remaining</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {stats.forecast
                                .filter(item => item.type === 'combo' || item.name.toLowerCase().includes('combo'))
                                .map((item, idx) => (
                                    <React.Fragment key={idx}>
                                        <tr
                                            className={`hover:bg-slate-50 transition cursor-pointer ${expandedRow === item.id ? 'bg-indigo-50/50' : ''}`}
                                            onClick={() => setExpandedRow(expandedRow === item.id ? null : item.id)}
                                        >
                                            <td className="px-6 py-4 font-bold text-slate-800">
                                                <div className="flex items-center gap-2">
                                                    {expandedRow === item.id ? <ChevronDown className="w-4 h-4 text-indigo-600" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                                                    {item.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-slate-600">{item.stock}</td>
                                            <td className="px-6 py-4 text-slate-500">{item.avgDailySales}</td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-1 text-orange-600 font-bold bg-orange-50/50 py-1 rounded-lg">
                                                    <RotateCcw className="w-3 h-3" />
                                                    {item.totalReturns || 0}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-indigo-600">
                                                {item.daysRemaining === 'N/A' ? '--' : `${item.daysRemaining} days`}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {item.status === 'Critical' && <AlertTriangle className="w-4 h-4 text-orange-500" />}
                                                    {item.status === 'Healthy' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                                    {item.status === 'Out of Stock' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                                    <span className={`text-xs font-bold px-2 py-1 rounded shadow-sm ${item.status === 'Critical' ? 'bg-orange-50 text-orange-600' :
                                                        item.status === 'Healthy' ? 'bg-emerald-50 text-emerald-600' :
                                                            'bg-red-50 text-red-600'
                                                        }`}>
                                                        {item.status}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                        {expandedRow === item.id && (
                                            <tr className="bg-slate-50/50">
                                                <td colSpan="5" className="px-12 py-4 border-l-4 border-indigo-500">
                                                    <div className="space-y-3">
                                                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                                            <BookOpen className="w-3 h-3" />
                                                            Combo Constituents
                                                        </p>
                                                        {item.bundleItems && item.bundleItems.length > 0 ? (
                                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                                {item.bundleItems.map((subItem, sIdx) => (
                                                                    <div key={sIdx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                                                        <p className="text-sm font-bold text-slate-800 truncate">{subItem.name}</p>
                                                                        <div className="flex justify-between items-center mt-1">
                                                                            <span className="text-xs text-slate-500">Current Stock:</span>
                                                                            <span className={`text-xs font-bold ${subItem.stock < 10 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                                                {subItem.stock}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-slate-400 italic">No constituent items found. (Try restarting the backend server)</p>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-indigo-600 p-8 rounded-3xl text-white flex justify-between items-center shadow-xl shadow-indigo-100">
                <div className="space-y-2">
                    <h3 className="text-2xl font-bold">In-depth Inventory Analysis</h3>
                    <p className="text-indigo-100 max-w-md">Forecasting is based on your last 30 days of sales activity. Real-time depletion alerts will appear when stock reaches critical levels.</p>
                </div>
                <TrendingUp className="w-20 h-20 text-white/20" />
            </div>
        </div>
    );
};

export default Dashboard;
