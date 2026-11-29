// Product FAQs. Used by the /faq page (one tab per product) and by the
// <ProductFAQ /> section at the bottom of each product page.
import { BLOCK_THICKNESSES_MM, PANEL_THICKNESSES_MM } from './products';

const list = (arr) => `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`;

export const FAQ_PRODUCTS = [
    {
        key: 'general',
        label: 'General',
        items: [
            {
                question: 'What are AAC blocks and panels, and how are they made?',
                answer: 'Autoclaved Aerated Concrete (AAC) is a lightweight, precast building material made from natural raw materials such as quartz sand, lime, cement, water, and an expansion agent. The mixture is cured under high-pressure steam in an autoclave, resulting in a cellular structure that delivers exceptional strength, thermal insulation, and durability.',
            },
            {
                question: 'Why is AAC considered a green building material?',
                answer: "AAC manufacturing uses eco-friendly raw materials, consumes less energy than traditional brick firing, and produces zero toxic emissions. Its superior insulation properties lower operational carbon footprints over the building's lifecycle, contributing toward green building certifications such as LEED.",
            },
            {
                question: 'Are AAC products resistant to moisture and pests?',
                answer: 'Yes. AAC has microscopic closed pores that minimize capillary water absorption compared to traditional clay bricks, and standard external plastering or water-repellent coatings ensure long-term weather resistance. AAC is completely inorganic, making it immune to termites, mold, and pest infestations.',
            },
            {
                question: 'Are your products tested by an independent laboratory?',
                answer: 'Yes. Our AAC blocks have been tested at BUET for compressive strength, dry bulk density, moisture content and thermal conductivity, and Block-Fix Adhesive has been analysed by BCSIR. You can view and download every report on our Reports page.',
            },
        ],
    },
    {
        key: 'blocks',
        label: 'AAC Blocks',
        items: [
            {
                question: 'What sizes are available for AAC blocks?',
                answer: `All blocks are 600 mm long and 200 mm high, in thicknesses of ${list(BLOCK_THICKNESSES_MM)} mm. Custom sizes can also be produced to meet specific architectural requirements.`,
            },
            {
                question: 'How do AAC blocks compare to red clay bricks in weight?',
                answer: 'AAC blocks are approximately one-third the weight of standard red clay bricks (dry density 650–750 kg/m³ vs 1800–2000 kg/m³). This reduces the dead load of the structure, allowing savings in foundation, steel and concrete, and improving seismic performance.',
            },
            {
                question: 'What is the fire resistance of AAC blocks?',
                answer: 'Depending on wall thickness, AAC blocks provide fire resistance of 4 to 6 hours. They are non-combustible and do not release toxic fumes at high temperatures.',
            },
            {
                question: 'How good are AAC blocks for thermal and sound insulation?',
                answer: 'AAC blocks have a thermal conductivity of about 0.14 W/m·K — far lower than clay brick (0.81) — which reduces heating and cooling loads. They also offer a sound reduction of 43–45 dB, making them well suited to homes, hospitals, hotels and schools.',
            },
            {
                question: 'How many blocks do I need for my wall?',
                answer: 'Each block covers about 1.29 sq. ft. of wall face. Use our AAC Calculator — enter your wall area and block size to get the number of blocks, volume in CBM and the Block-Fix Adhesive required.',
            },
            {
                question: 'Do AAC blocks need to be soaked in water before laying?',
                answer: 'No. Unlike clay bricks, AAC blocks should not be soaked. Brush away loose dust before applying adhesive. In hot weather, lightly dampening the surface with a wet sponge is enough to prevent rapid moisture suction.',
            },
            {
                question: 'Can I cut AAC blocks or run wiring through them?',
                answer: 'Yes. AAC blocks can be cut, drilled, sanded and chased with standard carbon steel tools, which makes electrical and plumbing conduit installation simple and precise.',
            },
        ],
    },
    {
        key: 'panels',
        label: 'AAC Panels',
        items: [
            {
                question: 'What sizes are available for AAC panels?',
                answer: `Standard panels are 3000 mm long and 600 mm wide, in thicknesses of ${list(PANEL_THICKNESSES_MM)} mm. Contact us for project-specific lengths.`,
            },
            {
                question: 'Are AAC panels reinforced?',
                answer: 'Yes. Great Wall AAC Panels contain corrosion-protected, high-tensile steel reinforcement (tensile strength above 500 N/mm²), giving them the strength for long-term stability and load-bearing performance.',
            },
            {
                question: 'How much faster is construction with AAC panels?',
                answer: 'Panels can be installed up to four times faster than AAC blocks. The tongue-and-groove design allows one installer to complete more than 10 square metres per day.',
            },
            {
                question: 'Do AAC panel walls need coping or bond beams?',
                answer: 'No. AAC panels provide structural stability for wall heights of up to 6 metres without coping or bond beams, reducing material, time and labor costs.',
            },
            {
                question: 'What is the fire and sound rating of AAC panels?',
                answer: 'AAC panels carry a fire rating of up to 4 hours and an STC sound insulation rating of 43–45 dB.',
            },
            {
                question: 'When should I choose panels instead of blocks?',
                answer: 'Panels suit projects where speed and usable floor area matter most — large partition walls, apartments and commercial fit-outs — because they go up quickly and the thinner wall profile frees up carpet area. Blocks are more flexible for walls with many openings or irregular layouts.',
            },
        ],
    },
    {
        key: 'block-fix-adhesive',
        label: 'Block-Fix Adhesive',
        items: [
            {
                question: 'Why use Block-Fix Adhesive instead of sand-cement mortar?',
                answer: 'Sand-cement mortar needs a thick 12–15 mm joint, creates thermal bridges, adds dead weight and requires water curing. Block-Fix Adhesive is applied as a thin 3–5 mm bed, gives higher bond strength (above 0.41 MPa), prevents shrinkage cracks and needs no curing.',
            },
            {
                question: 'How much area does one bag cover?',
                answer: 'One 25 kg bag covers approximately 50–60 sq. ft. of wall at 3 mm joint thickness.',
            },
            {
                question: 'How do I mix Block-Fix Adhesive?',
                answer: 'Add about 4.5 litres of clean water to a 25 kg bag and mix to a smooth, lump-free paste. The mixed adhesive has a working time of approximately 30 minutes.',
            },
            {
                question: 'Does Block-Fix Adhesive need water curing?',
                answer: 'No. Its water-retention polymers keep moisture in the joint so the cement hydrates fully without external spraying, saving water and labor.',
            },
            {
                question: 'What is the shelf life and how should it be stored?',
                answer: 'Block-Fix Adhesive has a shelf life of 12 months from the date of manufacture when stored in its sealed bag in a cool, dry place.',
            },
            {
                question: 'Can it be used for AAC panels and exterior walls?',
                answer: 'Yes. It is formulated for laying both AAC blocks and panels, in interior and exterior wall applications.',
            },
        ],
    },
    {
        key: 'power-mesh',
        label: 'Power Mesh',
        items: [
            {
                question: 'What is Power Mesh used for?',
                answer: 'Power Mesh is a reinforcing mesh that controls shrinkage and settlement cracks at masonry joints. It is used on walls, beams, lintels and door/window joints, and where masonry meets concrete.',
            },
            {
                question: 'Which wall types can Power Mesh be used with?',
                answer: 'It works with AAC blocks, clay bricks, concrete masonry and internal partition walls.',
            },
            {
                question: 'What roll sizes are available?',
                answer: 'Standard rolls are 25 metres long, in widths of 50 mm, 75 mm and 100 mm, with a 5 mm x 5 mm mesh size.',
            },
            {
                question: 'Is Power Mesh difficult to install?',
                answer: 'No. It is lightweight and flexible, cuts easily to size, and is embedded in the plaster or bed joint during normal construction.',
            },
        ],
    },
];

export const getFaqs = (key) => FAQ_PRODUCTS.find((p) => p.key === key);
