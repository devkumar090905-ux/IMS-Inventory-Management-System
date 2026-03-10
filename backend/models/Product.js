const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    stock: { type: Number, required: true, default: 0 },
    category: { type: String },
    imageUrl: { type: String },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lastInvoice: { type: String },
    price: { type: Number, required: true, default: 0 },
    productType: { type: String, enum: ['simple', 'combo'], default: 'simple' },
    bundleItems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
