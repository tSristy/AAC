// Creates the admin account, or resets its password if it already exists.
//   npm run admin:create                         → uses ADMIN_USERNAME / ADMIN_PASSWORD from .env
//   npm run admin:create -- myname 'MyPass123!'  → uses the given username / password
const bcrypt = require('bcryptjs');
const config = require('../src/config');
const { sequelize, Admin } = require('../src/models');

(async () => {
    const username = (process.argv[2] || config.admin.username).trim().toLowerCase();
    const password = process.argv[3] || config.admin.password;
    if (!password || password.length < 8) {
        console.error('✗ Set ADMIN_PASSWORD in .env (at least 8 characters) or pass a password.');
        process.exit(1);
    }
    await sequelize.sync();
    const passwordHash = await bcrypt.hash(password, 12);
    const [admin, created] = await Admin.findOrCreate({ where: { username }, defaults: { passwordHash, name: 'Administrator' } });
    if (!created) {
        admin.passwordHash = passwordHash;
        await admin.save();
    }
    console.log(created ? `✓ Admin "${username}" created.` : `✓ Password reset for "${username}".`);
    process.exit(0);
})().catch((err) => {
    console.error('✗', err.message);
    process.exit(1);
});
