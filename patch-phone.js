const { sequelize, connectPostgres } = require('./src/config/db.postgres');
const { User } = require('./src/features/auth/models');
const { Op } = require('sequelize');

const patchPhoneNumbers = async () => {
    try {
        await connectPostgres();

        // Find users with null or empty phone numbers
        const users = await User.findAll({
            where: {
                [Op.or]: [
                    { phoneNumber: null },
                    { phoneNumber: '' }
                ]
            }
        });

        console.log(`Found ${users.length} users with missing phone numbers.`);

        for (const user of users) {
            // Generate a unique placeholder if missing
            const placeholder = `+00${Math.floor(Math.random() * 1000000000)}`;
            user.phoneNumber = placeholder;
            await user.save();
            console.log(`Updated user ${user.email} with phone: ${placeholder}`);
        }

        console.log('✅ Data patching complete.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Patching Failed:', error);
        process.exit(1);
    }
};

patchPhoneNumbers();
