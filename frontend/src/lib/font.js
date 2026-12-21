// Outfit is the site-wide font. Loaded once here so the theme (MUI text)
// and the root layout (plain text, links, inputs) use the same font file.
import { Outfit } from 'next/font/google';

export const outfit = Outfit({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
});
