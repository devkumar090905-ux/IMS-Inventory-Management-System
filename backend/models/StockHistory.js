const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema({
    productName: { type: String, required: true },
    adminName: { type: String, required: true },
    quantity: { type: Number, required: true },
    type: { type: String, enum: ['New Product', 'Stock Addition', 'Stock Subtraction'], required: true },
    invoice: { type: String },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('StockHistory', stockHistorySchema);
