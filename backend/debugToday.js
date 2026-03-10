const mongoose = require('mongoose');
const Sale = require('./models/Sale');
const mongoURI = 'mongodb://localhost:27017/ims_mearn';

mongoose.connect(mongoURI).then(async () => {
    console.log('Connected');

    // Find sales for Feb 12, 2026
    // Note: Date storage might include time.
    const start = new Date('2026-02-12T00:00:00.000Z');
    const end = new Date('2026-02-12T23:59:59.999Z');

    const sales = await Sale.find({
        date: { $gte: start, $lte: end }
    });

    console.log(`Found ${sales.length} sales for Feb 12`);
    const fs = require('fs');
    const output = sales.map((s, i) => ({
        index: i,
        id: s._id,
        productId: s.productId,
        productName: s.productName,
        quantity: s.quantity
    }));
    fs.writeFileSync('debug_output.json', JSON.stringify(output, null, 2));
    console.log('Written to debug_output.json');

    process.exit();
}).catch(err => console.error(err));
