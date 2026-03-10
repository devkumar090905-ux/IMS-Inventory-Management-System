import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { UserPlus, Users, Loader2, ShieldCheck, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState(null);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const { user } = useAuth();

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            const res = await axios.get(`${API_BASE_URL}/auth/admins`, config);
            setAdmins(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            if (editingAdmin) {
                // Update existing admin
                const data = { ...formData };
                if (!data.password) delete data.password; // Only send password if changed
                await axios.put(`${API_BASE_URL}/auth/admins/${editingAdmin._id}`, data, config);
                alert('Admin updated successfully!');
            } else {
                // Register new admin
                await axios.post(`${API_BASE_URL}/auth/register-admin`, formData, config);
                alert('Admin registered successfully!');
            }
            setShowModal(false);
            setEditingAdmin(null);
            setFormData({ username: '', password: '' });
            fetchAdmins();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to process request');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this admin?')) return;
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.delete(`${API_BASE_URL}/auth/admins/${id}`, config);
            alert('Admin deleted successfully');
            fetchAdmins();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to delete admin');
        }
    };

    const handleEdit = (admin) => {
        setEditingAdmin(admin);
        setFormData({ username: admin.username, password: '' }); // Don't pre-fill password for security
        setShowModal(true);
    };

    const closeAndReset = () => {
        setShowModal(false);
        setEditingAdmin(null);
        setFormData({ username: '', password: '' });
    };

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="w-8 h-8 text-indigo-600" />
                    <h1 className="text-3xl font-bold text-slate-900">Manage Admins</h1>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                >
                    <UserPlus className="w-5 h-5" />
                    Add Admin
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-600">Username</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Role</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Status</th>
                                <th className="px-6 py-4 font-bold text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {admins.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                        No other admins found.
                                    </td>
                                </tr>
                            ) : (
                                admins.map(admin => (
                                    <tr key={admin._id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4 font-bold text-slate-800">{admin.username}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase transition">
                                                {admin.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-emerald-600 font-bold text-sm">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                Active
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEdit(admin)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                    title="Edit Admin"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(admin._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    title="Delete Admin"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6">{editingAdmin ? 'Edit Admin' : 'Register New Admin'}</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Username</label>
                                    <input
                                        type="text" required
                                        value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        {editingAdmin ? 'New Password (leave blank to keep current)' : 'Password'}
                                    </label>
                                    <input
                                        type="password" required={!editingAdmin}
                                        value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder={editingAdmin ? '••••••••' : ''}
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={closeAndReset} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                                    <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
                                        {editingAdmin ? 'Update Admin' : 'Register Admin'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageAdmins;
