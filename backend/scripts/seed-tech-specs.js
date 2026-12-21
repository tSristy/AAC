// One-time import of the Technical Specifications data (the real values from the old
// /technical-specifications page) into the database. Products that already have
// specifications are skipped, so it is safe to run again.
// Run: npm run db:specs   (after the products exist in admin → Products)
const M = require('../src/models');

// Keys are matched against product names ignoring case, spaces and punctuation.
const SPECS = {
    'AAC Blocks': [
        ['Density', '650-750 kg/m³'],
        ['Compressive Strength', '> 4.5 N/mm²'],
        ['Coefficient of Thermal Expansion', '8.1 × 10⁻⁶ K⁻¹'],
        ['Water Absorption', '8% (at equilibrium)'],
        ['Thermal Conductivity', '~0.14 W/m²K'],
        ['Drying Shrinkage', '0.02%'],
        ['Fire Resistance', '4-6 Hrs.'],
        ['STC Rating', '43~45 dB'],
    ],
    'AAC Panels': [
        ['Dry Density', '650-750 kg/m³'],
        ['Wind Load', '50-180 kg/m²'],
        ['Compressive Strength', '> 4.5 N/mm²'],
        ['Water Absorption', '< 33% by mass'],
        ['Fire Rating', '4~6 hr'],
        ['Thermal Conductivity (k)', '0.14 W/mK'],
        ['Sound Insulation (STC)', '43~45 dB'],
        ['Reinforcing Steel Tensile Strength', '> 500 N/mm²'],
        ['Weight', '180-300 kg'],
    ],
    'Block-Fix Adhesive': [
        ['Composition', 'Cement, Lime Stone, Quartz Sand, Chemical Additives'],
        ['Aggregate Size', '0-4 mm Quartz Sand'],
        ['Appearance', 'Grey Granular Powder'],
        ['Mixing Ratio', '5~5.5 ltr'],
        ['Density (Wet)', '1.75 kg per ltr'],
        ['Compressive Strength (3-Day)', '2400 psi'],
        ['Compressive Strength (7-Day)', '3600 psi'],
        ['Working Time', 'Approx. 30 minutes'],
        ['Standard', 'ASTM C1660-09, ASTM C387'],
        ['Coverage', '~60-65 sq. ft. per 25 kg bag at 3~5mm thickness'],
        ['Shelf Life', '12 months from manufacture (store cool & dry)'],
    ],
    // The old page's fourth sheet was "Power Mesh". It is stored under the Power-Mash product – change here if that is wrong.
    'Power-Mash': [
        ['Weight of Fabric', '350 GSM'],
        ['Mesh Size', '5mm x 5mm'],
        ['Standard Roll Length', '25 Metres (Tolerance 1%)'],
        ['Standard Roll Width', '50mm / 75mm / 100mm'],
        ['Warp Breaking Strength', '1000 N/mm²'],
        ['Weft Breaking Strength', '1000 N/mm²'],
    ],
};

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

(async () => {
    try {
        await M.sequelize.authenticate();
        const products = await M.Product.findAll();

        for (const [name, rows] of Object.entries(SPECS)) {
            const product = products.find((p) => norm(p.name) === norm(name));
            if (!product) {
                console.warn(`! No product named "${name}" – add it in admin → Products, then run this again.`);
                continue;
            }
            const existing = await M.TechSpec.count({ where: { productId: product.id } });
            if (existing) {
                console.log(`- ${product.name}: already has ${existing} rows, skipped.`);
                continue;
            }
            await M.TechSpec.bulkCreate(rows.map(([param, value], i) => ({ productId: product.id, param, value, sortOrder: i })));
            console.log(`✓ ${product.name}: ${rows.length} rows added.`);
        }
        process.exit(0);
    } catch (err) {
        console.error('✗ Import failed:', err.message);
        process.exit(1);
    }
})();
