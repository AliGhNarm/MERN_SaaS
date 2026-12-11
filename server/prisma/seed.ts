import { PrismaClient, BookingStatus, DeliveryZone, VenueType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🥂 Seeding Maison Éclat luxury database...');

  // Clean slate for idempotent re-seeding
  await prisma.trackingEvent.deleteMany();
  await prisma.bookingItem.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.packageItem.deleteMany();
  await prisma.eventPackage.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 1. Users (Admin, Staff, Demo Client + VIP CRM Clients)
  const adminHash = await bcrypt.hash('Admin123!', 10);
  const staffHash = await bcrypt.hash('Staff123!', 10);
  const clientHash = await bcrypt.hash('Client123!', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@maisoneclat.com',
      passwordHash: adminHash,
      fullName: 'Claire Valmont',
      phone: '+1 (514) 555-0100',
      role: 'ADMIN',
      preferredLang: 'en',
      notes: 'Operations Director & Founder',
    },
  });

  await prisma.user.create({
    data: {
      email: 'logistics@maisoneclat.com',
      passwordHash: staffHash,
      fullName: 'Marc-Antoine Delacroix',
      phone: '+1 (514) 555-0102',
      role: 'STAFF',
      preferredLang: 'fr',
      notes: 'Lead White-Glove Installation Captain',
    },
  });

  const demoClient = await prisma.user.create({
    data: {
      email: 'client@maisoneclat.com',
      passwordHash: clientHash,
      fullName: 'Camille Laurent',
      phone: '+1 (514) 555-0194',
      role: 'CLIENT',
      preferredLang: 'en',
      notes: 'VIP Private Client — prefers ivory bouclé seating, warm 2700K lighting, and morning white-glove setup.',
      savedAddresses: [
        {
          id: 'addr-1',
          label: 'Château Saint-Ambroise Pavilion',
          address: '4020 Rue Saint-Ambroise, Montréal, QC H4C 2C7',
          venueType: 'INDOOR',
          deliveryZone: 'METRO_CORE',
        },
        {
          id: 'addr-2',
          label: 'Domaine des Cèdres Estate',
          address: '188 Chemin du Lac-Écho, Prévost, QC J0R 1T0',
          venueType: 'OUTDOOR_GRASS',
          deliveryZone: 'ESTATE_REGIONAL',
        },
      ],
    },
  });

  const vipClients = await Promise.all([
    prisma.user.create({
      data: {
        email: 'julian.vance@ateliervance.com',
        passwordHash: clientHash,
        fullName: 'Julian Vance',
        phone: '+1 (514) 555-0241',
        role: 'CLIENT',
        preferredLang: 'en',
        notes: 'Creative Director — hosts quarterly rooftop fashion launches. High LTV repeat account.',
        savedAddresses: [
          {
            id: 'addr-jv-1',
            label: 'Skyline Penthouse Terrace',
            address: '1250 Boulevard René-Lévesque O, Montréal, QC',
            venueType: 'OUTDOOR_PAVED',
            deliveryZone: 'METRO_CORE',
          },
        ],
      },
    }),
    prisma.user.create({
      data: {
        email: 'sophie.moreau@maisonmoreau.fr',
        passwordHash: clientHash,
        fullName: 'Sophie Moreau',
        phone: '+33 6 12 45 89 10',
        role: 'CLIENT',
        preferredLang: 'fr',
        notes: 'Organisatrice de mariages haute couture — exige des livraisons ponctuelles à la minute.',
      },
    }),
    prisma.user.create({
      data: {
        email: 'alexandre.beaumont@fondationlumiere.org',
        passwordHash: clientHash,
        fullName: 'Alexandre Beaumont',
        phone: '+1 (514) 555-0388',
        role: 'CLIENT',
        preferredLang: 'fr',
        notes: 'Directeur des galas annuels — commandes récurrentes de 200+ convives.',
      },
    }),
    prisma.user.create({
      data: {
        email: 'elena.rostova@verveevents.co',
        passwordHash: clientHash,
        fullName: 'Elena Rostova',
        phone: '+1 (416) 555-0712',
        role: 'CLIENT',
        preferredLang: 'en',
        notes: 'Luxury estate wedding planner — frequently books Sailcloth Marquees and Crystal Chandeliers.',
      },
    }),
  ]);

  // 2. Categories (6)
  const categoriesData = [
    {
      slug: 'tents-marquees',
      nameEn: 'Tents & Marquees',
      nameFr: 'Tentes & Chapiteaux',
      descriptionEn: 'Architectural sailcloth pavilions and clear-span glass marquees.',
      descriptionFr: 'Pavillons en toile nautique et chapiteaux vitrés panoramiques.',
      icon: 'Tent',
      sortOrder: 1,
    },
    {
      slug: 'luxury-seating',
      nameEn: 'Luxury Seating',
      nameFr: 'Assises & Salons Lounge',
      descriptionEn: 'Sculptural lounge sofas, velvet armchairs, and gala banquet seating.',
      descriptionFr: 'Canapés courbes, fauteuils en velours et chaises de réception d’exception.',
      icon: 'Armchair',
      sortOrder: 2,
    },
    {
      slug: 'tables-linens',
      nameEn: 'Tables & Linens',
      nameFr: 'Tables & Linge de Table',
      descriptionEn: 'Handcrafted oak harvest tables, marble highboys, and silk-velvet drapery.',
      descriptionFr: 'Tables de banquet en chêne massif, mange-debout en marbre et nappes en velours de soie.',
      icon: 'Utensils',
      sortOrder: 3,
    },
    {
      slug: 'lighting-chandeliers',
      nameEn: 'Lighting & Chandeliers',
      nameFr: 'Lustres & Scénographie Lumineuse',
      descriptionEn: 'Bohemian crystal chandeliers, warm bistro canopies, and wireless uplighting.',
      descriptionFr: 'Lustres en cristal de Bohême, ciels de guirlandes chaudes et éclairage architectural.',
      icon: 'Sparkles',
      sortOrder: 4,
    },
    {
      slug: 'tableware-barware',
      nameEn: 'Tableware & Barware',
      nameFr: 'Arts de la Table & Bars',
      descriptionEn: 'Limoges porcelain, brushed gold flatware, crystal coupes, and sculptural bars.',
      descriptionFr: 'Porcelaine de Limoges, couverts or brossé, coupes en cristal et comptoirs de bar sculpturaux.',
      icon: 'Wine',
      sortOrder: 5,
    },
    {
      slug: 'sound-stages-entertainment',
      nameEn: 'Sound, Stages & Photo Booths',
      nameFr: 'Son, Scènes & Animations',
      descriptionEn: 'Concert-grade audio, editorial 360° photo booths, and bespoke celebration installations.',
      descriptionFr: 'Sonorisation de concert, photobooths éditoriaux 360° et installations sur mesure.',
      icon: 'Music',
      sortOrder: 6,
    },
  ];

  const categories = await Promise.all(
    categoriesData.map((c) => prisma.category.create({ data: c }))
  );
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  // 3. Inventory Items (18 luxury rental pieces)
  const itemsData = [
    // Tents & Marquees
    {
      sku: 'ME-TNT-001',
      categorySlug: 'tents-marquees',
      nameEn: '44x83ft Sailcloth Marquee Pavilion',
      nameFr: 'Chapiteau Toile Nautique 13×25 m',
      descriptionEn:
        'Translucent sculpted sailcloth canopy supported by hand-turned spruce poles, glowing warmly under evening chandeliers for up to 220 seated guests.',
      descriptionFr:
        'Toile nautique translucide soutenue par des mâts en épicéa tournés à la main, diffusant une lueur dorée en soirée pour jusqu’à 220 convives assis.',
      pricePerDay: 2850,
      securityDeposit: 950,
      replacementValue: 32000,
      totalQuantity: 4,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
      specsJson: { capacity: '220 guests', dimensions: '44 x 83 ft', surface: 'Grass or Weighted Ballast' },
    },
    {
      sku: 'ME-TNT-002',
      categorySlug: 'tents-marquees',
      nameEn: 'Clear-Top Glass Conservatory Tent',
      nameFr: 'Orangerie Transparente Panoramique',
      descriptionEn:
        'Architectural black-anodized frame with crystal-clear roof panels for starlit dinners, rooftop receptions, and estate garden galas.',
      descriptionFr:
        'Structure architecturale noir anodisé à toiture cristalline pour dîners sous les étoiles et galas en jardins de domaine.',
      pricePerDay: 3400,
      securityDeposit: 1200,
      replacementValue: 41000,
      totalQuantity: 3,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=85',
      specsJson: { capacity: '180 guests', dimensions: '40 x 60 ft', finish: 'Obsidian Frame' },
    },
    {
      sku: 'ME-TNT-003',
      categorySlug: 'tents-marquees',
      nameEn: 'Riviera Scalloped Lounge Canopy',
      nameFr: 'Pavillon Lounge Festonné Riviera',
      descriptionEn:
        'Intimate 20x20ft ivory linen-trimmed pergola canopy ideal for outdoor champagne bars, jazz trios, or shaded garden lounges.',
      descriptionFr:
        'Pavillon intime 6×6 m bordé de lin ivoire, parfait pour un bar à champagne extérieur, un trio de jazz ou un salon de jardin ombragé.',
      pricePerDay: 890,
      securityDeposit: 300,
      replacementValue: 7800,
      totalQuantity: 8,
      maintenanceQuantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&w=1200&q=85',
      specsJson: { capacity: '40 guests', dimensions: '20 x 20 ft', trim: 'Champagne Fringe' },
    },

    // Luxury Seating
    {
      sku: 'ME-SEA-001',
      categorySlug: 'luxury-seating',
      nameEn: 'Champagne Gold Chiavari Chair',
      nameFr: 'Chaise Chiavari Or Champagne',
      descriptionEn:
        'Hand-burnished champagne gold ballroom chair paired with a tailored ivory silk-weave seat cushion.',
      descriptionFr:
        'Chaise de bal finition or champagne patiné à la main, accompagnée d’un coussin sur mesure en tissage de soie ivoire.',
      pricePerDay: 14,
      securityDeposit: 5,
      replacementValue: 145,
      totalQuantity: 500,
      maintenanceQuantity: 12,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85',
      specsJson: { finish: 'Brushed Champagne Gold', cushion: 'Ivory Silk-Weave Included' },
    },
    {
      sku: 'ME-SEA-002',
      categorySlug: 'luxury-seating',
      nameEn: 'Tuscan Cross-Back Oak Chair',
      nameFr: 'Chaise Bistrot Croisée en Chêne',
      descriptionEn:
        'Warm honey-stained European oak dining chair with ergonomic curved backrest and French linen tie cushion.',
      descriptionFr:
        'Chaise de réception en chêne européen teinte miel avec dossier courbé ergonomique et galette en lin français.',
      pricePerDay: 16,
      securityDeposit: 6,
      replacementValue: 165,
      totalQuantity: 360,
      maintenanceQuantity: 6,
      imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85',
      specsJson: { material: 'Solid European Oak', cushion: 'Natural French Linen' },
    },
    {
      sku: 'ME-SEA-003',
      categorySlug: 'luxury-seating',
      nameEn: 'Serpentine Ivory Bouclé Lounge Sofa',
      nameFr: 'Canapé Courbe en Bouclette Ivoire',
      descriptionEn:
        'Architectural 3-meter curved banquette upholstered in Belgian ivory bouclé with recessed brass plinth.',
      descriptionFr:
        'Banquette architecturale courbe de 3 mètres revêtue de bouclette belge ivoire sur socle en laiton brossé.',
      pricePerDay: 420,
      securityDeposit: 200,
      replacementValue: 4800,
      totalQuantity: 16,
      maintenanceQuantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
      specsJson: { seating: '5-6 guests', upholstery: 'Belgian Ivory Bouclé', base: 'Brushed Brass' },
    },
    {
      sku: 'ME-SEA-004',
      categorySlug: 'luxury-seating',
      nameEn: 'Noir Velvet Chesterfield Club Sofa',
      nameFr: 'Canapé Chesterfield Velours Noir',
      descriptionEn:
        'Deep button-tufted obsidian velvet lounge sofa curated for midnight rooftop soirées and VIP cocktail lounges.',
      descriptionFr:
        'Canapé capitonné profond en velours obsidienne, pensé pour les soirées rooftop et salons VIP.',
      pricePerDay: 380,
      securityDeposit: 180,
      replacementValue: 4200,
      totalQuantity: 14,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=85',
      specsJson: { seating: '3-4 guests', upholstery: 'Italian Matte Velvet', color: 'Obsidian' },
    },

    // Tables & Linens
    {
      sku: 'ME-TBL-001',
      categorySlug: 'tables-linens',
      nameEn: 'Artisanal Farmwood Banquet Table (10ft)',
      nameFr: 'Table de Banquet en Chêne Massif (3 m)',
      descriptionEn:
        'Reclaimed white-oak estate table seating 10-12 guests effortlessly with satin wax patina—no linen required.',
      descriptionFr:
        'Table de domaine en chêne blanc patiné à la cire satinée accueillant 10 à 12 convives avec naturel et raffinement.',
      pricePerDay: 145,
      securityDeposit: 50,
      replacementValue: 1850,
      totalQuantity: 45,
      maintenanceQuantity: 2,
      imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
      specsJson: { capacity: '10-12 guests', dimensions: '120 x 42 in', finish: 'Natural Satin Oak' },
    },
    {
      sku: 'ME-TBL-002',
      categorySlug: 'tables-linens',
      nameEn: 'Calacatta Marble & Brass Cocktail Table',
      nameFr: 'Mange-Debout Marbre Calacatta & Laiton',
      descriptionEn:
        'Honed Italian marble bistro highboy resting on a fluted champagne brass column for upscale cocktail hours.',
      descriptionFr:
        'Mange-debout en marbre italien adouci reposant sur une colonne cannelée en laiton champagne.',
      pricePerDay: 85,
      securityDeposit: 35,
      replacementValue: 920,
      totalQuantity: 40,
      maintenanceQuantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=85',
      specsJson: { height: '42 in', diameter: '30 in', top: 'Honed Calacatta Marble' },
    },
    {
      sku: 'ME-TBL-003',
      categorySlug: 'tables-linens',
      nameEn: 'Champagne Silk-Velvet Floor-Length Linen',
      nameFr: 'Nappe Longue Velours de Soie Champagne',
      descriptionEn:
        'Lustrous floor-draping silk-velvet tablecloth pressed and steamed in-house, catching candlelight with soft luminosity.',
      descriptionFr:
        'Nappe retombant jusqu’au sol en velours de soie pressée à la vapeur dans nos ateliers, captant la lueur des bougies.',
      pricePerDay: 58,
      securityDeposit: 20,
      replacementValue: 280,
      totalQuantity: 120,
      maintenanceQuantity: 4,
      imageUrl: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1200&q=85',
      specsJson: { size: '132 in Round / Banquet', fabric: 'Heavyweight Silk-Velvet' },
    },

    // Lighting & Chandeliers
    {
      sku: 'ME-LGT-001',
      categorySlug: 'lighting-chandeliers',
      nameEn: 'Versailles Bohemian Crystal Chandelier',
      nameFr: 'Lustre Versailles en Cristal de Bohême',
      descriptionEn:
        'Twelve-arm cascading crystal chandelier on warm brass armature with wireless DMX dimming for dramatic tent or ballroom centerpieces.',
      descriptionFr:
        'Lustre à douze bras en cristal taillé sur armature laiton chaleureux avec variateur DMX sans fil pour chapiteaux et salles de bal.',
      pricePerDay: 495,
      securityDeposit: 220,
      replacementValue: 5400,
      totalQuantity: 12,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
      specsJson: { diameter: '44 in', bulbs: '2700K Warm Dimming LED', rigging: 'Certified Truss Hardware' },
    },
    {
      sku: 'ME-LGT-002',
      categorySlug: 'lighting-chandeliers',
      nameEn: 'Warm Amber Bistro Canopy (100ft Run)',
      nameFr: 'Ciel de Guirlandes Ambrées (30 m)',
      descriptionEn:
        'Commercial-grade shatterproof Edison filament festoon strands on matte black cabling for intimate courtyard glow.',
      descriptionFr:
        'Guirlandes guinguette haut de gamme à filaments ambrés incassables sur câble noir mat pour une atmosphère envoûtante.',
      pricePerDay: 165,
      securityDeposit: 45,
      replacementValue: 680,
      totalQuantity: 35,
      maintenanceQuantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85',
      specsJson: { length: '100 ft', colorTemp: '2200K Vintage Amber', dimmer: 'Included' },
    },
    {
      sku: 'ME-LGT-003',
      categorySlug: 'lighting-chandeliers',
      nameEn: 'Architectural Wireless Uplight Suite (Set of 8)',
      nameFr: 'Pack Éclairage Architectural Sans Fil (8 Unités)',
      descriptionEn:
        'Battery-powered cinema-grade RGBAW uplights tailored to wash columns, foliage, and drapery in champagne or candlelight tones.',
      descriptionFr:
        'Projecteurs architecturaux sur batterie de qualité cinéma pour sublimer colonnes, feuillages et tentures dans des teintes champagne.',
      pricePerDay: 290,
      securityDeposit: 120,
      replacementValue: 3200,
      totalQuantity: 20,
      maintenanceQuantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85',
      specsJson: { units: '8 wireless fixtures', battery: '14-hour runtime', control: 'iPad DMX Preset' },
    },

    // Tableware & Barware
    {
      sku: 'ME-TBW-001',
      categorySlug: 'tableware-barware',
      nameEn: 'Limoges Porcelain & Brushed Gold Place Setting',
      nameFr: 'Service Porcelaine de Limoges & Couverts Or Brossé',
      descriptionEn:
        'Complete 9-piece place setting: gold-rimmed charger, dinner & salad plates, 5-piece brushed gold flatware, and hemstitched linen napkin.',
      descriptionFr:
        'Service complet 9 pièces : assiette de présentation filet or, assiettes dîner et entrée, couverts 5 pièces or brossé et serviette en lin.',
      pricePerDay: 22,
      securityDeposit: 8,
      replacementValue: 185,
      totalQuantity: 450,
      maintenanceQuantity: 10,
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
      specsJson: { pieces: '9 per guest', material: 'Limoges Fine China & 18/10 PVD Gold' },
    },
    {
      sku: 'ME-TBW-002',
      categorySlug: 'tableware-barware',
      nameEn: 'Hand-Cut Crystal Champagne Coupe Tower (60 Glasses)',
      nameFr: 'Pyramide de Coupes à Champagne en Cristal (60 Verres)',
      descriptionEn:
        'Sculptural 5-tier vintage crystal coupe ensemble complete with mirrored brass drip tray for unforgettable toast moments.',
      descriptionFr:
        'Pyramide sculpturale de 5 étages en cristal taillé accompagnée de son plateau miroir en laiton pour un toast mémorable.',
      pricePerDay: 240,
      securityDeposit: 110,
      replacementValue: 1600,
      totalQuantity: 14,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=85',
      specsJson: { glasses: '60 hand-cut coupes', tiers: '5 tiers', base: 'Mirrored Brass Plinth' },
    },
    {
      sku: 'ME-TBW-003',
      categorySlug: 'tableware-barware',
      nameEn: 'Fluted Brass & Smoked Mirror 8ft Bar Counter',
      nameFr: 'Comptoir de Bar Laiton Cannelé & Miroir Fumé (2,4 m)',
      descriptionEn:
        'Bespoke curved architectural bar front clad in vertical fluted brass reeds and bronze mirror with hidden bartender work shelves.',
      descriptionFr:
        'Bar architectural habillé de cannelures en laiton et miroir bronze avec plan de travail professionnel dissimulé pour mixologues.',
      pricePerDay: 640,
      securityDeposit: 250,
      replacementValue: 6500,
      totalQuantity: 8,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1516997121675-4c2d1684aa3e?auto=format&fit=crop&w=1200&q=85',
      specsJson: { length: '8 ft', finish: 'Fluted Brass & Quartz Top', bartenders: 'Fits 2' },
    },

    // Sound, Stages & Photo Booths
    {
      sku: 'ME-ENT-001',
      categorySlug: 'sound-stages-entertainment',
      nameEn: '360° Editorial Glam Photo & Video Studio',
      nameFr: 'Studio Photo & Vidéo Éditorial 360° Glam',
      descriptionEn:
        'Slow-motion cinematic 360° glass platform with diffused beauty ring light, custom gold overlay branding, and instant AirDrop/SMS gallery.',
      descriptionFr:
        'Plateforme vitrée 360° cinématographique avec éclairage beauté diffus, habillage doré personnalisé et partage instantané sur mobile.',
      pricePerDay: 890,
      securityDeposit: 350,
      replacementValue: 9200,
      totalQuantity: 6,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=85',
      specsJson: { capacity: '4 guests per spin', output: '4K Slow-Motion + Custom Monogram' },
    },
    {
      sku: 'ME-ENT-002',
      categorySlug: 'sound-stages-entertainment',
      nameEn: 'Concert-Grade PA & Dual Wireless Mic Suite',
      nameFr: 'Système Sonorisation Concert & Micros Sans Fil',
      descriptionEn:
        'Crisp line-array column speakers in satin white or matte black, twin subwoofers, digital mixer, and Shure wireless handheld & lapel microphones.',
      descriptionFr:
        'Colonnes acoustiques haute définition blanc satiné ou noir mat, caissons de basses, console numérique et micros sans fil Shure.',
      pricePerDay: 720,
      securityDeposit: 300,
      replacementValue: 11500,
      totalQuantity: 8,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=85',
      specsJson: { coverage: 'Up to 350 guests', mics: '2 Handheld + 2 Lapel', finish: 'White / Noir' },
    },
    {
      sku: 'ME-ENT-003',
      categorySlug: 'sound-stages-entertainment',
      nameEn: 'Château Blanc Luxury Bridal Bounce Pavilion',
      nameFr: 'Château Gonflable Blanc Couture',
      descriptionEn:
        'All-white matte architectural bounce château with floral rigging rings—an iconic editorial centerpiece for modern weddings and garden fêtes.',
      descriptionFr:
        'Château gonflable architectural blanc mat équipé d’anneaux pour compositions florales — pièce maîtresse éditoriale des réceptions modernes.',
      pricePerDay: 650,
      securityDeposit: 250,
      replacementValue: 4900,
      totalQuantity: 5,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
      specsJson: { dimensions: '15 x 15 x 14 ft', color: 'Matte Pure White', floralHooks: 'Included' },
    },
  ];

  const createdItems = await Promise.all(
    itemsData.map(({ categorySlug, ...item }) =>
      prisma.inventoryItem.create({
        data: {
          ...item,
          categoryId: catBySlug.get(categorySlug)!.id,
        },
      })
    )
  );
  const itemBySku = new Map(createdItems.map((i) => [i.sku, i]));

  // 4. Turnkey Curated Event Packages (4)
  const packagesData = [
    {
      slug: 'grand-wedding-reception',
      nameEn: 'The Grand Wedding Reception',
      nameFr: 'Le Grand Mariage d’Exception',
      taglineEn: 'Architectural sailcloth pavilion, bohemian crystal chandeliers & Limoges table architecture.',
      taglineFr: 'Chapiteau en toile nautique, lustres en cristal de Bohême et art de la table en porcelaine de Limoges.',
      descriptionEn:
        'Our signature all-encompassing estate wedding collection. Engineered for timeless elegance with sailcloth shelter, solid oak harvest seating, cascading crystal illumination, and champagne coupe ceremony toast.',
      descriptionFr:
        'Notre collection signature dédiée aux mariages de domaine. Pensée pour une élégance intemporelle mêlant toile nautique lumineuse, chaises or champagne, lustres en cristal et pyramide de coupes.',
      basePrice: 8950,
      recommendedGuests: 100,
      imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=85',
      hoverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
      items: [
        { sku: 'ME-TNT-001', quantity: 1 },
        { sku: 'ME-SEA-001', quantity: 100 },
        { sku: 'ME-TBL-001', quantity: 10 },
        { sku: 'ME-LGT-001', quantity: 3 },
        { sku: 'ME-TBW-001', quantity: 100 },
        { sku: 'ME-TBW-002', quantity: 2 },
        { sku: 'ME-TBW-003', quantity: 1 },
      ],
    },
    {
      slug: 'midnight-rooftop-lounge',
      nameEn: 'Midnight Rooftop Lounge',
      nameFr: 'Salon Rooftop Minuit',
      taglineEn: 'Obsidian velvet lounges, fluted brass mixology bar, wireless uplighting & 360° glam studio.',
      taglineFr: 'Salons en velours obsidienne, bar en laiton cannelé, éclairage architectural et studio 360°.',
      descriptionEn:
        'Designed for fashion launches, milestone soirées, and skyline cocktail parties. Pairs sculpted noir velvet seating with Calacatta marble highboys, dramatic amber lighting, and concert-grade audio.',
      descriptionFr:
        'Conçu pour les lancements mode, anniversaires d’exception et cocktails sur toit-terrasse. Associe salons velours noir, mange-debout en marbre Calacatta et sonorisation de concert.',
      basePrice: 5400,
      recommendedGuests: 100,
      imageUrl: 'https://images.unsplash.com/photo-1516997121675-4c2d1684aa3e?auto=format&fit=crop&w=1400&q=85',
      hoverImageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85',
      items: [
        { sku: 'ME-SEA-004', quantity: 4 },
        { sku: 'ME-SEA-003', quantity: 2 },
        { sku: 'ME-TBL-002', quantity: 10 },
        { sku: 'ME-TBW-003', quantity: 2 },
        { sku: 'ME-LGT-003', quantity: 2 },
        { sku: 'ME-ENT-001', quantity: 1 },
        { sku: 'ME-ENT-002', quantity: 1 },
      ],
    },
    {
      slug: 'garden-soiree',
      nameEn: 'Garden Soirée',
      nameFr: 'Soirée aux Jardins',
      taglineEn: 'Tuscan oak seating, Riviera lounge canopies, warm bistro light canopies & bouclé vignettes.',
      taglineFr: 'Chaises en chêne toscan, pavillons Riviera, ciel de guirlandes ambrées et salons en bouclette.',
      descriptionEn:
        'Effortless Provençal warmth for rehearsal dinners, bridal brunches, and sunlit estate celebrations with organic oak textures, scalloped linen shade, and amber festoon glow.',
      descriptionFr:
        'La douceur provençale réinventée pour les dîners de répétition, brunchs et réceptions champêtres chic, alliant chêne massif, lin ivoire et guirlandes ambrées.',
      basePrice: 4650,
      recommendedGuests: 80,
      imageUrl: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&w=1400&q=85',
      hoverImageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1400&q=85',
      items: [
        { sku: 'ME-TNT-003', quantity: 2 },
        { sku: 'ME-SEA-002', quantity: 80 },
        { sku: 'ME-SEA-003', quantity: 2 },
        { sku: 'ME-TBL-001', quantity: 8 },
        { sku: 'ME-LGT-002', quantity: 4 },
        { sku: 'ME-TBW-001', quantity: 80 },
      ],
    },
    {
      slug: 'corporate-gala',
      nameEn: 'Corporate Gala',
      nameFr: 'Gala d’Entreprise Prestige',
      taglineEn: 'Clear-top glass conservatory, silk-velvet dining, crystal chandeliers & keynote PA suite.',
      taglineFr: 'Orangerie vitrée panoramique, nappages velours de soie, lustres en cristal et sonorisation keynote.',
      descriptionEn:
        'Turnkey executive hospitality crafted for black-tie charity auctions, investor summits, and luxury brand dinners—complete with keynote wireless microphones and dramatic architectural lighting.',
      descriptionFr:
        'Hospitalité d’affaires clés en main pour galas caritatifs, sommets exécutifs et dîners de maisons de luxe, incluant sonorisation complète et mise en lumière architecturale.',
      basePrice: 9800,
      recommendedGuests: 150,
      imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=85',
      hoverImageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
      items: [
        { sku: 'ME-TNT-002', quantity: 1 },
        { sku: 'ME-SEA-001', quantity: 150 },
        { sku: 'ME-TBL-003', quantity: 18 },
        { sku: 'ME-LGT-001', quantity: 4 },
        { sku: 'ME-LGT-003', quantity: 3 },
        { sku: 'ME-TBW-001', quantity: 150 },
        { sku: 'ME-TBW-003', quantity: 2 },
        { sku: 'ME-ENT-002', quantity: 1 },
      ],
    },
  ];

  const createdPackages = await Promise.all(
    packagesData.map(({ items, ...pkg }) =>
      prisma.eventPackage.create({
        data: {
          ...pkg,
          items: {
            create: items.map((pi) => ({
              inventoryItemId: itemBySku.get(pi.sku)!.id,
              quantity: pi.quantity,
            })),
          },
        },
        include: { items: true },
      })
    )
  );
  const pkgBySlug = new Map(createdPackages.map((p) => [p.slug, p]));

  // 5. Realistic Bookings across all 7 Kanban statuses & multiple months
  const now = new Date();
  const makeDate = (daysOffset: number) => {
    const d = new Date(now.getTime());
    d.setUTCDate(d.getUTCDate() + daysOffset);
    d.setUTCHours(10, 0, 0, 0);
    return d;
  };

  interface SeedBookingSpec {
    trackingCode: string;
    user: { id: string; fullName: string; email: string; phone: string | null };
    eventType: string;
    guestCount: number;
    venueType: VenueType;
    venueAddress: string;
    deliveryZone: DeliveryZone;
    startOffset: number;
    endOffset: number;
    deliveryWindow: string;
    whiteGloveSetup: boolean;
    damageWaiver: boolean;
    status: BookingStatus;
    assignedCrew: string;
    packageSlug?: string;
    extraItems?: Array<{ sku: string; quantity: number }>;
    notes?: string;
  }

  const bookingSpecs: SeedBookingSpec[] = [
    {
      trackingCode: 'ME-2026-1001',
      user: demoClient,
      eventType: 'Luxury Wedding',
      guestCount: 140,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '188 Chemin du Lac-Écho, Prévost, QC J0R 1T0',
      deliveryZone: 'ESTATE_REGIONAL',
      startOffset: 3,
      endOffset: 5,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'DISPATCHED',
      assignedCrew: 'Marc-Antoine Delacroix — Fleet #02',
      packageSlug: 'grand-wedding-reception',
      extraItems: [{ sku: 'ME-ENT-003', quantity: 1 }],
      notes: 'Ceremony begins at 16:00. Chandelier rigging inspected with estate manager.',
    },
    {
      trackingCode: 'ME-2026-1002',
      user: vipClients[0],
      eventType: 'Brand Launch',
      guestCount: 110,
      venueType: 'OUTDOOR_PAVED',
      venueAddress: '1250 Boulevard René-Lévesque O, Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: 1,
      endOffset: 2,
      deliveryWindow: '11:00 – 14:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'SETUP_COMPLETE',
      assignedCrew: 'Sébastien Roy — Fleet #01',
      packageSlug: 'midnight-rooftop-lounge',
      notes: 'Service elevator reserved via concierge desk B2.',
    },
    {
      trackingCode: 'ME-2026-1003',
      user: vipClients[1],
      eventType: 'Garden Soirée',
      guestCount: 85,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '450 Avenue des Pins, Westmount, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: 0,
      endOffset: 1,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'EVENT_ACTIVE',
      assignedCrew: 'Élodie Tremblay — Fleet #04',
      packageSlug: 'garden-soiree',
      extraItems: [{ sku: 'ME-TBW-002', quantity: 1 }],
      notes: 'Champagne coupe tower styled beside olive tree courtyard.',
    },
    {
      trackingCode: 'ME-2026-1004',
      user: vipClients[2],
      eventType: 'Corporate Gala',
      guestCount: 180,
      venueType: 'INDOOR',
      venueAddress: '380 Rue Saint-Antoine O, Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: 9,
      endOffset: 10,
      deliveryWindow: '14:00 – 17:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'PREPPING',
      assignedCrew: 'Marc-Antoine Delacroix — Fleet #02',
      packageSlug: 'corporate-gala',
      notes: 'Press red carpet arrival at 18:30; keynote PA soundcheck at 17:00.',
    },
    {
      trackingCode: 'ME-2026-1005',
      user: vipClients[3],
      eventType: 'Luxury Wedding',
      guestCount: 120,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '920 Chemin des Patriotes, Saint-Denis-sur-Richelieu, QC',
      deliveryZone: 'ESTATE_REGIONAL',
      startOffset: 18,
      endOffset: 20,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'CONFIRMED',
      assignedCrew: 'Unassigned — Dispatch Queue',
      packageSlug: 'grand-wedding-reception',
      notes: 'Requires white-glove linen steaming on site.',
    },
    {
      trackingCode: 'ME-2026-1006',
      user: demoClient,
      eventType: 'Private Milestone Dinner',
      guestCount: 60,
      venueType: 'INDOOR',
      venueAddress: '4020 Rue Saint-Ambroise, Montréal, QC H4C 2C7',
      deliveryZone: 'METRO_CORE',
      startOffset: -1,
      endOffset: 0,
      deliveryWindow: '11:00 – 14:00',
      whiteGloveSetup: true,
      damageWaiver: false,
      status: 'PICKUP_SCHEDULED',
      assignedCrew: 'Laurent Gagnon — Retrieval #03',
      extraItems: [
        { sku: 'ME-TBL-001', quantity: 6 },
        { sku: 'ME-SEA-002', quantity: 60 },
        { sku: 'ME-TBW-001', quantity: 60 },
        { sku: 'ME-LGT-001', quantity: 2 },
      ],
      notes: 'Retrieval window confirmed for 09:30 tomorrow morning.',
    },
    {
      trackingCode: 'ME-2026-1007',
      user: vipClients[0],
      eventType: 'Fashion Cocktail',
      guestCount: 130,
      venueType: 'INDOOR',
      venueAddress: '200 Rue de la Commune O, Old Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: 14,
      endOffset: 15,
      deliveryWindow: '14:00 – 17:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'CONFIRMED',
      assignedCrew: 'Sébastien Roy — Fleet #01',
      packageSlug: 'midnight-rooftop-lounge',
    },
    {
      trackingCode: 'ME-2026-1008',
      user: vipClients[1],
      eventType: 'Estate Reception',
      guestCount: 95,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '64 Rue Principale, Knowlton, QC',
      deliveryZone: 'ESTATE_REGIONAL',
      startOffset: 6,
      endOffset: 8,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'PREPPING',
      assignedCrew: 'Élodie Tremblay — Fleet #04',
      packageSlug: 'garden-soiree',
      extraItems: [{ sku: 'ME-ENT-001', quantity: 1 }],
    },
    // Historical Completed Bookings (populates rich multi-month Revenue Analytics)
    {
      trackingCode: 'ME-2026-1009',
      user: demoClient,
      eventType: 'Luxury Wedding',
      guestCount: 150,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '188 Chemin du Lac-Écho, Prévost, QC J0R 1T0',
      deliveryZone: 'ESTATE_REGIONAL',
      startOffset: -18,
      endOffset: -16,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'COMPLETED',
      assignedCrew: 'Marc-Antoine Delacroix — Fleet #02',
      packageSlug: 'grand-wedding-reception',
    },
    {
      trackingCode: 'ME-2026-1010',
      user: vipClients[2],
      eventType: 'Corporate Gala',
      guestCount: 200,
      venueType: 'INDOOR',
      venueAddress: '1000 Rue de la Gauchetière O, Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: -42,
      endOffset: -41,
      deliveryWindow: '11:00 – 14:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'COMPLETED',
      assignedCrew: 'Sébastien Roy — Fleet #01',
      packageSlug: 'corporate-gala',
    },
    {
      trackingCode: 'ME-2026-1011',
      user: vipClients[0],
      eventType: 'Brand Launch',
      guestCount: 110,
      venueType: 'OUTDOOR_PAVED',
      venueAddress: '1250 Boulevard René-Lévesque O, Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: -68,
      endOffset: -67,
      deliveryWindow: '14:00 – 17:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'COMPLETED',
      assignedCrew: 'Élodie Tremblay — Fleet #04',
      packageSlug: 'midnight-rooftop-lounge',
    },
    {
      trackingCode: 'ME-2026-1012',
      user: vipClients[3],
      eventType: 'Garden Soirée',
      guestCount: 90,
      venueType: 'OUTDOOR_GRASS',
      venueAddress: '310 Chemin du Bord-du-Lac, Dorval, QC',
      deliveryZone: 'GREATER_METRO',
      startOffset: -95,
      endOffset: -94,
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'COMPLETED',
      assignedCrew: 'Laurent Gagnon — Fleet #03',
      packageSlug: 'garden-soiree',
    },
    {
      trackingCode: 'ME-2026-1013',
      user: vipClients[1],
      eventType: 'Corporate Gala',
      guestCount: 160,
      venueType: 'INDOOR',
      venueAddress: '900 Boulevard de Maisonneuve O, Montréal, QC',
      deliveryZone: 'METRO_CORE',
      startOffset: -124,
      endOffset: -123,
      deliveryWindow: '11:00 – 14:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      status: 'COMPLETED',
      assignedCrew: 'Marc-Antoine Delacroix — Fleet #02',
      packageSlug: 'corporate-gala',
    },
  ];

  const STAGE_ORDER: BookingStatus[] = [
    'CONFIRMED',
    'PREPPING',
    'DISPATCHED',
    'SETUP_COMPLETE',
    'EVENT_ACTIVE',
    'PICKUP_SCHEDULED',
    'COMPLETED',
  ];

  const STAGE_NOTES: Record<BookingStatus, { en: string; fr: string }> = {
    CONFIRMED: {
      en: 'Reservation confirmed and inventory locked in Maison Éclat warehouse.',
      fr: 'Réservation confirmée et inventaire bloqué dans les ateliers Maison Éclat.',
    },
    PREPPING: {
      en: 'Pieces inspected, steamed, polished, and staged in white-glove crates.',
      fr: 'Pièces inspectées, vaporisées, polies et préparées en caisses Gants Blancs.',
    },
    DISPATCHED: {
      en: 'Dedicated transport fleet loaded and en route to venue.',
      fr: 'Flotte de transport dédiée chargée et en route vers le lieu de réception.',
    },
    SETUP_COMPLETE: {
      en: 'Architectural setup, chandelier rigging, and final styling verified on-site.',
      fr: 'Installation architecturale, lustres et mise en scène vérifiés sur place.',
    },
    EVENT_ACTIVE: {
      en: 'Celebration live — dedicated concierge hotline active.',
      fr: 'Réception en cours — conciergerie dédiée joignable en continu.',
    },
    PICKUP_SCHEDULED: {
      en: 'White-glove teardown and retrieval team assigned.',
      fr: 'Équipe de démontage et reprise Gants Blancs assignée.',
    },
    COMPLETED: {
      en: 'Inventory returned in pristine condition. Security deposit released.',
      fr: 'Inventaire restitué en état irréprochable. Caution intégralement libérée.',
    },
    CANCELLED: {
      en: 'Reservation cancelled.',
      fr: 'Réservation annulée.',
    },
  };

  for (const spec of bookingSpecs) {
    const startDate = makeDate(spec.startOffset);
    const endDate = makeDate(spec.endOffset);
    const lines: Array<{
      inventoryItemId: string;
      packageId: string | null;
      quantity: number;
      unitPrice: number;
    }> = [];

    let subtotal = 0;
    let depositAmount = 0;

    if (spec.packageSlug) {
      const pkg = pkgBySlug.get(spec.packageSlug)!;
      const scale = Math.max(0.75, spec.guestCount / pkg.recommendedGuests);
      const pkgSubtotal = Math.round(pkg.basePrice * scale);
      subtotal += pkgSubtotal;
      const sharePerLine = pkgSubtotal / Math.max(1, pkg.items.length);

      for (const pi of pkg.items) {
        const qty = Math.max(1, Math.round(pi.quantity * scale));
        const inv = createdItems.find((i) => i.id === pi.inventoryItemId)!;
        lines.push({
          inventoryItemId: pi.inventoryItemId,
          packageId: pkg.id,
          quantity: qty,
          unitPrice: Math.round((sharePerLine / qty) * 100) / 100,
        });
        depositAmount += inv.securityDeposit * qty * 0.45;
      }
    }

    if (spec.extraItems) {
      for (const extra of spec.extraItems) {
        const inv = itemBySku.get(extra.sku)!;
        subtotal += inv.pricePerDay * extra.quantity;
        depositAmount += inv.securityDeposit * extra.quantity;
        lines.push({
          inventoryItemId: inv.id,
          packageId: null,
          quantity: extra.quantity,
          unitPrice: inv.pricePerDay,
        });
      }
    }

    const deliveryFee =
      spec.deliveryZone === 'METRO_CORE'
        ? 185
        : spec.deliveryZone === 'GREATER_METRO'
          ? 340
          : 590;
    const setupFee = spec.whiteGloveSetup ? Math.max(250, Math.round(subtotal * 0.14)) : 0;
    const damageWaiverFee = spec.damageWaiver ? Math.round(subtotal * 0.09) : 0;
    const finalDeposit = Math.round(spec.damageWaiver ? depositAmount * 0.45 : depositAmount);
    const taxAmount = Math.round((subtotal + deliveryFee + setupFee + damageWaiverFee) * 0.085);
    const totalAmount = Math.round(
      subtotal + deliveryFee + setupFee + damageWaiverFee + taxAmount + finalDeposit
    );

    const reachedIdx = Math.max(0, STAGE_ORDER.indexOf(spec.status));
    const eventsToCreate = STAGE_ORDER.slice(0, reachedIdx + 1).map((stage, idx) => {
      const eventTime = new Date(startDate.getTime());
      eventTime.setUTCHours(eventTime.getUTCHours() - (reachedIdx - idx) * 6);
      return {
        status: stage,
        noteEn: STAGE_NOTES[stage].en,
        noteFr: STAGE_NOTES[stage].fr,
        createdBy: idx === 0 ? 'Maison Éclat Concierge' : admin.fullName,
        createdAt: eventTime,
      };
    });

    await prisma.booking.create({
      data: {
        trackingCode: spec.trackingCode,
        userId: spec.user.id,
        guestName: spec.user.fullName,
        guestEmail: spec.user.email,
        guestPhone: spec.user.phone || '+1 (514) 555-0100',
        eventType: spec.eventType,
        guestCount: spec.guestCount,
        venueType: spec.venueType,
        venueAddress: spec.venueAddress,
        deliveryZone: spec.deliveryZone,
        startDate,
        endDate,
        deliveryWindow: spec.deliveryWindow,
        whiteGloveSetup: spec.whiteGloveSetup,
        damageWaiver: spec.damageWaiver,
        subtotal,
        deliveryFee,
        setupFee,
        damageWaiverFee,
        depositAmount: finalDeposit,
        taxAmount,
        totalAmount,
        status: spec.status,
        assignedCrew: spec.assignedCrew,
        notes: spec.notes || null,
        items: { create: lines },
        trackingEvents: { create: eventsToCreate },
      },
    });
  }

  console.log(`✅ Seeded:
  - ${2 + 1 + vipClients.length} users (Admin: admin@maisoneclat.com / Admin123!, Client: client@maisoneclat.com / Client123!)
  - ${categories.length} categories
  - ${createdItems.length} luxury inventory items
  - ${createdPackages.length} turnkey event packages
  - ${bookingSpecs.length} bookings across all 7 lifecycle stages (Live Tracker demo: ME-2026-1001)`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
