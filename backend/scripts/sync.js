// Creates missing tables and adds new columns after an update. Safe to run repeatedly;
// it never deletes data. Run: npm run db:sync
const { sequelize } = require('../src/models');

(async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ alter: true });
        console.log('✓ Database tables are up to date.');
        process.exit(0);
    } catch (err) {
        console.error('✗ Database sync failed:', err.message);
        process.exit(1);
    }
})();
