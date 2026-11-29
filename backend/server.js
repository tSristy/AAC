// Entry point. In cPanel → "Setup Node.js App", set "Application startup file" to server.js.
const app = require('./src/app');
const config = require('./src/config');
const { sequelize } = require('./src/models');

async function start() {
    try {
        await sequelize.authenticate();
        // Creates any missing tables. Existing tables and data are never dropped.
        await sequelize.sync();
    } catch (err) {
        console.error('[db] Could not connect to MySQL. Check DB_* settings in .env.\n', err.message);
        process.exit(1);
    }
    // Passenger (cPanel) provides PORT itself; locally we use config.port.
    app.listen(process.env.PORT || config.port, () => {
        console.log(`> API ready on port ${process.env.PORT || config.port}`);
    });
}

start();
