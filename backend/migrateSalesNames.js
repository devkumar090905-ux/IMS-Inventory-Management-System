const mongoose = require('mongoose');
const mongoURI = 'mongodb://localhost:27017/ims_mearn';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to MongoDB');
        const sales = await mongoose.connection.db.collection('sales').find({}).toArray();
        console.log(`Found ${sales.length} sales to check.`);

        let updatedCount = 0;
        let orphanedCount = 0;

        for (const sale of sales) {
            if (sale.productId) {
                const product = await mongoose.connection.db.collection('products').findOne({ _id: sale.productId });

                if (product) {
                    if (sale.productName !== product.name) {
                        await mongoose.connection.db.collection('sales').updateOne(
                            { _id: sale._id },
                            { $set: { productName: product.name } }
                        );
                        console.log(`Updated Sale ${sale._id}: Set name to "${product.name}"`);
                        updatedCount++;
                    }
                } else {
                    console.log(`Sale ${sale._id} has orphaned productId: ${sale.productId}`);
                    orphanedCount++;
                    // Optional: Set a placeholder if truly unknown, or leave as is
                    if (!sale.productName) {
                        await mongoose.connection.db.collection('sales').updateOne(
                            { _id: sale._id },
                            { $set: { productName: "Deleted Product" } }
                        );
                        console.log(`Marked Sale ${sale._id} as "Deleted Product"`);
                    }
                }
            } else {
                console.log(`Sale ${sale._id} has NO productId`);
            }
        }

        console.log(`Migration Complete. Updated: ${updatedCount}, Orphaned: ${orphanedCount}`);
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
