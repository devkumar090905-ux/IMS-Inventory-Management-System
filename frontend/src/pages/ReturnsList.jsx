import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { History, Package, Clock, CheckCircle2, XCircle, Loader2, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ReturnsList = () => {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchReturns();
    }, []);

    const fetchReturns = async () => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            const res = await axios.get(`${API_BASE_URL}/returns`, config);
            setReturns(res.data);
        } catch (err) {
            console.error('Error fetching returns', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.put(`${API_BASE_URL}/returns/${id}/status`, { status }, config);
            alert(`Return request ${status.toLowerCase()} successfully`);
            fetchReturns();
        } catch (err) {
            console.error('Error updating status', err);
            const errMsg = err.response?.data?.msg || err.message || 'Failed to update status';
            alert(`Error: ${errMsg}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this return request?')) return;
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.delete(`${API_BASE_URL}/returns/${id}`, config);
            alert('Return request deleted successfully');
            fetchReturns();
        } catch (err) {
            console.error('Error deleting return', err);
            const errMsg = err.response?.data?.msg || err.message || 'Failed to delete return request';
            alert(`Error: ${errMsg}`);
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    const isAdmin = user && (user.role === 'admin' || user.role === 'superadmin');

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <History className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                    Return Requests
                </h1>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Product</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Qty</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Reason</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Status</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Date</th>
                                {isAdmin && <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {returns.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? "6" : "5"} className="px-6 py-10 text-center text-slate-500 italic">
                                        No return requests found.
                                    </td>
                                </tr>
                            ) : (
                                returns.map(ret => (
                                    <tr key={ret._id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Package className="w-5 h-5 text-slate-400" />
                                                <span className="font-bold text-slate-800">{ret.productId?.name || 'Deleted Product'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 font-medium text-center">{ret.quantity}</td>
                                        <td className="px-6 py-4 text-slate-500 text-sm italic">"{ret.reason || 'No reason provided'}"</td>
                                        <td className="px-6 py-4">
                                            <span className={`flex items-center gap-1 w-fit px-3 py-1 rounded-full text-xs font-bold ${ret.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' :
                                                ret.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                                                    'bg-orange-50 text-orange-600'
                                                }`}>
                                                {ret.status === 'Approved' && <CheckCircle2 className="w-3 h-3" />}
                                                {ret.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                                                {ret.status === 'Pending' && <Clock className="w-3 h-3" />}
                                                {ret.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">
                                            {new Date(ret.createdAt).toLocaleDateString()}
                                        </td>
                                        {isAdmin && (
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">
                                                    {ret.status === 'Pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(ret._id, 'Approved')}
                                                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                                                                title="Approve"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(ret._id, 'Rejected')}
                                                                className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition"
                                                                title="Reject"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(ret._id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                        title="Delete permanently"
                                                    >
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
            </div>
        </div>
    );
};

export default ReturnsList;
