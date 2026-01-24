require('dotenv').config();
const app = require('./app');
const PORT = process.env.PORT || 5000;

const http = require('http');
const { connectPostgres, sequelize } = require('./config/db.postgres');
const { connectMongo } = require('./config/db.mongo');
const { initSocket } = require('./socket');

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

const startServer = async () => {
    try {
        // Connect Databases
        await connectPostgres();
        await connectMongo();

        // Load Models & Associations
        // Load Models & Associations
        require('./features/auth/models');
        require('./features/common/models/File'); // Load File first
        require('./features/projects/models');
        require('./features/tasks/models'); // Task Models



        // Sync Sequelize Models (Dev Only - use Migrations in Prod)
        await sequelize.sync({ alter: true }); // Using alter to update schema if changed
        console.log('✅ PostgreSQL Sync Complete');

        // Start Server
        server.listen(PORT, () => { // Listen on HTTP Server
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
        });

    } catch (error) {
        console.error('❌ Server Startup Failed:', error);
        process.exit(1);
    }
};

startServer();
