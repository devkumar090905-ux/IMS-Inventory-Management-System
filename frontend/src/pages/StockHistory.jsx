import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { History, Calendar, User, Package, Hash, Loader2, Edit, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const StockHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [editFormData, setEditFormData] = useState({ productName: '', quantity: 0, type: '', invoice: '' });
    const { user } = useAuth();

    const fetchHistory = async () => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            const res = await axios.get(`${API_BASE_URL}/products/stock-history`, config);
            setHistory(res.data);
        } catch (err) {
            console.error('Error fetching stock history', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [user.token]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this history entry?')) return;
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.delete(`${API_BASE_URL}/products/stock-history/${id}`, config);
            fetchHistory();
        } catch (err) {
            console.error('Error deleting history entry', err);
            alert('Failed to delete history entry');
        }
    };

    const handleEdit = (entry) => {
        setEditingEntry(entry);
        setEditFormData({
            productName: entry.productName,
            quantity: entry.quantity,
            type: entry.type,
            invoice: entry.invoice
        });
        setShowEditModal(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.put(`${API_BASE_URL}/products/stock-history/${editingEntry._id}`, editFormData, config);
            setShowEditModal(false);
            fetchHistory();
        } catch (err) {
            console.error('Error updating history entry', err);
            alert('Failed to update history entry');
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    const isSuperAdmin = user.role === 'superadmin';

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <History className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                    Stock Entry History
                </h1>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[900px]">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-600">Date & Time</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Admin</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Product</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Action</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Invoice</th>
                                {isSuperAdmin && <th className="px-6 py-4 font-bold text-slate-600 text-center">Manage</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan={isSuperAdmin ? "6" : "5"} className="px-6 py-10 text-center text-slate-500">No history entries found.</td>
                                </tr>
                            ) : (
                                history.map(entry => (
                                    <tr key={entry._id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-slate-400" />
                                                {new Date(entry.date).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 font-medium text-slate-800">
                                                <User className="w-4 h-4 text-indigo-400" />
                                                {entry.adminName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 font-bold text-slate-700">
                                                <Package className="w-4 h-4 text-slate-400" />
                                                {entry.productName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${entry.type === 'New Product' ? 'bg-blue-50 text-blue-600' :
                                                entry.type === 'Stock Addition' ? 'bg-emerald-50 text-emerald-600' :
                                                    'bg-red-50 text-red-600'
                                                }`}>
                                                {entry.type === 'New Product' ? 'New Product' :
                                                    entry.type === 'Stock Addition' ? `+${entry.quantity} Stock` :
                                                        `-${entry.quantity} Stock`}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            <div className="flex items-center gap-2">
                                                <Hash className="w-4 h-4 text-slate-300" />
                                                {entry.invoice}
                                            </div>
                                        </td>
                                        {isSuperAdmin && (
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => handleEdit(entry)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(entry._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {showEditModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
                            <button onClick={() => setShowEditModal(false)} className="absolute right-6 top-6 text-slate-400 hover:text-slate-600 transition">
                                <X className="w-6 h-6" />
                            </button>
                            <h2 className="text-2xl font-bold mb-6 text-slate-900">Edit History Entry</h2>
                            <form onSubmit={handleEditSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Product Name</label>
                                    <input
                                        type="text" required
                                        value={editFormData.productName} onChange={(e) => setEditFormData({ ...editFormData, productName: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Quantity</label>
                                        <input
                                            type="number" required
                                            value={editFormData.quantity} onChange={(e) => setEditFormData({ ...editFormData, quantity: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Type</label>
                                        <select
                                            value={editFormData.type} onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                        >
                                            <option value="New Product">New Product</option>
                                            <option value="Stock Addition">Stock Addition</option>
                                            <option value="Stock Subtraction">Stock Subtraction</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Invoice</label>
                                    <input
                                        type="text"
                                        value={editFormData.invoice} onChange={(e) => setEditFormData({ ...editFormData, invoice: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                                    <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">Update Entry</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StockHistory;
