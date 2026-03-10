import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Package, ShoppingCart, RefreshCcw } from 'lucide-react';

const UserDashboard = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/products`);
            setProducts(res.data);
        } catch (err) {
            console.error('Error fetching products', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePurchase = async (product) => {
        const virtualStock = product.productType === 'combo'
            ? Math.min(...product.bundleItems.map(item => item.stock))
            : product.stock;

        const qtyInput = prompt(`Enter quantity to buy (Available: ${virtualStock}):`, "1");
        if (qtyInput === null) return;

        const qty = parseInt(qtyInput);
        if (isNaN(qty) || qty <= 0) {
            alert('Please enter a valid quantity');
            return;
        }
        if (qty > virtualStock) {
            alert(`Insufficient stock. Only ${virtualStock} available.`);
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/products/purchase/${product._id}`, { quantity: qty });
            alert(`Successfully purchased ${qty} item(s)!`);
            fetchProducts();
        } catch (err) {
            console.error('Error purchasing product', err);
            alert(err.response?.data?.msg || 'Failed to purchase product');
        }
    };

    const handleReturn = async (productId) => {
        const qtyInput = prompt("Enter quantity to return:", "1");
        if (qtyInput === null) return;

        const qty = parseInt(qtyInput);
        if (isNaN(qty) || qty <= 0) {
            alert('Please enter a valid quantity');
            return;
        }

        const reason = prompt(`Enter reason for returning ${qty} item(s):`);
        if (reason === null) return;

        try {
            console.log('Submitting return for product:', productId, 'Quantity:', qty);
            await axios.post(`${API_BASE_URL}/returns`, { productId, quantity: qty, reason: reason || 'Not provided' });
            alert('Return request submitted successfully!');
            fetchProducts();
        } catch (err) {
            console.error('Error submitting return', err);
            alert('Failed to submit return request');
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-500">Loading products...</div>;

    return (
        <div className="space-y-6 sm:space-y-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-6 sm:mb-10 flex items-center gap-3">
                Our Products
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
                {products.map(product => (
                    <div key={product._id} className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100 group">
                        <div className="h-48 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                            {product.imageUrl ? (
                                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                            ) : (
                                <Package className="w-16 h-16 text-slate-300" />
                            )}
                        </div>

                        <div className="p-6">
                            {/* Calculate virtual stock for combos */}
                            {(() => {
                                const virtualStock = product.productType === 'combo'
                                    ? Math.min(...product.bundleItems.map(item => item.stock))
                                    : product.stock;
                                const isAvailable = virtualStock > 0;

                                return (
                                    <>
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-800">{product.name}</h3>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`text-xs font-bold px-2 py-1 rounded shadow-sm ${isAvailable ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                                        {isAvailable ? 'In Stock' : 'Out of Stock'}
                                                    </span>
                                                    <span className="text-emerald-700 font-extrabold text-lg">₹{product.price}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-slate-600 text-sm mb-6 line-clamp-2 h-10">{product.description}</p>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handlePurchase(product)}
                                                disabled={!isAvailable}
                                                className={`flex-1 flex items-center justify-center gap-2 py-3 text-white rounded-xl font-semibold transition ${isAvailable ? 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-slate-300 cursor-not-allowed'}`}
                                            >
                                                <ShoppingCart className="w-4 h-4" />
                                                {isAvailable ? 'Buy Now' : 'Out of Stock'}
                                            </button>
                                            <button
                                                onClick={() => handleReturn(product._id)}
                                                className="flex-1 flex items-center justify-center gap-2 py-3 bg-white text-slate-700 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition"
                                            >
                                                <RefreshCcw className="w-4 h-4" />
                                                Return
                                            </button>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserDashboard;
