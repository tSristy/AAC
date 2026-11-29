// Product size catalogue — used by the product pages, the calculator and the FAQ.
// Add or remove a thickness here and every page picks it up.

const SFT_PER_M2 = 10.7639;

// AAC Blocks: 600 mm (L) x 200 mm (H) x thickness
export const BLOCK_LENGTH_MM = 600;
export const BLOCK_HEIGHT_MM = 200;
// 75 mm comes from the client's calculator sheet; 240 mm was added on request.
export const BLOCK_THICKNESSES_MM = [75, 100, 110, 120, 150, 200, 240, 250, 300];

// AAC Panels: 3000 mm (L) x 600 mm (W) x thickness
export const PANEL_LENGTH_MM = 3000;
export const PANEL_WIDTH_MM = 600;
export const PANEL_THICKNESSES_MM = [75, 100, 120, 150];

const toSize = (l, h, t) => ({
    label: `${l}mm x ${h}mm x ${t}mm`,
    value: `${l}x${h}x${t}`,
    thickness: t / 1000,
});

export const blockSizes = BLOCK_THICKNESSES_MM.map((t) => toSize(BLOCK_LENGTH_MM, BLOCK_HEIGHT_MM, t));
export const panelSizes = PANEL_THICKNESSES_MM.map((t) => toSize(PANEL_LENGTH_MM, PANEL_WIDTH_MM, t));

export const sizeText = (l, h, list) => `${l}mm x ${h}mm x ${list.map((t) => `${t}mm`).join(', ')}`;
export const blockSizeText = sizeText(BLOCK_LENGTH_MM, BLOCK_HEIGHT_MM, BLOCK_THICKNESSES_MM);
export const panelSizeText = sizeText(PANEL_LENGTH_MM, PANEL_WIDTH_MM, PANEL_THICKNESSES_MM);

// Calculator configuration per product.
export const CALC_PRODUCTS = {
    block: {
        key: 'block',
        label: 'AAC Block',
        unit: 'Blocks',
        sizes: blockSizes,
        faceAreaM2: (BLOCK_LENGTH_MM / 1000) * (BLOCK_HEIGHT_MM / 1000), // 0.12 m²
    },
    panel: {
        key: 'panel',
        label: 'AAC Panel',
        unit: 'Panels',
        sizes: panelSizes,
        faceAreaM2: (PANEL_LENGTH_MM / 1000) * (PANEL_WIDTH_MM / 1000), // 1.8 m²
    },
};

// ── AAC Block: client's calculator sheet (AAC_Block_Calculator.xlsx) ──
//   Blocks    = wall area (sq. ft.) ÷ 1.29           (shown rounded to whole pieces)
//   CBM       = 0.6 × 0.2 × thickness (m) × blocks   (unrounded block count, as in the sheet)
//   Adhesive  = wall area (sq. ft.) ÷ 2.5 kg          (same for every thickness)
const BLOCK_SFT_PER_PIECE = 1.29;
const BLOCK_ADHESIVE_SFT_PER_KG = 2.5;

// ── AAC Panel: client's adhesive formula ──
//   34 kg per 100 sq. ft. at the reference thickness of 100 mm, scaled by thickness:
//   kg = 34 × (thickness ÷ 100) × (area ÷ 100)
const PANEL_ADHESIVE_KG_PER_100_SFT = 34;
const PANEL_ADHESIVE_REFERENCE_THICKNESS_MM = 100;

export function adhesiveKg(productKey, wallAreaSft, thicknessMm) {
    if (productKey === 'block') return wallAreaSft / BLOCK_ADHESIVE_SFT_PER_KG;
    return PANEL_ADHESIVE_KG_PER_100_SFT * (thicknessMm / PANEL_ADHESIVE_REFERENCE_THICKNESS_MM) * (wallAreaSft / 100);
}

export function calculateMaterials(productKey, wallAreaSft, size) {
    const product = CALC_PRODUCTS[productKey];
    const faceAreaSft = productKey === 'block' ? BLOCK_SFT_PER_PIECE : product.faceAreaM2 * SFT_PER_M2;
    const count = wallAreaSft / faceAreaSft;
    const cbm = product.faceAreaM2 * size.thickness * count;
    return {
        count: Math.round(count),
        cbm: parseFloat(cbm.toFixed(3)),
        adhesiveKg: parseFloat(adhesiveKg(productKey, wallAreaSft, Math.round(size.thickness * 1000)).toFixed(2)),
    };
}
