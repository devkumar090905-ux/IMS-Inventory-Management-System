import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { History, ShoppingCart, RotateCcw, Calendar, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const OrderHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedDate, setExpandedDate] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchHistory();
    }, []);

    const toggleDate = (date) => {
        setExpandedDate(expandedDate === date ? null : date);
    };

    const fetchHistory = async () => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            const res = await axios.get(`${API_BASE_URL}/dashboard/order-history`, config);
            setHistory(res.data);
        } catch (err) {
            console.error('Error fetching order history', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    // Group history by date for easier rendering
    const groupedHistory = history.reduce((acc, item) => {
        if (!acc[item.date]) {
            acc[item.date] = {
                date: item.date,
                orders: 0,
                returns: 0,
                items: []
            };
        }
        acc[item.date].orders += item.orders;
        acc[item.date].returns += item.returns;
        acc[item.date].items.push(item);
        return acc;
    }, {});

    const sortedDates = Object.values(groupedHistory).sort((a, b) => new Date(b.date) - new Date(a.date));

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <History className="w-8 h-8 text-indigo-600" />
                    Daily Order History
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <ShoppingCart className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Orders</div>
                        <div className="text-2xl font-bold text-slate-900">{history.reduce((acc, curr) => acc + curr.orders, 0)}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
                        <RotateCcw className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Returns</div>
                        <div className="text-2xl font-bold text-slate-900">{history.reduce((acc, curr) => acc + curr.returns, 0)}</div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="divide-y divide-slate-100">
                    {sortedDates.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 italic">No history data available.</div>
                    ) : (
                        sortedDates.map((dayGroup) => (
                            <div key={dayGroup.date} className="group">
                                <button
                                    onClick={() => toggleDate(dayGroup.date)}
                                    className="w-full flex items-center justify-between p-4 sm:p-6 bg-slate-50 hover:bg-white transition-colors text-left"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-full transition-colors ${expandedDate === dayGroup.date ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-slate-400 group-hover:text-indigo-500'}`}>
                                            <Calendar className="w-5 h-5" />
                                        </div>
                                        <h3 className="font-bold text-slate-900 text-lg">
                                            {new Date(dayGroup.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="text-right hidden sm:block">
                                            <div className="text-lg font-bold">
                                                <span className="text-indigo-600">{dayGroup.orders} Orders</span>
                                                <span className="mx-2 text-slate-300">|</span>
                                                <span className="text-orange-600">{dayGroup.returns} Returns</span>
                                            </div>
                                        </div>
                                        {/* Mobile view for stats (stacked below or smaller? User asked for Right Side, usually implies desktop. On mobile, flex-col might be better, but let's stick to user request for now. I'll add a mobile hidden class for the big one and maybe keep a small one or just allow it to wrap/hide.) 
                                            Actually, space might be tight on mobile. Let's make it responsive.
                                        */}
                                        <div className="sm:hidden text-sm font-semibold text-slate-500">
                                            {dayGroup.orders} / {dayGroup.returns}
                                        </div>

                                        <div className={`transform transition-transform duration-200 ${expandedDate === dayGroup.date ? 'rotate-180' : ''}`}>
                                            <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                </button>

                                {expandedDate === dayGroup.date && (
                                    <div className="bg-white border-t border-slate-100 animate-in slide-in-from-top-2 duration-200">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-slate-50/50 text-xs uppercase text-slate-500 font-semibold">
                                                    <tr>
                                                        <th className="px-6 py-3 pl-16">Product</th>
                                                        <th className="px-6 py-3 text-center">Orders</th>
                                                        <th className="px-6 py-3 text-center">Returns</th>
                                                        <th className="px-6 py-3 text-center">Net</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-50">
                                                    {dayGroup.items.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                                            <td className="px-6 py-3 pl-16 font-medium text-slate-700">
                                                                {item.productName || 'Unknown Product'}
                                                            </td>
                                                            <td className="px-6 py-3 text-center">
                                                                <span className="inline-block min-w-[2rem] py-0.5 px-2 bg-indigo-50 text-indigo-700 rounded-md font-bold text-xs">
                                                                    {item.orders}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-3 text-center">
                                                                <span className="inline-block min-w-[2rem] py-0.5 px-2 bg-orange-50 text-orange-700 rounded-md font-bold text-xs">
                                                                    {item.returns}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-3 text-center">
                                                                <span className={`font-bold text-sm ${item.orders - item.returns > 0 ? 'text-emerald-600' : 'text-slate-500'}`}>
                                                                    {item.orders - item.returns}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderHistory;
