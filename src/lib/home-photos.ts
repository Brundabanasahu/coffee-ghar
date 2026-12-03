const u = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

/** Home page photography (Unsplash License). Hot-linked, like the product photos. */
export const HOME_PHOTOS = {
  hero: u("1507133750040-4a8f57021571", 1800),
  whole: u("1580933073521-dc49ac0d4e6a", 900),
  ground: u("1497935586351-b67a49e012bf", 900),
  blend: u("1512568400610-62da28bc8a13", 900),
  banner: u("1447933601403-0c6688de566e", 1400),
};
