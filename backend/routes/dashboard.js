const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const Return = require('../models/Return');
const auth = require('../middleware/auth');

// @route   GET api/dashboard/stats
// @desc    Get inventory analytics and depletion forecast
router.get('/stats', auth, async (req, res) => {
    try {
        const products = await Product.find().populate('bundleItems');
        const sales = await Sale.find();
        const returns = await Return.find();

        // 1. Total Inventory value (Including combos using virtual stock)
        const totalValue = products.reduce((acc, p) => {
            const stock = p.productType === 'combo'
                ? (p.bundleItems.length > 0 ? Math.min(...p.bundleItems.map(bi => bi.stock)) : 0)
                : p.stock;
            return acc + (stock * (p.price || 0));
        }, 0);

        // 2. Sales in last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentSales = sales.filter(s => new Date(s.date) >= thirtyDaysAgo);
        const totalRecentSales = recentSales.reduce((acc, s) => acc + s.quantity, 0);

        // 3. Returns in last 30 days
        const recentReturns = returns.filter(r => new Date(r.createdAt) >= thirtyDaysAgo);
        const totalRecentReturns = recentReturns.reduce((acc, r) => acc + r.quantity, 0);

        // 4. Depletion Forecast
        const forecast = products
            .filter(product => product.productType === 'combo')
            .map(product => {
                const productSales = sales.filter(s => s.productId.toString() === product._id.toString());

                // Calculate virtual stock for combos
                const currentStock = product.bundleItems.length > 0
                    ? Math.min(...product.bundleItems.map(item => item.stock))
                    : 0;

                const firstSale = productSales.length > 0 ? new Date(productSales[0].date) : new Date();
                const daysDiff = Math.max(1, Math.ceil((new Date() - firstSale) / (1000 * 60 * 60 * 24)));
                const totalSold = productSales.reduce((acc, s) => acc + s.quantity, 0);
                const avgDailySales = totalSold / daysDiff;

                const productReturns = returns.filter(r => r.productId.toString() === product._id.toString());
                const totalReturnsCount = productReturns.reduce((acc, r) => acc + r.quantity, 0);

                let daysRemaining = Infinity;
                if (avgDailySales > 0) {
                    daysRemaining = Math.floor(currentStock / avgDailySales);
                }

                return {
                    id: product._id,
                    name: product.name,
                    stock: currentStock,
                    avgDailySales: avgDailySales.toFixed(2),
                    totalReturns: totalReturnsCount,
                    daysRemaining: daysRemaining === Infinity ? 'N/A' : daysRemaining,
                    status: currentStock === 0 ? 'Out of Stock' : (daysRemaining < 7 ? 'Critical' : 'Healthy'),
                    type: product.productType,
                    bundleItems: product.productType === 'combo' ? product.bundleItems.map(bi => ({
                        name: bi.name,
                        stock: bi.stock
                    })) : []
                };
            });

        res.json({
            totalValue,
            totalRecentSales,
            totalRecentReturns,
            forecast
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/dashboard/order-history
// @desc    Get daily order and return counts broken down by product
router.get('/order-history', auth, async (req, res) => {
    try {
        // Aggregate sales by date and product
        const salesByDateProduct = await Sale.aggregate([
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                        productId: "$productId"
                    },
                    storedProductName: { $first: "$productName" },
                    totalOrders: { $sum: "$quantity" }
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id.productId",
                    foreignField: "_id",
                    as: "productInfo"
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id.date",
                    productId: "$_id.productId",
                    productName: {
                        $ifNull: [
                            { $arrayElemAt: ["$productInfo.name", 0] },
                            "$storedProductName",
                            "Unknown Product"
                        ]
                    },
                    orders: "$totalOrders"
                }
            }
        ]);

        // Aggregate returns by date and product
        const returnsByDateProduct = await Return.aggregate([
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        productId: "$productId"
                    },
                    totalReturns: { $sum: "$quantity" }
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id.productId",
                    foreignField: "_id",
                    as: "productInfo"
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id.date",
                    productId: "$_id.productId",
                    productName: { $arrayElemAt: ["$productInfo.name", 0] },
                    returns: "$totalReturns"
                }
            }
        ]);

        // Merge the results
        const historyMap = {};

        salesByDateProduct.forEach(item => {
            const pId = item.productId ? item.productId.toString() : 'unknown';
            const key = `${item.date}_${pId}`;
            historyMap[key] = { ...item, productId: pId, returns: 0 };
        });

        returnsByDateProduct.forEach(item => {
            const pId = item.productId ? item.productId.toString() : 'unknown';
            const key = `${item.date}_${pId}`;
            if (historyMap[key]) {
                historyMap[key].returns = item.returns;
                // If Sale didn't have productName but Return lookup found it
                if (!historyMap[key].productName || historyMap[key].productName === 'Unknown Product') {
                    historyMap[key].productName = item.productName;
                }
            } else {
                historyMap[key] = { ...item, productId: pId, orders: 0 };
            }
        });

        const history = Object.values(historyMap).sort((a, b) => {
            if (b.date !== a.date) return b.date.localeCompare(a.date);
            const nameA = a.productName || '';
            const nameB = b.productName || '';
            return nameA.localeCompare(nameB);
        });

        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
