import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Plus, Edit, Trash, Package, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showStockModal, setShowStockModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '', stock: 0, category: '', imageUrl: '', price: 0, productType: 'simple', bundleItems: [] });
    const [stockFormData, setStockFormData] = useState({ productId: '', quantity: 1, invoice: '', adjustmentType: 'add' });
    const [editId, setEditId] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            const res = await axios.get(`${API_BASE_URL}/products`, config);
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = { headers: { 'x-auth-token': user.token } };

        // Validation for combo
        if (formData.productType === 'combo' && formData.bundleItems.length < 2) {
            return alert('Please select at least 2 books for a combo bundle.');
        }

        try {
            const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock) };
            if (editId) {
                await axios.put(`${API_BASE_URL}/products/${editId}`, payload, config);
            } else {
                await axios.post(`${API_BASE_URL}/products`, payload, config);
            }
            setShowModal(false);
            setFormData({ name: '', description: '', stock: 0, category: '', imageUrl: '', price: 0, productType: 'simple', bundleItems: [] });
            setEditId(null);
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.msg || 'Failed to save product. Check console if problem persists.');
        }
    };

    const handleStockSubmit = async (e) => {
        e.preventDefault();
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.post(`${API_BASE_URL}/products/add-stock`, stockFormData, config);
            setShowStockModal(false);
            setStockFormData({ productId: '', quantity: 1, invoice: '', adjustmentType: 'add' });
            fetchProducts();
        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (product) => {
        const { _id, name, description, stock, category, imageUrl, price, productType, bundleItems } = product;
        setFormData({
            name, description, stock, category, imageUrl, price,
            productType: productType || 'simple',
            bundleItems: (bundleItems || []).map(bi => bi._id || bi)
        });
        setEditId(_id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        const config = { headers: { 'x-auth-token': user.token } };
        try {
            await axios.delete(`${API_BASE_URL}/products/${id}`, config);
            fetchProducts();
        } catch (err) {
            console.error(err);
        }
    };

    const toggleBundleItem = (id) => {
        const current = [...formData.bundleItems];
        if (current.includes(id)) {
            setFormData({ ...formData, bundleItems: current.filter(item => item !== id) });
        } else {
            setFormData({ ...formData, bundleItems: [...current, id] });
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin w-10 h-10 text-indigo-600" /></div>;

    const simpleProducts = products.filter(p => p.productType === 'simple');

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Inventory Management</h1>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => { setShowStockModal(true); setStockFormData({ ...stockFormData, productId: simpleProducts[0]?._id || '', adjustmentType: 'add' }); }}
                        className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-100 text-sm sm:text-base"
                    >
                        <Plus className="w-5 h-5" />
                        Adjust Stock
                    </button>
                    {user.role === 'superadmin' && (
                        <button
                            onClick={() => { setShowModal(true); setEditId(null); setFormData({ name: '', description: '', stock: 0, category: '', imageUrl: '', price: 0, productType: 'simple', bundleItems: [] }); }}
                            className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 text-sm sm:text-base"
                        >
                            <Plus className="w-5 h-5" />
                            Add Product
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Product</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Type</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Price</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Stock</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-sm sm:text-base">Date</th>
                                <th className="px-6 py-4 font-bold text-slate-600 text-center text-sm sm:text-base">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.map(product => {
                                const virtualStock = product.productType === 'combo'
                                    ? (product.bundleItems.length > 0 ? Math.min(...product.bundleItems.map(bi => bi.stock)) : 0)
                                    : product.stock;

                                return (
                                    <tr key={product._id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                                                    <Package className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800">{product.name}</div>
                                                    <div className="text-sm text-slate-500">{product.category}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded ${product.productType === 'combo' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                                                {product.productType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-emerald-600 font-bold">
                                            ₹{product.price}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-bold ${virtualStock < 10 ? 'text-orange-500' : 'text-slate-700'}`}>
                                                {virtualStock}
                                            </span>
                                            {product.productType === 'combo' && <span className="ml-1 text-[10px] text-slate-400 italic">(Virtual)</span>}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">
                                            {new Date(product.updatedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                {user.role === 'superadmin' ? (
                                                    <>
                                                        <button onClick={() => handleEdit(product)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                                                            <Edit className="w-5 h-5" />
                                                        </button>
                                                        <button onClick={() => handleDelete(product._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                                                            <Trash className="w-5 h-5" />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-slate-400 text-xs italic">View Only</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl my-auto">
                        <h2 className="text-2xl font-bold mb-6">{editId ? 'Edit' : 'Add'} {formData.productType === 'combo' ? 'Combo' : 'Product'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Product Type</label>
                                <div className="flex gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, productType: 'simple' })}
                                        className={`flex-1 py-2 rounded-lg font-bold transition ${formData.productType === 'simple' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
                                    >
                                        Simple Book
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, productType: 'combo' })}
                                        className={`flex-1 py-2 rounded-lg font-bold transition ${formData.productType === 'combo' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
                                    >
                                        Combo Bundle
                                    </button>
                                </div>
                            </div>

                            <input
                                type="text" placeholder="Product Name" required
                                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <textarea
                                placeholder="Description"
                                value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-24"
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 px-1">Price (₹)</label>
                                    <input
                                        type="number" required
                                        value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                {formData.productType === 'simple' && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 px-1">Initial Stock</label>
                                        <input
                                            type="number" required
                                            value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                )}
                            </div>

                            {formData.productType === 'combo' && (
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-slate-700">Select Books for Bundle ({formData.bundleItems.length} selected)</label>
                                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-h-48 overflow-y-auto space-y-2">
                                        {simpleProducts.map(p => (
                                            <div
                                                key={p._id}
                                                onClick={() => toggleBundleItem(p._id)}
                                                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${formData.bundleItems.includes(p._id) ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-100 border border-transparent'}`}
                                            >
                                                <span className={`text-sm font-medium ${formData.bundleItems.includes(p._id) ? 'text-indigo-700' : 'text-slate-600'}`}>{p.name}</span>
                                                <div className={`w-5 h-5 rounded flex items-center justify-center border ${formData.bundleItems.includes(p._id) ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300'}`}>
                                                    {formData.bundleItems.includes(p._id) && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="text" placeholder="Category"
                                    value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <input
                                    type="text" placeholder="Image URL"
                                    value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="flex gap-4 pt-4 sticky bottom-0 bg-white">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showStockModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl my-auto">
                        <h2 className="text-2xl font-bold mb-6">Adjust Stock</h2>
                        <form onSubmit={handleStockSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Select Action</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setStockFormData({ ...stockFormData, adjustmentType: 'add' })}
                                        className={`py-3 rounded-xl font-bold border-2 transition ${stockFormData.adjustmentType === 'add' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 text-slate-500 hover:border-slate-200'}`}
                                    >
                                        Add Stock
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setStockFormData({ ...stockFormData, adjustmentType: 'subtract' })}
                                        className={`py-3 rounded-xl font-bold border-2 transition ${stockFormData.adjustmentType === 'subtract' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 text-slate-500 hover:border-slate-200'}`}
                                    >
                                        Minus Stock
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Select Simple Book</label>
                                <select
                                    required
                                    value={stockFormData.productId}
                                    onChange={(e) => setStockFormData({ ...stockFormData, productId: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    <option value="" disabled>Select a book</option>
                                    {simpleProducts.map(p => (
                                        <option key={p._id} value={p._id}>{p.name} (Current: {p.stock})</option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-slate-400 mt-1">* Combos cannot be adjusted directly. Adjust their sub-items instead.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity to {stockFormData.adjustmentType === 'add' ? 'Add' : 'Subtract'}</label>
                                <input
                                    type="number" min="1" required
                                    value={stockFormData.quantity} onChange={(e) => setStockFormData({ ...stockFormData, quantity: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Invoice Number (Optional)</label>
                                <input
                                    type="text" placeholder="e.g. INV-2024-001"
                                    value={stockFormData.invoice} onChange={(e) => setStockFormData({ ...stockFormData, invoice: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowStockModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                                <button type="submit" className={`flex-1 py-3 text-white rounded-xl font-bold transition shadow-lg ${stockFormData.adjustmentType === 'add' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-red-600 hover:bg-red-700 shadow-red-200'}`}>
                                    {stockFormData.adjustmentType === 'add' ? 'Update Stock' : 'Minus Stock'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default AdminDashboard;
