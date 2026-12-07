// Single source of truth for company contact details.
// Header, Contact page, Footer and the WhatsApp button all read from here,
// so a number or address only ever needs changing in one place.

export const CONTACT = {
    email: 'info@greatwallaacblocks.com',
    phoneDisplay: '+880 1335 118 773',
    phoneTel: '+8801335118773',
    whatsapp: '8801335118773',
};

export const SOCIAL = {
    youtube: 'https://www.youtube.com/@GreatWallAACBlocksandPanels',
};

export const LOCATIONS = {
    headOffice: {
        label: 'Head Office',
        address: 'Navana Zohura Square (12th Floor), 28 Kazi Nazrul Islam Avenue, Banglamotor, Dhaka-1000',
        mapEmbed:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6136.65707468825!2d90.39705862329069!3d23.745930515109507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b89619b141f3%3A0x8a108b598fcefadb!2sNavana%20Zohura%20Square!5e0!3m2!1sen!2sbd!4v1753583129199!5m2!1sen!2sbd',
        directions: 'https://www.google.com/maps/search/?api=1&query=Navana+Zohura+Square+Banglamotor+Dhaka',
    },
    factory: {
        label: 'Factory',
        address: 'Kholapara, Kaliganj, Gazipur, Bangladesh',
        // Area-level map. For an exact pin: open the factory in Google Maps on a computer →
        // Share → "Embed a map" → copy the src="…" link and paste it here.
        mapEmbed: 'https://maps.google.com/maps?q=Kholapara%2C%20Kaliganj%2C%20Gazipur%2C%20Bangladesh&z=14&output=embed',
        // Exact factory location (shared by the client)
        directions: 'https://maps.app.goo.gl/jh4cJb368kbzfDQJ8',
    },
};
