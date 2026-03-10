const mongoose = require('mongoose');
const Sale = require('./models/Sale');
const Product = require('./models/Product');
const mongoURI = 'mongodb://localhost:27017/ims_mearn';

mongoose.connect(mongoURI).then(async () => {
    console.log('Connected');

    const aggregation = [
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
                orders: "$totalOrders",
                debug_stored: "$storedProductName",
                debug_lookup: "$productInfo"
            }
        }
    ];

    const results = await Sale.aggregate(aggregation);
    console.log(`Total Results: ${results.length}`);
    if (results.length > 0) {
        // Log first few
        for (let i = 0; i < Math.min(3, results.length); i++) {
            const r = results[i];
            console.log(`--- Result ${i} ---`);
            console.log(`Date: ${r.date}`);
            console.log(`ProductID: ${r.productId}`);
            console.log(`Computed ProductName: ${r.productName}`);
            console.log(`Stored ProductName: ${r.debug_stored}`);
            console.log(`Lookup Array Length: ${r.debug_lookup ? r.debug_lookup.length : 0}`);
            if (r.debug_lookup && r.debug_lookup.length > 0) {
                console.log(`Lookup Name: ${r.debug_lookup[0].name}`);
                console.log(`Lookup ID: ${r.debug_lookup[0]._id}`);
            }
        }
    }
    process.exit();
}).catch(err => console.error(err));
