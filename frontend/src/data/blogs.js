// Built-in starter blog posts – used only if the CMS can't be reached.
// Blog posts are now managed in the admin panel (Admin → Blogs).
// `body` is a list of blocks: { type: 'p' | 'h2' | 'ul', text | items }.
// Images live in /public — use a path starting with '/'.
import { BLOCK_THICKNESSES_MM, PANEL_THICKNESSES_MM } from './products';

const mm = (arr) => arr.map((t) => `${t} mm`).join(', ');

export const BLOG_POSTS = [
    {
        slug: 'choosing-the-right-aac-block-thickness',
        title: 'Choosing the Right AAC Block Thickness for Your Walls',
        excerpt: 'From 100 mm partitions to 300 mm external walls — including our new 240 mm block — here is how to pick the right thickness for each wall.',
        date: '2026-11-20',
        category: 'AAC Blocks',
        author: 'Great Wall Technical Team',
        image: '/server/pBlock.png',
        body: [
            { type: 'p', text: `Great Wall AAC Blocks are 600 mm long and 200 mm high, and come in ${BLOCK_THICKNESSES_MM.length} thicknesses: ${mm(BLOCK_THICKNESSES_MM)}. The right choice depends on what the wall has to do — divide a room, carry the weather, block noise or slow down a fire.` },
            { type: 'h2', text: 'Internal partitions: 75–120 mm' },
            { type: 'p', text: 'For walls between rooms inside a flat or office, 75 mm to 120 mm blocks are usually enough. They keep walls slim, which adds usable floor area, and they are light to handle on upper floors.' },
            { type: 'h2', text: 'Walls between units and corridors: 150–200 mm' },
            { type: 'p', text: 'Where privacy and fire separation matter more — between apartments, along corridors, around stairwells — 150 mm or 200 mm blocks give better sound reduction and a longer fire rating.' },
            { type: 'h2', text: 'External and heavy-duty walls: 240–300 mm' },
            { type: 'p', text: 'Outer walls face sun, rain and wind. Thicker blocks give more thermal insulation, keeping interiors cooler and reducing air-conditioning costs. Our new 240 mm block sits between the 200 mm and 250 mm sizes, so designers can match a wall line or insulation target without jumping a full size.' },
            { type: 'ul', items: [
                'Check your structural drawings first — the engineer may specify a thickness.',
                'Thicker walls mean better insulation and fire resistance, but less floor area.',
                'Use the same thickness for a whole wall run to keep plaster lines straight.',
            ] },
            { type: 'h2', text: 'Work out quantities before you order' },
            { type: 'p', text: 'Once you have chosen a thickness, use our AAC Calculator. Enter the wall area in square feet and pick the block size to see how many blocks, how many cubic metres and how much Block-Fix Adhesive you will need.' },
        ],
    },
    {
        slug: 'aac-blocks-vs-red-clay-bricks',
        title: 'AAC Blocks vs Red Clay Bricks: What Changes on Site',
        excerpt: 'Lighter walls, fewer joints and better insulation. A practical comparison of AAC blocks and traditional clay bricks for Bangladeshi construction.',
        date: '2026-11-10',
        category: 'Guides',
        author: 'Great Wall Technical Team',
        image: '/server/project/p1.jpeg',
        body: [
            { type: 'p', text: 'Red clay bricks have been the default walling material in Bangladesh for generations. AAC blocks are now replacing them on many projects. Here is what actually changes when a site switches over.' },
            { type: 'h2', text: 'Weight' },
            { type: 'p', text: 'AAC has a dry density of 650–750 kg/m³, against 1800–2000 kg/m³ for clay brick — roughly one-third the weight. A lighter wall means a lighter load on beams, columns and foundations, which can bring real savings in steel and concrete.' },
            { type: 'h2', text: 'Speed' },
            { type: 'p', text: 'One AAC block (600 x 200 mm face) covers the area of many bricks, so there are far fewer pieces to lay and far fewer joints. Laid with thin-bed adhesive, walls go up much faster with the same crew.' },
            { type: 'h2', text: 'Comfort and safety' },
            { type: 'ul', items: [
                'Thermal conductivity around 0.14 W/m·K vs 0.81 for clay brick — cooler rooms in summer.',
                'Sound reduction of 43–45 dB — quieter homes, hospitals and classrooms.',
                'Fire resistance of 4–6 hours depending on thickness, with no toxic fumes.',
                'Inorganic material — no termites, rot or fungal growth.',
            ] },
            { type: 'h2', text: 'Environment' },
            { type: 'p', text: 'Clay bricks are made from fertile topsoil and fired in kilns that often burn coal or wood. AAC is made from sand, cement and lime and cured with steam, preserving agricultural land and cutting emissions.' },
            { type: 'p', text: 'All the figures above are on our Technical Specifications page, and our independent BUET test reports are available on the Reports page.' },
        ],
    },
    {
        slug: 'why-thin-bed-adhesive-beats-mortar',
        title: 'Why Thin-Bed Adhesive Beats Sand-Cement Mortar for AAC',
        excerpt: 'A 3 mm joint instead of 12 mm. Why Block-Fix Adhesive gives stronger, faster and drier AAC walls — and how to use it properly.',
        date: '2026-10-28',
        category: 'Block-Fix Adhesive',
        author: 'Great Wall Technical Team',
        image: '/server/pFix.png',
        body: [
            { type: 'p', text: 'AAC blocks are made to tight dimensional tolerances. Laying them with a thick sand-cement joint throws that precision away. A thin-bed adhesive such as Great Wall Block-Fix keeps the wall straight, strong and quick to build.' },
            { type: 'h2', text: 'The problem with thick mortar joints' },
            { type: 'ul', items: [
                'Joints of 12–15 mm add weight and use a lot of material.',
                'Each thick joint is a thermal bridge that lets heat through the wall.',
                'Mortar must be water-cured for days, slowing the next trade.',
                'Shrinkage of thick joints is a common cause of hairline cracks.',
            ] },
            { type: 'h2', text: 'What thin-bed adhesive does differently' },
            { type: 'p', text: 'Block-Fix is applied in a 3–5 mm bed. Its polymers give a bond strength above 0.41 MPa and hold water inside the joint so the cement cures by itself — no spraying needed. One 25 kg bag covers about 50–60 sq. ft. of wall.' },
            { type: 'h2', text: 'Good practice on site' },
            { type: 'ul', items: [
                'Mix about 4.5 litres of clean water per 25 kg bag to a smooth paste.',
                'Use within roughly 30 minutes of mixing.',
                'Do not soak AAC blocks — just brush off dust (dampen lightly in very hot weather).',
                'Spread with a notched trowel to get an even, full joint.',
            ] },
        ],
    },
    {
        slug: 'building-faster-with-aac-panels',
        title: 'Building Faster with Reinforced AAC Wall Panels',
        excerpt: 'Steel-reinforced AAC panels go up up to four times faster than blocks. When to use them and what sizes are available.',
        date: '2026-10-15',
        category: 'AAC Panels',
        author: 'Great Wall Technical Team',
        image: '/server/pPanel.png',
        body: [
            { type: 'p', text: `Great Wall AAC Panels are 3000 mm long and 600 mm wide, available in ${mm(PANEL_THICKNESSES_MM)} thicknesses. Each panel carries corrosion-protected steel reinforcement, so one piece can span a full storey height.` },
            { type: 'h2', text: 'Where panels make the most sense' },
            { type: 'ul', items: [
                'Long, straight partition walls in apartments, offices and hotels.',
                'Projects on a tight schedule — panels install up to four times faster than blocks.',
                'Buildings where every square foot of floor counts — slimmer walls add carpet area.',
            ] },
            { type: 'h2', text: 'Less structure around the wall' },
            { type: 'p', text: 'Thanks to the reinforcement and tongue-and-groove joints, panel walls up to 6 metres high do not need coping or bond beams. That saves formwork, steel and labour.' },
            { type: 'h2', text: 'Same performance as AAC blocks' },
            { type: 'p', text: 'Panels share the benefits of AAC: low weight, good thermal insulation, a fire rating of up to 4 hours and sound insulation of 43–45 dB.' },
            { type: 'p', text: 'Use the AAC Calculator with the “AAC Panel” option to estimate how many panels your walls need.' },
        ],
    },
];

export const getPost = (slug) => BLOG_POSTS.find((p) => p.slug === slug);

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const blocksToHtml = (body = []) =>
    body.map((b) => (b.type === 'h2' ? `<h2>${esc(b.text)}</h2>` : b.type === 'ul' ? `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(b.text)}</p>`)).join('');

export const formatDate = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
