import { LOCATIONS } from './locationsData.ts';
import { BRAND_PROFILES, type BrandEdition } from '../lib/brandConfig.ts';

export interface ServiceItem {
  slug: string;
  name: string;
  shortName: string;
  category: 'Residential' | 'Move & Turnover' | 'Commercial' | 'Specialty';
  estimatedDuration: string;
  image: string;
  tagline: string;
  description: string;
  highlights: string[];
  checklist: Array<{ room: string; items: string[] }>;
  faqs: Array<{ q: string; a: string }>;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedDate: string;
  author: string;
  image: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

export interface RedirectRule {
  sourceDomain: 'tidyups.ca' | 'tidyupscleaning.com' | '833tidyups.com';
  fromPath: string;
  toPath: string;
  notes: string;
}

export interface BookingAddOn {
  id: string;
  label: string;
  tag: string;
  detail: string;
}

export const BUSINESS_INFO = {
  name: 'Tidyups Cleaning Service Inc.',
  shortName: 'Tidyups',
  primaryDomain: 'https://tidyups.ca',
  secondaryDomain: 'https://www.tidyups.ca',
  appDomain: 'https://app.tidyups.ca',
  phoneDisplay: '1-833-843-9877',
  phoneVanity: '833-TIDYUPS',
  phoneHref: 'tel:+18338439877',
  supportEmail: 'support@tidyups.ca',
  bookingEmail: 'booking@tidyups.ca',
  address: '8306 Chappelle Way SW, Edmonton, AB T6W 4L3, Canada',
  hours: 'Mon – Sun: 8:00 AM – 8:00 PM',
  rating: '4.8',
  reviewCount: 450,
};

const IMG_HERO = '/src/assets/images/hero_edmonton_home_1795827254492.jpg';
const IMG_KITCHEN = '/src/assets/images/service_deep_kitchen_1795827255218.jpg';
const IMG_MOVEOUT = '/src/assets/images/service_move_out_1795827256665.jpg';
const IMG_OFFICE = '/src/assets/images/service_commercial_office_1795827257222.jpg';

export const SERVICES: ServiceItem[] = [
  {
    slug: '/home-cleaning-edmonton',
    name: 'Home Cleaning Services',
    shortName: 'Home Cleaning',
    category: 'Residential',
    estimatedDuration: '2 – 3.5 hrs',
    image: IMG_HERO,
    tagline: 'Consistent weekly, bi-weekly, or one-time upkeep for busy Edmonton households.',
    description:
      'Keep your kitchen, bathrooms, bedrooms, and living areas effortlessly fresh every week. Our background-checked Edmonton crews use HEPA vacuums and plant-based, pet-safe solutions with a transparent room-by-room checklist.',
    highlights: [
      'Flexible weekly, bi-weekly, or monthly recurring schedules',
      'Eco-friendly, biodegradable & pet-safe supplies included',
      'Same dedicated crew assigned whenever possible',
      'Backed by our 24-hour Tidyups Satisfaction Guarantee',
    ],
    checklist: [
      {
        room: 'Kitchen & Dining',
        items: [
          'Sanitize countertops, backsplash, and island surfaces',
          'Wipe exterior of fridge, oven, dishwasher, and microwave interior',
          'Scrub and polish sink, chrome fixtures, and stovetop',
          'Vacuum and damp-mop hard floors',
        ],
      },
      {
        room: 'Bathrooms',
        items: [
          'Disinfect toilets, tubs, glass shower doors, and tile surrounds',
          'Polish mirrors, vanity counters, and faucets streak-free',
          'Empty trash bins and tidy folded towels',
        ],
      },
      {
        room: 'Living Areas & Bedrooms',
        items: [
          'Microfibre dust baseboards, window ledges, furniture, and décor',
          'HEPA vacuum carpets, stairs, rugs, and hard flooring',
          'Straighten beds and sanitize high-touch light switches & handles',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I need to be home during my cleaning?',
        a: 'Not at all. Most recurring Edmonton clients provide a door keypad code, smart-lock access, or lockbox instructions.',
      },
      {
        q: 'Are there any long-term contracts for recurring cleanings?',
        a: 'Never. You can pause, reschedule, or adjust your cleaning cadence anytime with 24 hours notice.',
      },
    ],
  },
  {
    slug: '/deep-cleaning-edmonton',
    name: 'Deep Cleaning Services',
    shortName: 'Deep Cleaning',
    category: 'Residential',
    estimatedDuration: '3.5 – 6 hrs',
    image: IMG_KITCHEN,
    tagline: 'Top-to-bottom intensive detailing that resets baseboards, grout, vents, and built-up grease.',
    description:
      'Ideal for first-time visits, seasonal resets, or before hosting family. Our deep clean reaches behind edges, scrubs hard-water mineral scale, hand-wipes baseboards, and restores lustre to kitchens and bathrooms.',
    highlights: [
      'Hand-wiped baseboards, door frames, and trim throughout',
      'Detailed kitchen cabinet fronts, hood fan degreasing, and backsplash scrub',
      'Bathroom mineral & soap-scum descaling on glass and fixtures',
      'Recommended baseline before starting recurring upkeep',
    ],
    checklist: [
      {
        room: 'Intensive Kitchen Reset',
        items: [
          'Degrease range hood, stovetop grates, and cabinet fronts',
          'Detail small appliances, sink drains, and backsplash grout',
          'Wipe window sills, ledges, and chair legs',
        ],
      },
      {
        room: 'Deep Bathroom Sanitization',
        items: [
          'Descale shower glass, chrome fittings, and tile grout lines',
          'Scrub behind toilet bases and wipe vanity cabinetry',
          'Dust exhaust fan covers and light fixtures',
        ],
      },
      {
        room: 'Full-Home Detail',
        items: [
          'Hand-wipe baseboards, doors, frames, and Banister railings',
          'Vacuum upholstered edges, closets, and under accessible furniture',
          'Dust ceiling fans, blinds, and cold-air return vents',
        ],
      },
    ],
    faqs: [
      {
        q: 'How is a Deep Clean different from standard Home Cleaning?',
        a: 'Deep cleaning spends extra time hand-washing baseboards, door frames, cabinet fronts, blinds, and heavy bathroom or kitchen buildup.',
      },
    ],
  },
  {
    slug: '/move-out-cleaning-edmonton',
    name: 'Move Out Cleaning',
    shortName: 'Move-Out Cleaning',
    category: 'Move & Turnover',
    estimatedDuration: '4 – 7 hrs',
    image: IMG_MOVEOUT,
    tagline: 'Landlord & real-estate inspection-ready move-out cleaning across Greater Edmonton.',
    description:
      'Protect your damage deposit or impress your home buyers. Our empty-home move-out package covers inside every cabinet, drawer, fridge, and oven, plus baseboards, closets, and interior window ledges.',
    highlights: [
      'Inside oven, inside refrigerator, and inside all kitchen & bath cabinets included',
      'Aligned with Alberta Residential Tenancies inspection checklists',
      '24-hour landlord walkthrough re-clean guarantee',
      'Invoice receipt provided for property managers and realtors',
    ],
    checklist: [
      {
        room: 'Kitchen Appliances & Cabinetry',
        items: [
          'Deep clean inside & outside of oven, stovetop, and range hood',
          'Sanitize inside fridge, freezer shelves, and crisper drawers',
          'Wipe inside and outside of all upper/lower cabinets and drawers',
        ],
      },
      {
        room: 'Bathrooms & Laundry',
        items: [
          'Full descaling of tubs, showers, sinks, mirrors, and toilets',
          'Wipe laundry machines, shelving, and closet rods',
        ],
      },
      {
        room: 'Empty Rooms & Trim',
        items: [
          'Hand-wipe baseboards, doors, frames, closets, and window sills',
          'HEPA vacuum all edges, stairs, and damp-mop hard flooring',
        ],
      },
    ],
    faqs: [
      {
        q: 'Should the home be completely empty before the crew arrives?',
        a: 'Yes, having furniture and boxes cleared allows our team to sanitize inside every closet, cabinet, and floor corner thoroughly.',
      },
    ],
  },
  {
    slug: '/move-in-cleaning-edmonton',
    name: 'Move In Cleaning',
    shortName: 'Move-In Cleaning',
    category: 'Move & Turnover',
    estimatedDuration: '3.5 – 6 hrs',
    image: IMG_MOVEOUT,
    tagline: 'Sanitize every shelf, bathroom, and floor before your furniture arrives.',
    description:
      'Unpack into a genuinely hygienic new home. We sanitize kitchen interiors, disinfect bathrooms, wipe closets and baseboards, and eliminate lingering dust or odours left by previous occupants or builders.',
    highlights: [
      'Inside cabinets, drawers, pantry shelves, and appliances sanitized',
      'Food-safe kitchen disinfection before unpacking dishes',
      'Zero harsh chemical residue for kids and pets moving in',
    ],
    checklist: [
      {
        room: 'Kitchen & Pantry',
        items: [
          'Sanitize interior cabinet shelves, drawers, and pantry racks',
          'Clean fridge, freezer, oven, and dishwasher edges',
        ],
      },
      {
        room: 'Bedrooms, Baths & Floors',
        items: [
          'Disinfect all toilets, tubs, sinks, and shower enclosures',
          'Wipe closet shelving, baseboards, and switches',
          'HEPA vacuum and mop every room prior to mover arrival',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can you clean on possession day before our moving truck arrives?',
        a: 'Yes! Select our 8:00 AM arrival window or coordinate possession-day keys with your realtor.',
      },
    ],
  },
  {
    slug: '/commercial-office-cleaning-edmonton',
    name: 'Commercial & Office Cleaning',
    shortName: 'Commercial & Office',
    category: 'Commercial',
    estimatedDuration: '2 – 5 hrs',
    image: IMG_OFFICE,
    tagline: 'Dependable after-hours and weekend janitorial care for Edmonton offices, clinics, and showrooms.',
    description:
      'Maintain a sharp, healthy workspace for staff and visiting clients. We service corporate suites, medical/dental clinics, retail showrooms, and Nisku commercial offices with WCB-insured crews.',
    highlights: [
      'After-hours and weekend scheduling with zero workflow disruption',
      'Workstation, boardroom, washroom, and breakroom sanitization',
      'Consistent commercial invoicing & dedicated account contact',
    ],
    checklist: [
      {
        room: 'Workspaces & Reception',
        items: [
          'Sanitize desks, reception counters, glass partitions, and door hardware',
          'Empty waste & recycling stations and replace liners',
          'HEPA vacuum carpets and mop hard lobbies',
        ],
      },
      {
        room: 'Washrooms & Staff Kitchens',
        items: [
          'Disinfect washroom fixtures, restock paper & soap dispensers',
          'Clean breakroom sinks, microwaves, tables, and coffee stations',
        ],
      },
    ],
    faqs: [
      {
        q: 'Are your commercial cleaners WCB-insured and bonded?',
        a: 'Yes, every Tidyups commercial crew member is background-checked, bonded, and covered by Alberta WCB and liability insurance.',
      },
    ],
  },
  {
    slug: '/post-construction-cleaning-edmonton',
    name: 'Post-Construction Cleaning',
    shortName: 'Post-Construction',
    category: 'Commercial',
    estimatedDuration: '5 – 8 hrs',
    image: IMG_MOVEOUT,
    tagline: 'Fine drywall dust removal, sticker cleanup, and handover shine for Edmonton builders and renovations.',
    description:
      'Renovations and new builds leave fine silica and drywall dust in every vent, hinge, and window track. Our multi-pass HEPA extraction and detailing process makes your property showroom-ready.',
    highlights: [
      'Multi-stage HEPA fine drywall & sawdust extraction',
      'Careful removal of paint flecks, stickers, and adhesive on glass & trim',
      'Inside cabinetry, drawers, light fixtures, and mechanical ledges detailed',
    ],
    checklist: [
      {
        room: 'Dust Extraction & Surfaces',
        items: [
          'HEPA vacuum walls, ceilings, trim, and window tracks',
          'Detail interior cabinetry, hinges, and shelving',
          'Polish new glass, mirrors, and chrome/matte-black hardware',
        ],
      },
      {
        room: 'Floors & Handover Finish',
        items: [
          'Remove fine grout haze and construction residue safely',
          'Final inspection walkthrough for builder or homeowner handover',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do you work with Edmonton home builders and renovation contractors?',
        a: 'Yes, we handle rough cleans, final handover cleans, and touch-up cleans across Greater Edmonton.',
      },
    ],
  },
  {
    slug: '/airbnb-turnover-cleaning-edmonton',
    name: 'Airbnb & Short-Term Rental Turnover',
    shortName: 'Airbnb Turnover',
    category: 'Move & Turnover',
    estimatedDuration: '1.5 – 3 hrs',
    image: IMG_HERO,
    tagline: 'Hotel-grade 5-star turnovers, linen resets, and photo verification between guest stays.',
    description:
      'Keep your Superhost status effortless. We handle crisp linen staging, bathroom sanitization, kitchen resets, restocking checks, and immediate damage or low-supply alerts.',
    highlights: [
      'Reliable check-out to check-in turnaround windows (11 AM – 3 PM)',
      'Fresh linen staging, towel folds, and welcome amenity arrangement',
      'Quick photo reporting for any guest damage or missing supplies',
    ],
    checklist: [
      {
        room: 'Guest Reset Essentials',
        items: [
          'Strip and remake beds with crisp hotel-style corners',
          'Sanitize kitchenware, coffee maker, fridge, and countertops',
          'Reset bathrooms, polish mirrors, and check consumables',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can you handle recurring back-to-back bookings automatically?',
        a: 'Yes, share your turnover calendar with our dispatch team and we will lock in your recurring check-out slots.',
      },
    ],
  },
  {
    slug: '/condo-apartment-cleaning-edmonton',
    name: 'Condo & Apartment Cleaning',
    shortName: 'Condo & Apartment',
    category: 'Residential',
    estimatedDuration: '1.5 – 3 hrs',
    image: IMG_HERO,
    tagline: 'Tailored urban cleaning for downtown Edmonton, Oliver, Ice District, and Garneau condos.',
    description:
      'Designed specifically for condo living: quiet compact HEPA gear, concierge key pickup, balcony-door glass polishing, and tailored checklists for 1–3 bedroom suites.',
    highlights: [
      'Concierge, fob, and parkade access handled smoothly',
      'Tailored checklists for studios, 1-bed, and 2-bed condos',
      'Low-odour eco formulations suited for multi-unit ventilation',
    ],
    checklist: [
      {
        room: 'Suite Detailing',
        items: [
          'Kitchen counters, appliances, sink, and dining bar',
          'Bathroom sanitization and glass shower polishing',
          'Floor-to-ceiling patio door glass fingerprints & hard floors',
        ],
      },
    ],
    faqs: [
      {
        q: 'How does parking work for downtown Edmonton condos?',
        a: 'Let us know if visitor parking is available; otherwise our crews use nearby street or parkade parking smoothly.',
      },
    ],
  },
  {
    slug: '/spring-seasonal-cleaning-edmonton',
    name: 'Spring Cleaning',
    shortName: 'Spring Cleaning',
    category: 'Residential',
    estimatedDuration: '4 – 6 hrs',
    image: IMG_KITCHEN,
    tagline: 'Clear out Alberta winter dust, salt buildup, and dull surfaces with a complete seasonal reset.',
    description:
      'After a long Edmonton winter of closed windows and tracked-in road salt, our Spring Cleaning restores brightness to window ledges, entryways, kitchens, baseboards, and light fixtures.',
    highlights: [
      'Entryway salt & grime neutralization on tile and hardwood',
      'Interior window glass, sills, and blinds thoroughly refreshed',
      'Full kitchen & bathroom deep scrub with eco citrus degreasers',
    ],
    checklist: [
      {
        room: 'Post-Winter Refresh',
        items: [
          'Wash baseboards, doors, window frames, and light switches',
          'Detail mudrooms, closets, vents, and ceiling fans',
          'Deep scrub kitchen and bathrooms top to bottom',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I add inside-oven and interior window cleaning to Spring Cleaning?',
        a: 'Yes! Both can be toggled right inside our online booking configurator.',
      },
    ],
  },
  {
    slug: '/eco-friendly-green-cleaning-edmonton',
    name: 'Eco-Friendly Green Cleaning',
    shortName: 'Eco-Friendly Cleaning',
    category: 'Specialty',
    estimatedDuration: '2.5 – 4 hrs',
    image: IMG_KITCHEN,
    tagline: '100% plant-derived, fragrance-free & biodegradable home cleaning for sensitive households.',
    description:
      'Designed for nurseries, allergy sufferers, asthma-sensitive homes, and pet owners. Zero ammonia, zero chlorine bleach, and hospital-grade HEPA filtration for noticeably cleaner indoor air.',
    highlights: [
      'Zero bleach, ammonia, phthalates, or synthetic fragrances',
      'Color-coded microfibre cloths prevent cross-contamination',
      'HEPA-sealed vacuums capture 99.97% of pet dander and allergens',
    ],
    checklist: [
      {
        room: 'Allergen-Safe Protocol',
        items: [
          'Plant-based kitchen and bath sanitization',
          'HEPA filtration of carpets, vents, and soft edges',
          'Streak-free glass and mirror care with pure botanical rinses',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do eco-friendly products actually disinfect bathrooms and kitchens?',
        a: 'Yes. We use Health Canada DIN-registered botanical disinfectants that eliminate household germs safely.',
      },
    ],
  },
  {
    slug: '/post-event-party-cleaning-edmonton',
    name: 'Post-Event & Party Cleaning',
    shortName: 'Post-Event Cleaning',
    category: 'Specialty',
    estimatedDuration: '2.5 – 4.5 hrs',
    image: IMG_HERO,
    tagline: 'Host effortlessly—let our crew restore your home or venue the morning after.',
    description:
      'Whether it is a holiday dinner, wedding brunch, backyard gathering, or corporate mixer, we clear glassware, reset kitchens, sanitize guest washrooms, and remove floor spills quickly.',
    highlights: [
      'Next-morning dispatch windows available 7 days a week',
      'Recycling, glass, and trash sorting plus kitchen restoration',
      'Spot treatment on dining floors and guest bathrooms',
    ],
    checklist: [
      {
        room: 'Event Recovery',
        items: [
          'Load dishwasher, sanitize counters, bars, and serving zones',
          'Refresh guest bathrooms and empty all bins',
          'Vacuum, mop, and restore furniture layout',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can you come Sunday morning after a Saturday night event?',
        a: 'Yes! We operate 7 days a week including Sunday mornings starting at 8:00 AM.',
      },
    ],
  },
  {
    slug: '/real-estate-staging-cleaning-edmonton',
    name: 'Real Estate & Open House Cleaning',
    shortName: 'Real Estate Staging',
    category: 'Move & Turnover',
    estimatedDuration: '3 – 5 hrs',
    image: IMG_MOVEOUT,
    tagline: 'Camera-ready listing prep for Edmonton realtors and home sellers before photos and showings.',
    description:
      'First impressions sell homes faster. We make quartz counters gleam, glass doors disappear, stainless steel shine, and bathrooms feel spa-fresh right before listing photography or open houses.',
    highlights: [
      'Streak-free mirrors, patio doors, and high-gloss kitchen finishes',
      'Fast scheduling aligned with MLS photography appointments',
      'Priority scheduling for Edmonton real estate teams',
    ],
    checklist: [
      {
        room: 'MLS Photo-Ready Focus',
        items: [
          'Polish stainless steel, glass railings, and interior windows',
          'Detail bathrooms, mirrors, chrome fixtures, and entryways',
          'Crisp vacuum lines on carpets and gleaming hard floors',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do you invoice real estate brokerages directly?',
        a: 'Yes, we provide clear digital receipts suitable for brokerage or seller reimbursement.',
      },
    ],
  },
  {
    slug: '/sanitizing-disinfecting-edmonton',
    name: 'Sanitizing & Disinfecting',
    shortName: 'Sanitizing & Disinfecting',
    category: 'Specialty',
    estimatedDuration: '2 – 3.5 hrs',
    image: IMG_OFFICE,
    tagline: 'Targeted high-touch surface sanitization for homes, daycares, and offices.',
    description:
      'Reduce seasonal flu and viral transmission with meticulous sanitization of doorknobs, railings, keyboards, light switches, washrooms, and shared breakrooms using Health Canada–approved agents.',
    highlights: [
      'High-touch point protocol across every room',
      'Health Canada DIN-registered hospital-grade disinfectants',
      'Safe dwell times followed on food-prep and nursery surfaces',
    ],
    checklist: [
      {
        room: 'High-Touch Protocol',
        items: [
          'Disinfect handles, switches, railings, faucets, and remotes',
          'Sanitize washroom stalls, counters, and kitchen stations',
        ],
      },
    ],
    faqs: [
      {
        q: 'How soon can people re-enter after disinfecting?',
        a: 'Surfaces are safe as soon as the light mist dries—typically within 5 to 10 minutes.',
      },
    ],
  },
  {
    slug: '/appliance-kitchen-detailing-edmonton',
    name: 'Kitchen & Appliance Detailing',
    shortName: 'Appliance Detailing',
    category: 'Specialty',
    estimatedDuration: '2 – 3 hrs',
    image: IMG_KITCHEN,
    tagline: 'Baked-on oven carbon, fridge shelves, range hoods, and cabinetry restored to like-new.',
    description:
      'Focus our pros squarely on the hardest-working room in your house. We remove stubborn oven residue without harsh fumes, sanitize fridge drawers, degrease range hoods, and detail pantry shelving.',
    highlights: [
      'Fume-free oven rack and cavity carbon removal',
      'Full fridge & freezer shelf washing and gasket detailing',
      'Can be booked standalone or added to any home clean',
    ],
    checklist: [
      {
        room: 'Appliance & Cabinet Care',
        items: [
          'Soak and scrub oven racks, glass door, and cavity',
          'Wash refrigerator bins, glass shelves, and rubber seals',
          'Degrease hood filter exterior and cabinet fronts',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I need to run the oven self-clean cycle beforehand?',
        a: 'No—actually we prefer you do not run self-clean right before our visit so the oven is cool and safe to detail.',
      },
    ],
  },
  {
    slug: '/carpet-upholstery-care-edmonton',
    name: 'Carpet & Upholstery Care',
    shortName: 'Carpet & Upholstery',
    category: 'Specialty',
    estimatedDuration: '2 – 3.5 hrs',
    image: IMG_HERO,
    tagline: 'Deep HEPA pet-hair extraction, traffic-lane refresh, and spot care for carpets and sofas.',
    description:
      'Lift embedded Alberta winter grit, pet hair, and everyday spots from stairs, area rugs, bedrooms, and living room upholstery using commercial agitation and gentle fabric-safe treatments.',
    highlights: [
      'Targeted pet-hair extraction on stairs and sectionals',
      'Eco-safe pre-treatment for high-traffic hallways',
      'Pairs seamlessly with Move-Out or Deep Cleaning packages',
    ],
    checklist: [
      {
        room: 'Fabric & Floor Fibre Care',
        items: [
          'Edge-to-edge HEPA extraction on carpets and staircases',
          'Spot treatment on traffic lanes and sofa cushions',
          'Deodorizing finish safe for kids and pets',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can you bundle carpet detailing with my move-out clean?',
        a: 'Yes! Bundling saves time and ensures your entire property passes inspection in a single appointment.',
      },
    ],
  },
  {
    slug: '/senior-assisted-home-cleaning-edmonton',
    name: 'Senior & Assisted Home Cleaning',
    shortName: 'Senior Home Care',
    category: 'Residential',
    estimatedDuration: '2 – 3 hrs',
    image: IMG_HERO,
    tagline: 'Gentle, patient, and trustworthy home upkeep for Edmonton seniors living independently.',
    description:
      'We take extra care with cherished belongings, keep walkways clear and slip-free, assist with fresh bed linens, and maintain consistent familiar cleaners who build warm rapport with clients and families.',
    highlights: [
      'Consistent, vetted cleaners with clear communication for family caregivers',
      'Slip-free floor finishes and dust-free bedrooms for better air quality',
      'Flexible billing and scheduling manageable by family members online',
    ],
    checklist: [
      {
        room: 'Independent Living Support',
        items: [
          'Kitchen counters, dishes tidy, and easy-reach sanitization',
          'Safe, dry bathroom sanitization and grab-bar cleaning',
          'Fresh bed linen change and thorough low-dust vacuuming',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can an adult child book and manage cleanings for a parent in Edmonton?',
        a: 'Yes! You can book online, enter your contact details for updates, and set up recurring bi-weekly visits.',
      },
    ],
  },
];

export const BOOKING_ADD_ONS: BookingAddOn[] = [
  { id: 'inside-oven', label: 'Inside Oven Deep Clean', tag: 'Popular', detail: 'Racks, door glass & baked-on residue' },
  { id: 'inside-fridge', label: 'Inside Fridge & Freezer', tag: 'Kitchen', detail: 'Shelves, crisper bins & seals' },
  { id: 'inside-cabinets', label: 'Inside Kitchen Cabinets', tag: 'Move Detail', detail: 'Empty shelves & drawers wiped' },
  { id: 'interior-windows', label: 'Interior Windows & Sills', tag: 'Bright Shine', detail: 'Accessible interior glass & tracks' },
  { id: 'baseboards', label: 'Hand-Wipe All Baseboards', tag: 'Deep Trim', detail: 'Detailed trim & door frames' },
  { id: 'pet-hair', label: 'Heavy Pet-Hair Extraction', tag: 'Pet Homes', detail: 'Extra HEPA pass on upholstery & stairs' },
  { id: 'laundry-linens', label: 'Fresh Bed Linens & 1 Load', tag: 'Bedroom', detail: 'Strip, remake & fold up to 2 beds' },
  { id: 'disinfecting', label: 'High-Touch Disinfection', tag: 'Sanitize', detail: 'Health Canada DIN botanical mist' },
  { id: 'eco-fragrance-free', label: '100% Fragrance-Free Eco Kit', tag: 'Complimentary', detail: 'Allergy-safe botanical cleaning option' },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: '/blog/edmonton-move-out-cleaning-checklist-deposit',
    title: 'The Complete Edmonton Move-Out Cleaning Checklist to Protect Your Damage Deposit',
    excerpt:
      'What Alberta landlords and property managers actually check during move-out inspections—and the 7 commonly missed spots that cost renters deductions.',
    category: 'Move-Out Guides',
    readTime: '6 min read',
    publishedDate: '2026-03-14',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_MOVEOUT,
    sections: [
      {
        heading: 'Why Alberta Move-Out Inspections Focus on Appliances & Trim',
        paragraphs: [
          'Under Alberta’s Residential Tenancies Act, landlords compare the move-out condition directly against the signed move-in inspection report. Even when floors look swept, baked-on oven residue, sticky range hood filters, and dusty closet shelves are the top reasons security deposits get docked.',
          'Tackling the clean only after every piece of furniture and cardboard box has left the unit lets you move efficiently from top to bottom without re-dusting clean floors.',
        ],
      },
      {
        heading: 'The 7 Spots Most Renters Miss',
        paragraphs: [
          '1) Top of the refrigerator and kitchen cabinets, 2) Inside oven door glass and broiler drawer, 3) Bathroom exhaust fan covers, 4) Baseboard corners behind doors, 5) Window tracks and patio door channels, 6) Laundry machine lint traps and rubber gaskets, and 7) Light switches and thermostat casings.',
          'Need a guaranteed inspection pass? Our Edmonton Move-Out Cleaning package includes inside oven, inside fridge, and inside all cabinets with a 24-hour re-clean guarantee.',
        ],
      },
    ],
  },
  {
    slug: '/blog/alberta-winter-salt-hardwood-floor-care',
    title: 'Protecting Edmonton Hardwood & Tile Floors From Winter Road Salt and Gravel',
    excerpt:
      'Calcium chloride and winter grit can etch hardwood finishes in weeks. Here is the simple weekly routine our Edmonton crews recommend.',
    category: 'Home Care Tips',
    readTime: '5 min read',
    publishedDate: '2026-02-19',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_HERO,
    sections: [
      {
        heading: 'Why Standard Wet Mopping Can Make Salt Haze Worse',
        paragraphs: [
          'Edmonton winters bring freezing slush mixed with calcium and magnesium chloride. When salt dries into a white chalky haze on entryway tile or engineered hardwood, pushing it around with a soaking wet mop spreads abrasive grit deeper into floor seams.',
          'Always HEPA vacuum dry grit first, then use a lightly damp microfibre flat mop with a pH-neutral cleaner specifically formulated to lift alkaline salt film without stripping wood sealants.',
        ],
      },
      {
        heading: 'Three Easy Entryway Habits That Save Your Floors',
        paragraphs: [
          'Pair a coarse outdoor scraper mat with an absorbent indoor boot tray, rinse boot trays weekly, and schedule a spring deep clean in April to neutralize trapped salt residue along baseboards and grout lines.',
        ],
      },
    ],
  },
  {
    slug: '/blog/eco-friendly-cleaning-edmonton-pets-kids',
    title: 'Why More Edmonton Families Are Switching to Plant-Based, Pet-Safe Cleaning',
    excerpt:
      'During long Alberta winters when windows stay sealed for months, indoor air quality matters more than ever. Learn how modern eco-cleaners outperform harsh bleach.',
    category: 'Eco Cleaning',
    readTime: '4 min read',
    publishedDate: '2026-01-28',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_KITCHEN,
    sections: [
      {
        heading: 'Indoor Air Quality During Sealed-Window Winters',
        paragraphs: [
          'From November through March, Edmonton homes recirculate indoor air continuously. Traditional aerosol sprays, ammonia glass cleaners, and heavy synthetic fragrances linger on counters, carpets, and pet paws long after wiping.',
          'By combining microfibre mechanical soil removal, sealed HEPA vacuuming, and biodegradable plant-based agents, Tidyups delivers sparkling kitchens and hygienic bathrooms with zero harsh chemical hangover.',
        ],
      },
    ],
  },
  {
    slug: '/blog/how-often-should-you-deep-clean-edmonton-home',
    title: 'Standard vs. Deep Cleaning: How Often Does an Edmonton Home Really Need Each?',
    excerpt:
      'A practical seasonal schedule for detached homes, condos, and pet households so your home stays effortlessly guest-ready year-round.',
    category: 'Home Care Tips',
    readTime: '5 min read',
    publishedDate: '2025-11-12',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_KITCHEN,
    sections: [
      {
        heading: 'Start With One Reset, Then Coast on Maintenance',
        paragraphs: [
          'Most Edmonton households see the best value by booking a thorough Deep Clean twice a year—once in spring after winter dust and salt, and once in autumn before holiday hosting—paired with bi-weekly Home Cleaning in between.',
          'Because bi-weekly maintenance prevents soap scum, kitchen grease, and dust bunnies from compounding, each upkeep visit stays fast, consistent, and affordable.',
        ],
      },
    ],
  },
  {
    slug: '/blog/airbnb-turnover-standards-edmonton-hosts',
    title: '5-Star Airbnb Turnover Standards: What Edmonton & Leduc Guests Notice First',
    excerpt:
      'From bathroom hair checks to crisp linen staging and coffee station resets, here is the checklist top-rated local hosts rely on.',
    category: 'Short-Term Rentals',
    readTime: '5 min read',
    publishedDate: '2025-10-03',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_HERO,
    sections: [
      {
        heading: 'The 90-Second First Impression Audit',
        paragraphs: [
          'Guests form their cleanliness rating within 90 seconds of unlocking the door: entryway odour, kitchen counter sheen, bathroom mirror clarity, and taut bed linens.',
          'A standardized turnover checklist with photo verification protects your Superhost badge even when you have back-to-back check-outs near downtown Edmonton or the airport in Leduc.',
        ],
      },
    ],
  },
  {
    slug: '/blog/office-cleaning-checklist-edmonton-businesses',
    title: 'Commercial Office Cleaning in Edmonton: A Practical Weekly Checklist for Managers',
    excerpt:
      'How consistent after-hours janitorial care reduces sick days, keeps reception spaces crisp, and protects commercial flooring.',
    category: 'Commercial',
    readTime: '4 min read',
    publishedDate: '2025-09-18',
    author: 'Tidyups Edmonton Operations Team',
    image: IMG_OFFICE,
    sections: [
      {
        heading: 'Focusing on High-Touch Points & Common Areas',
        paragraphs: [
          'In shared offices across Downtown Edmonton, Southside business parks, and Nisku, washrooms, boardroom tables, coffee stations, and door hardware require consistent daily or multi-weekly attention.',
          'Working with a WCB-insured local crew ensures clear accountability, after-hours security compliance, and spotless workspaces every Monday morning.',
        ],
      },
    ],
  },
];

export interface PublicFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_PAGE_ITEMS: PublicFaqItem[] = [
  {
    id: 'cleaning-services-offered',
    question: 'What cleaning services do you offer?',
    answer:
      'We offer home cleaning, deep cleaning, move-in cleaning, move-out cleaning, commercial and office cleaning, eco-friendly cleaning, disinfecting cleaning, condo building cleaning, and show room cleaning across Edmonton and surrounding areas.',
  },
  {
    id: 'cleaning-cost',
    question: 'How much does a cleaning cost?',
    answer:
      'Every home is different, so we quote each job individually. Your price depends on the size of your home (bedrooms and bathrooms), the type of clean, and its condition. Fill out our booking form with your name, address, phone number, bedrooms and bathrooms, and preferred date, and we will send you an accurate quote — there is no charge for a quote.',
  },
  {
    id: 'how-to-book',
    question: 'How do I book a cleaning?',
    answer:
      'Book online any time on our booking page, or call/text 587-742-2500. Tell us your name, address, phone number, how many bedrooms and bathrooms you have, the type of clean, and the date you would like. We confirm your booking and send your cleaning team at the scheduled time.',
  },
  {
    id: 'whats-included',
    question: 'What is included in a clean?',
    answer:
      'A standard clean covers the kitchens, bathrooms, bedrooms and living areas — surfaces, counters, sinks, toilets, tubs and showers, floors vacuumed and mopped, and dusting throughout. A deep clean goes further into the details: inside appliances, baseboards, and built-up areas. Move-in/move-out cleans are done for empty homes so they are ready for the next person. If you are not sure which one you need, ask us and we will recommend the right clean.',
  },
  {
    id: 'eco-friendly-products',
    question: 'Are your cleaning products and equipment environmentally friendly?',
    answer: 'Yes. We use non-toxic, biodegradable, eco-friendly cleaning products.',
  },
  {
    id: 'open-on-weekends',
    question: 'Are you open on weekends?',
    answer: 'Yes, we clean on weekends as well. We are open daily from 8:00 AM to 8:00 PM.',
  },
  {
    id: 'areas-served',
    question: 'Which areas do you serve?',
    answer:
      'Edmonton and surrounding areas, including Spruce Grove, St. Albert, Sherwood Park, Leduc, Beaumont, and Windermere.',
  },
  {
    id: 'same-cleaning-team',
    question: 'Can I request the same cleaning team for each visit?',
    answer: 'Yes, you can request the same cleaner or team for your regular visits.',
  },
  {
    id: 'how-often-schedule',
    question: 'How often can I schedule cleaning?',
    answer:
      'That is up to you — we offer daily, weekly, bi-weekly, and monthly cleaning services.',
  },
  {
    id: 'commercial-references',
    question: 'Can you provide references from commercial clients?',
    answer: 'Yes, we can provide references upon request.',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Sarah K.',
    location: 'Windermere, Edmonton',
    service: 'Bi-Weekly Home Cleaning',
    quote:
      'The Tidyups crew is consistently punctual, thorough, and kind with our golden retriever. Walking into a fresh-smelling home every second Thursday without heavy chemical fumes has been a game changer.',
  },
  {
    name: 'Marcus T.',
    location: 'Oliver, Edmonton',
    service: 'Move-Out Cleaning',
    quote:
      'Our property manager walked through for five minutes and returned 100% of our damage deposit on the spot. The inside of the oven and fridge looked brand new.',
  },
  {
    name: 'Priya D.',
    location: 'St. Albert',
    service: 'Deep Cleaning',
    quote:
      'Booked using the voice booking tool in under two minutes. Two pros spent nearly five hours detailing our baseboards, blinds, and kitchen cabinets—worth every dollar.',
  },
  {
    name: 'David R.',
    location: 'Nisku Business Park',
    service: 'Commercial Office Cleaning',
    quote:
      'Reliable after-hours service for our 4,000 sq ft office and showroom. Clear communication, insured team, and our reception glass is always spotless.',
  },
];

export const REDIRECT_RULES: RedirectRule[] = [
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/home-cleaning',
    toPath: '/home-cleaning-edmonton',
    notes: 'Legacy WordPress residential slug forwarded via 301 to canonical Edmonton Home Cleaning page.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/house-cleaning-edmonton',
    toPath: '/home-cleaning-edmonton',
    notes: 'Legacy WordPress house cleaning synonym consolidated to /home-cleaning-edmonton.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/deep-cleaning',
    toPath: '/deep-cleaning-edmonton',
    notes: 'Short WordPress deep cleaning slug mapped to canonical /deep-cleaning-edmonton.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/move-out-cleaning',
    toPath: '/move-out-cleaning-edmonton',
    notes: 'Short move-out slug mapped to high-converting /move-out-cleaning-edmonton.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/move-in-cleaning',
    toPath: '/move-in-cleaning-edmonton',
    notes: 'Short move-in slug mapped to /move-in-cleaning-edmonton.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/office-cleaning-edmonton',
    toPath: '/commercial-office-cleaning-edmonton',
    notes: 'Legacy office cleaning permalink redirected to /commercial-office-cleaning-edmonton.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/book-now',
    toPath: '/booking',
    notes: 'Legacy WordPress booking link consolidated to /booking.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/book-online',
    toPath: '/booking',
    notes: 'Legacy booking CTA permalink forwarded to /booking.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/contact-us',
    toPath: '/contact',
    notes: 'Legacy WordPress contact-us slug forwarded to /contact.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/privacy-policy',
    toPath: '/privacy',
    notes: 'WordPress default privacy-policy slug mapped to /privacy.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/terms-and-conditions',
    toPath: '/terms',
    notes: 'WordPress terms slug mapped to /terms.',
  },
  {
    sourceDomain: 'tidyups.ca',
    fromPath: '/service-areas',
    toPath: '/locations',
    notes: 'Legacy service-areas directory mapped to /locations.',
  },
  {
    sourceDomain: '833tidyups.com',
    fromPath: '/',
    toPath: 'https://tidyups.ca/',
    notes: '833tidyups.com root domain consolidated to primary tidyups.ca authority.',
  },
  {
    sourceDomain: '833tidyups.com',
    fromPath: '/booking',
    toPath: 'https://app.tidyups.ca/booking',
    notes: '833tidyups.com booking referrals routed directly to app.tidyups.ca/booking.',
  },
];

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  const lower = withoutQuery.trim().toLowerCase();
  if (lower === '' || lower === '/') return '/';
  const withLeading = lower.startsWith('/') ? lower : `/${lower}`;
  return withLeading.replace(/\/+$/, '');
}

export function findRedirectTarget(pathname: string): RedirectRule | undefined {
  const normalized = normalizePathname(pathname);
  return REDIRECT_RULES.find(
    (rule) =>
      rule.sourceDomain !== '833tidyups.com' && normalizePathname(rule.fromPath) === normalized
  );
}

export function getRouteSeoMeta(
  pathname: string,
  edition: BrandEdition = 'tidyups.ca'
): {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
} {
  const normalized = normalizePathname(pathname);
  const profile = BRAND_PROFILES[edition];

  const matchedService = SERVICES.find((s) => normalizePathname(s.slug) === normalized);
  if (matchedService) {
    return {
      title: `${matchedService.name} in Edmonton | ${profile.brandName}`,
      description: `${matchedService.tagline} Request your tailored quote online with Greater Edmonton’s 4.8-star eco-friendly team.`,
      canonicalPath: matchedService.slug,
      ogType: 'website',
    };
  }

  const matchedLocation = LOCATIONS.find((l) => normalizePathname(l.slug) === normalized);
  if (matchedLocation) {
    return {
      title: `${matchedLocation.city} Cleaning Services | ${profile.brandName}`,
      description: `${matchedLocation.tagline} Trusted residential, deep, move-out, and commercial cleaning across ${matchedLocation.city}, AB.`,
      canonicalPath: matchedLocation.slug,
      ogType: 'website',
    };
  }

  const matchedPost = BLOG_POSTS.find((p) => normalizePathname(p.slug) === normalized);
  if (matchedPost) {
    return {
      title: `${matchedPost.title} | ${profile.shortName} Blog`,
      description: matchedPost.excerpt,
      canonicalPath: matchedPost.slug,
      ogType: 'article',
    };
  }

  switch (normalized) {
    case '/booking':
      return {
        title: `Book Edmonton Cleaning Online (Voice & Text App) | ${profile.brandName}`,
        description:
          'Speak or type your cleaning details in seconds. Instant address autocomplete, transparent add-ons, and fast Greater Edmonton dispatch.',
        canonicalPath: '/booking',
        ogType: 'website',
      };
    case '/services':
      return {
        title: `All 16 Cleaning Services in Edmonton | ${profile.brandName}`,
        description:
          'Compare all 16 residential, deep, move-out, Airbnb, post-construction, and commercial cleaning services across Greater Edmonton.',
        canonicalPath: '/services',
        ogType: 'website',
      };
    case '/locations':
      return {
        title: `Greater Edmonton Service Areas (10 Communities) | ${profile.brandName}`,
        description:
          'Local cleaning crews serving Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, Beaumont, Stony Plain, Fort Saskatchewan, Devon, and Nisku.',
        canonicalPath: '/locations',
        ogType: 'website',
      };
    case '/blog':
      return {
        title: `Edmonton Cleaning Guides & Checklists | ${profile.brandName}`,
        description:
          'Practical Alberta home care guides, move-out deposit checklists, winter floor care, and commercial cleaning tips from Tidyups.',
        canonicalPath: '/blog',
        ogType: 'website',
      };
    case '/contact':
      return {
        title: `Contact Tidyups Cleaning Edmonton | ${profile.phoneDisplay}`,
        description: `Reach Tidyups Cleaning Service Inc. in Edmonton at ${profile.phoneDisplay} or ${profile.supportEmail}. Open 7 days a week, 8 AM – 8 PM.`,
        canonicalPath: '/contact',
        ogType: 'website',
      };
    case '/support':
      return {
        title: `Customer Support & Satisfaction Guarantee | ${profile.brandName}`,
        description:
          'Need to reschedule, update entry instructions, or request our 24-hour satisfaction re-clean? Open a support ticket with our Edmonton team.',
        canonicalPath: '/support',
        ogType: 'website',
      };
    case '/reviews':
      return {
        title: 'Customer Reviews — Tidyups Cleaning Service Inc.',
        description:
          'Read live verified Google reviews for Tidyups Cleaning Service Inc. in Edmonton, St. Albert, Sherwood Park, Leduc, Beaumont, and surrounding Alberta communities.',
        canonicalPath: '/reviews',
        ogType: 'website',
      };
    case '/faq':
      return {
        title: 'FAQ | Tidyups Cleaning Service Inc — Edmonton Cleaning Questions',
        description:
          "Answers about booking, pricing, what's included, service areas and scheduling with Tidyups Cleaning Service Inc in Edmonton. Open daily 8 AM–8 PM. Call/text 587-742-2500.",
        canonicalPath: '/faq',
        ogType: 'website',
      };
    case '/terms':
    case '/t&c':
      return {
        title: `Terms & Conditions | ${profile.brandName}`,
        description:
          'Service terms, cancellation policy, 24-hour satisfaction guarantee, and booking conditions for Tidyups Cleaning Service Inc.',
        canonicalPath: '/terms',
        ogType: 'website',
      };
    case '/privacy':
      return {
        title: `Privacy Policy | ${profile.brandName}`,
        description:
          'How Tidyups Cleaning Service Inc. protects your personal booking information, address details, and privacy under Alberta & Canadian standards.',
        canonicalPath: '/privacy',
        ogType: 'website',
      };
    case '/data-deletion':
    case '/delete-data':
      return {
        title: `User Data Deletion Request | ${profile.brandName}`,
        description:
          'Request permanent deletion of your Tidyups Cleaning Service Inc. booking history, saved property addresses, entry notes, and personal contact records.',
        canonicalPath: '/data-deletion',
        ogType: 'website',
      };
    case '/seo-migration':
      return {
        title: `WordPress SEO & 301 Redirect Verification | ${profile.brandName}`,
        description:
          'Verify 301 permanent redirects, canonical URL parity, and AI SEO migration safeguards for tidyups.ca.',
        canonicalPath: '/seo-migration',
        ogType: 'website',
      };
    case '/owner':
      return {
        title: `Owner Hub | ${profile.brandName}`,
        description: 'Authenticated Tidyups Owner Hub for live bookings, Google Drive & Sheets sync, AI Estimator, and standalone ZIP backups.',
        canonicalPath: '/owner',
        ogType: 'website',
      };
    default:
      return {
        title: `${profile.brandName} – Edmonton House & Move-Out Cleaning`,
        description:
          'Trusted Edmonton residential, deep, move-out, and commercial cleaning by Tidyups Cleaning Service Inc. Eco-friendly products, 4.8-star reviews, 16 services, and local Greater Edmonton crews.',
        canonicalPath: '/',
        ogType: 'website',
      };
  }
}
