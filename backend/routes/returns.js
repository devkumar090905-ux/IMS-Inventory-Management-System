const express = require('express');
const router = express.Router();
const Return = require('../models/Return');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// @route   POST api/returns
// @desc    Submit a return request
router.post('/', async (req, res) => {
    const { productId, quantity, reason } = req.body;
    try {
        const newReturn = new Return({
            productId,
            quantity,
            reason
        });
        const savedReturn = await newReturn.save();
        res.json(savedReturn);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET api/returns
// @desc    Get all returns (Admin only)
router.get('/', auth, async (req, res) => {
    try {
        const returns = await Return.find().populate('productId', 'name');
        res.json(returns);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/returns/:id/status
// @desc    Update return status (Approve/Reject) - Admin only
router.put('/:id/status', auth, async (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Admins only' });
    }
    const { status } = req.body;
    console.log(`PUT /api/returns/${req.params.id}/status - Status: ${status}`);
    try {
        let returnReq = await Return.findById(req.params.id);
        if (!returnReq) {
            console.log('Return request not found');
            return res.status(404).json({ msg: 'Return request not found' });
        }

        if (status === 'Approved' && returnReq.status !== 'Approved') {
            console.log(`Approving return for product: ${returnReq.productId}`);
            const product = await Product.findById(returnReq.productId);
            if (product) {
                if (product.productType === 'combo') {
                    // Increment all sub-items
                    const bundleItems = await Product.find({ _id: { $in: product.bundleItems } });
                    for (let item of bundleItems) {
                        item.stock += returnReq.quantity;
                        await item.save();
                    }
                } else {
                    product.stock += returnReq.quantity;
                    await product.save();
                }
            }
        }

        returnReq.status = status;
        await returnReq.save();
        res.json(returnReq);
    } catch (err) {
        console.error('Error in status update:', err);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/returns/:id
// @desc    Delete return request - Admin only
router.delete('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Admins only' });
    }
    console.log(`DELETE /api/returns/${req.params.id}`);
    try {
        const returnReq = await Return.findById(req.params.id);
        if (!returnReq) {
            console.log('Return request not found');
            return res.status(404).json({ msg: 'Return request not found' });
        }

        await Return.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Return request removed' });
    } catch (err) {
        console.error('Error in delete:', err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
