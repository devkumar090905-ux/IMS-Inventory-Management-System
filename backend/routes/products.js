const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const User = require('../models/User');
const StockHistory = require('../models/StockHistory');
const Sale = require('../models/Sale');
const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');

// @route   GET api/products
// @desc    Get all products (Admins see all, Users see only combos)
router.get('/', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        let query = {};

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
                // Admin mode: See everything
            } catch (err) {
                // Invalid token? Treat as guest
                query = { productType: 'combo' };
            }
        } else {
            // No token: User mode
            query = { productType: 'combo' };
        }

        const products = await Product.find(query).populate('addedBy', 'username').populate('bundleItems');
        res.json(products);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET api/products/stock-history
// @desc    Get all stock history logs
router.get('/stock-history', auth, async (req, res) => {
    try {
        const history = await StockHistory.find().sort({ date: -1 });
        res.json(history);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/products/stock-history/:id
// @desc    Update stock history entry (Superadmin only)
router.put('/stock-history/:id', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    const { productName, quantity, type, invoice } = req.body;
    try {
        let entry = await StockHistory.findById(req.params.id);
        if (!entry) return res.status(404).json({ msg: 'History entry not found' });

        entry = await StockHistory.findByIdAndUpdate(
            req.params.id,
            { $set: { productName, quantity: Number(quantity), type, invoice } },
            { new: true }
        );
        res.json(entry);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/products/stock-history/:id
// @desc    Delete stock history entry (Superadmin only)
router.delete('/stock-history/:id', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    try {
        const entry = await StockHistory.findById(req.params.id);
        if (!entry) return res.status(404).json({ msg: 'History entry not found' });
        await StockHistory.findByIdAndDelete(req.params.id);
        res.json({ msg: 'History entry removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/products
// @desc    Add new product (SuperAdmin only)
router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    const { name, description, stock, category, imageUrl, price, productType, bundleItems } = req.body;
    try {
        const newProduct = new Product({
            name,
            description,
            stock: productType === 'combo' ? 0 : stock, // Combos use virtual stock
            category,
            imageUrl,
            price,
            productType: productType || 'simple',
            bundleItems: bundleItems || [],
            addedBy: req.user.id
        });
        const product = await newProduct.save();

        // Log to history
        const user = await User.findById(req.user.id);
        const historyEntry = new StockHistory({
            productName: name,
            adminName: user.username,
            quantity: stock,
            type: 'New Product',
            invoice: 'N/A'
        });
        await historyEntry.save();

        res.json(product);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   POST api/products/add-stock
// @desc    Adjust stock (Add/Subtract)
router.post('/add-stock', auth, async (req, res) => {
    const { productId, quantity, invoice, adjustmentType } = req.body;
    try {
        let product = await Product.findById(productId);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        const adjQty = Number(quantity);
        if (adjustmentType === 'subtract') {
            if (product.stock < adjQty) {
                return res.status(400).json({ msg: 'Not enough stock to subtract' });
            }
            product.stock -= adjQty;
        } else {
            product.stock += adjQty;
        }

        product.addedBy = req.user.id;
        product.lastInvoice = invoice;

        await product.save();

        // Log to history
        const user = await User.findById(req.user.id);
        const historyEntry = new StockHistory({
            productName: product.name,
            adminName: user.username,
            quantity: adjQty,
            type: adjustmentType === 'subtract' ? 'Stock Subtraction' : 'Stock Addition',
            invoice: invoice || 'Not provided'
        });
        await historyEntry.save();

        const updatedProduct = await Product.findById(productId).populate('addedBy', 'username');
        res.json(updatedProduct);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/products/:id
// @desc    Update product (Admin only)
router.put('/:id', auth, async (req, res) => {
    const { name, description, stock, category, imageUrl, price } = req.body;
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: { name, description, stock, category, imageUrl, price, addedBy: req.user.id } },
            { new: true }
        ).populate('addedBy', 'username');
        res.json(product);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/products/:id
// @desc    Delete product (Admin only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });
        await Product.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Product removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/products/purchase/:id
// @desc    Purchase a product (Decrement stock, handle bundles)
router.post('/purchase/:id', async (req, res) => {
    const { quantity } = req.body;
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        if (product.productType === 'combo') {
            // 1. Get all sub-items
            const bundleItems = await Product.find({ _id: { $in: product.bundleItems } });

            // 2. Check if all items have enough stock
            for (let item of bundleItems) {
                if (item.stock < quantity) {
                    return res.status(400).json({ msg: `Not enough stock for ${item.name}` });
                }
            }

            // 3. Decrement all sub-items
            for (let item of bundleItems) {
                item.stock -= quantity;
                await item.save();
            }
        } else {
            // Simple product purchase
            if (product.stock < quantity) {
                return res.status(400).json({ msg: 'Not enough stock' });
            }
            product.stock -= quantity;
            await product.save();
        }

        // Log to Sales
        const sale = new Sale({
            productId: product._id,
            productName: product.name,
            quantity,
            priceAtSale: product.price
        });
        await sale.save();

        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
