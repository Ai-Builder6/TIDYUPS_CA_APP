export interface ServiceLocation {
  slug: string;
  city: string;
  region: string;
  tagline: string;
  description: string;
  neighborhoods: string[];
  postalPrefixes: string[];
  driveTimeFromHq: string;
  lat: number;
  lng: number;
  popularServices: string[];
  localHighlights: string[];
  faq: Array<{ q: string; a: string }>;
}

export const LOCATIONS: ServiceLocation[] = [
  {
    slug: '/edmonton-cleaning-services',
    city: 'Edmonton',
    region: 'Capital Region HQ',
    tagline: 'Headquartered in Chappelle SW with crews dispatching daily across every quadrant of Edmonton.',
    description:
      'From heritage homes in Glenora and Highlands to new-build infills in Windermere, Chappelle, Summerside, and Downtown high-rise condos, our Edmonton teams deliver reliable residential, deep, move-out, and commercial cleaning 7 days a week.',
    neighborhoods: [
      'Chappelle',
      'Windermere',
      'Summerside',
      'Glenora',
      'Oliver / Wîhkwêntôwin',
      'Strathcona',
      'Terwillegar',
      'Griesbach',
    ],
    postalPrefixes: ['T5J', 'T5K', 'T5M', 'T5N', 'T6E', 'T6H', 'T6R', 'T6W', 'T6X'],
    driveTimeFromHq: '0–25 min across all quadrants',
    lat: 53.5461,
    lng: -113.4938,
    popularServices: ['Home Cleaning Services', 'Move Out Cleaning', 'Deep Cleaning Services'],
    localHighlights: [
      'Same-week and next-day residential dispatch across North, South, West & Central Edmonton',
      'Condo-friendly low-noise HEPA vacuums and elevator/concierge access coordination',
      'Winter salt & gravel entryway care tailored for Alberta freeze-thaw seasons',
    ],
    faq: [
      {
        q: 'Do you charge a travel fee inside Edmonton?',
        a: 'No travel surcharge applies anywhere inside the Anthony Henday ring and surrounding Edmonton neighbourhoods.',
      },
      {
        q: 'Can you coordinate with downtown condo concierges?',
        a: 'Yes. Add your buzzer code, concierge check-in instructions, or lockbox details right in our booking form.',
      },
    ],
  },
  {
    slug: '/st-albert-cleaning-services',
    city: 'St. Albert',
    region: 'Northwest Metro',
    tagline: 'Detail-focused recurring home care and inspection-ready move-outs throughout St. Albert.',
    description:
      'Busy St. Albert families in Erin Ridge, Oakmont, Lacombe Park, and Jensen Lakes rely on our consistent recurring crews and biodegradable, pet-safe cleaning products.',
    neighborhoods: ['Erin Ridge', 'Oakmont', 'Lacombe Park', 'Jensen Lakes', 'Deer Ridge', 'Grandin'],
    postalPrefixes: ['T8N'],
    driveTimeFromHq: '25–35 min via Anthony Henday NW',
    lat: 53.6305,
    lng: -113.6256,
    popularServices: ['Home Cleaning Services', 'Deep Cleaning Services', 'Spring Cleaning'],
    localHighlights: [
      'Dedicated recurring crews so the same trusted pros know your home preferences',
      'Safe plant-based solutions ideal for families with kids, dogs, and hardwood floors',
      'Thorough basement and bonus-room detailing for two-storey St. Albert homes',
    ],
    faq: [
      {
        q: 'Which days do Tidyups crews service St. Albert?',
        a: 'We dispatch crews to St. Albert Monday through Sunday from 8:00 AM to 8:00 PM.',
      },
    ],
  },
  {
    slug: '/sherwood-park-cleaning-services',
    city: 'Sherwood Park',
    region: 'Strathcona County',
    tagline: 'Trusted house cleaning, deep refreshes, and acreage care across Sherwood Park.',
    description:
      'Serving Emerald Hills, Summerwood, Glen Allan, Heritage Hills, and surrounding Strathcona County homes with thorough checklists and insured crews.',
    neighborhoods: ['Emerald Hills', 'Summerwood', 'Glen Allan', 'Heritage Hills', 'Lakeland Ridge', 'Mills Haven'],
    postalPrefixes: ['T8A', 'T8H'],
    driveTimeFromHq: '20–30 min via Henday East / Baseline Rd',
    lat: 53.5413,
    lng: -113.3187,
    popularServices: ['Deep Cleaning Services', 'Home Cleaning Services', 'Post-Construction Cleaning'],
    localHighlights: [
      'Experienced with expansive open-concept kitchens, quartz islands, and stainless appliances',
      'Post-renovation drywall dust extraction for Strathcona County remodels',
      'Flexible bi-weekly and monthly maintenance schedules with zero lock-in contracts',
    ],
    faq: [
      {
        q: 'Do you service acreages just outside Sherwood Park?',
        a: 'Yes, we regularly clean Strathcona County acreages within 15 minutes of Sherwood Park.',
      },
    ],
  },
  {
    slug: '/spruce-grove-cleaning-services',
    city: 'Spruce Grove',
    region: 'Parkland Corridor',
    tagline: 'Spotless recurring house cleaning and move-out turnovers for Spruce Grove homes.',
    description:
      'From Harvest Ridge and Tonewood to Prescott and Jesperdale, our Parkland crews bring commercial-grade HEPA filtration and clear room-by-room checklists.',
    neighborhoods: ['Harvest Ridge', 'Tonewood', 'Prescott', 'Jesperdale', 'Greenbury', 'McLaughlin'],
    postalPrefixes: ['T7X'],
    driveTimeFromHq: '25–35 min via Highway 16A / Whitemud',
    lat: 53.545,
    lng: -113.9008,
    popularServices: ['Move Out Cleaning', 'Home Cleaning Services', 'Carpet & Upholstery Care'],
    localHighlights: [
      'Move-out checklists aligned with Alberta landlord & property-management standards',
      'Pet hair removal and baseboard detailing for active family households',
      'Transparent flat-rate booking with optional inside-oven and inside-fridge add-ons',
    ],
    faq: [
      {
        q: 'How far in advance should I book a Spruce Grove move-out clean?',
        a: 'We recommend 3–5 days ahead during month-end rushes, though next-day openings are often available.',
      },
    ],
  },
  {
    slug: '/leduc-cleaning-services',
    city: 'Leduc',
    region: 'South Highway 2 Corridor',
    tagline: 'Fast south-side dispatch from Chappelle SW right into Leduc neighbourhoods.',
    description:
      'Located just minutes south of our Chappelle headquarters, Leduc homes in Southfork, Tribute, Deer Valley, and Bridgeport get rapid arrival windows for home, Airbnb, and commercial cleaning.',
    neighborhoods: ['Southfork', 'Tribute', 'Deer Valley', 'Bridgeport', 'Meadowview', 'West Haven'],
    postalPrefixes: ['T9E'],
    driveTimeFromHq: '15–20 min via QEII South',
    lat: 53.2594,
    lng: -113.5491,
    popularServices: ['Airbnb & Short-Term Rental Turnover', 'Home Cleaning Services', 'Move In Cleaning'],
    localHighlights: [
      'Airport-corridor Airbnb & short-term rental turnover specialists with linen resets',
      'Quick 15-minute dispatch from our Southwest Edmonton base',
      'New-build move-in dust removal for Leduc developing subdivisions',
    ],
    faq: [
      {
        q: 'Do you offer same-day Airbnb turnovers near the Edmonton International Airport?',
        a: 'Yes, we schedule reliable 11:00 AM–3:00 PM check-out to check-in resets for Leduc hosts.',
      },
    ],
  },
  {
    slug: '/beaumont-cleaning-services',
    city: 'Beaumont',
    region: 'Southeast Metro',
    tagline: 'Right next door to our SW Edmonton hub—dependable home and deep cleaning in Beaumont.',
    description:
      'Serving Coloniale Estates, Dansereau Meadows, Triomphe, and Four Seasons with eco-friendly recurring house cleaning and thorough seasonal deep cleans.',
    neighborhoods: ['Coloniale Estates', 'Dansereau Meadows', 'Triomphe', 'Place Chaleureuse', 'Eaglemont'],
    postalPrefixes: ['T4X'],
    driveTimeFromHq: '10–15 min via 41 Ave SW / 50 St',
    lat: 53.3572,
    lng: -113.4147,
    popularServices: ['Home Cleaning Services', 'Deep Cleaning Services', 'Move Out Cleaning'],
    localHighlights: [
      'Closest neighbouring community to our Chappelle SW headquarters',
      'Ideal for busy commuter families needing reliable weekly or bi-weekly upkeep',
      'Eco-friendly, fragrance-free options available upon request',
    ],
    faq: [
      {
        q: 'Do you bring all supplies and vacuums to Beaumont appointments?',
        a: 'Yes. Every crew arrives fully equipped with commercial HEPA vacuums, microfibre cloths, and biodegradable cleaners.',
      },
    ],
  },
  {
    slug: '/stony-plain-cleaning-services',
    city: 'Stony Plain',
    region: 'Parkland County',
    tagline: 'Warm, dependable cleaning teams serving Stony Plain homes and small businesses.',
    description:
      'From Westerra and Genesis on the Lakes to Old Town Stony Plain, our vetted pros deliver sparkling kitchens, sanitized bathrooms, and spotless floors.',
    neighborhoods: ['Westerra', 'Genesis on the Lakes', 'Silverstone', 'High Park', 'Forest Green'],
    postalPrefixes: ['T7Z'],
    driveTimeFromHq: '30–40 min via Highway 16A',
    lat: 53.5264,
    lng: -114.0069,
    popularServices: ['Home Cleaning Services', 'Spring Cleaning', 'Move Out Cleaning'],
    localHighlights: [
      'Full-home deep cleans tailored for seasonal transitions and open-house prep',
      'Bonded, insured WCB-covered professionals you can trust with key or keypad access',
      'Clear arrival windows with 15-minute pre-arrival text updates',
    ],
    faq: [
      {
        q: 'Is Tidyups insured and WCB-covered in Parkland County?',
        a: 'Yes, every cleaner is background-checked, bonded, WCB-covered, and backed by commercial liability insurance.',
      },
    ],
  },
  {
    slug: '/fort-saskatchewan-cleaning-services',
    city: 'Fort Saskatchewan',
    region: 'Northeast Industrial & Residential',
    tagline: 'Residential upkeep, rental turnovers, and office cleaning in Fort Saskatchewan.',
    description:
      'Supporting Southfort, Westpark, Sienna, and downtown Fort Saskatchewan residences and local offices with crisp, reliable cleaning schedules.',
    neighborhoods: ['Southfort', 'Westpark', 'Sienna', 'Pineview', 'Forest Ridge'],
    postalPrefixes: ['T8L'],
    driveTimeFromHq: '30–40 min via Anthony Henday NE / Hwy 21',
    lat: 53.7128,
    lng: -113.2132,
    popularServices: ['Commercial & Office Cleaning', 'Move Out Cleaning', 'Home Cleaning Services'],
    localHighlights: [
      'Shift-worker friendly morning and afternoon arrival windows',
      'Inspection-ready move-out cleans for Fort Saskatchewan rental properties',
      'After-hours commercial and clinic sanitization along the Highway 21 corridor',
    ],
    faq: [
      {
        q: 'Can you schedule recurring cleanings around rotating shift schedules?',
        a: 'Yes! We accommodate custom recurring intervals or easy online rescheduling.',
      },
    ],
  },
  {
    slug: '/devon-cleaning-services',
    city: 'Devon',
    region: 'Southwest River Valley',
    tagline: 'Eco-conscious house cleaning along the North Saskatchewan River in Devon.',
    description:
      'Minutes southwest of Chappelle, our Devon service covers Ravines of Devon, South Ravines, and Battery Creek with gentle, biodegradable cleaning solutions.',
    neighborhoods: ['Ravines of Devon', 'South Ravines', 'Battery Creek', 'Oakland', 'Highwood'],
    postalPrefixes: ['T9G'],
    driveTimeFromHq: '15–20 min via Highway 19',
    lat: 53.3636,
    lng: -113.7322,
    popularServices: ['Eco-Friendly Green Cleaning', 'Home Cleaning Services', 'Deep Cleaning Services'],
    localHighlights: [
      'Quick 15-minute commute via Highway 19 from our SW Edmonton headquarters',
      'Plant-derived, septic-safe cleaning solutions ideal for river-valley homes',
      'Thorough mudroom, hardwood, and window-sill detailing',
    ],
    faq: [
      {
        q: 'Are your cleaning products safe for septic systems and pets?',
        a: 'Yes. We use biodegradable, non-toxic formulations that are gentle on plumbing, pets, and indoor air quality.',
      },
    ],
  },
  {
    slug: '/nisku-cleaning-services',
    city: 'Nisku',
    region: 'Nisku Business Park',
    tagline: 'Dedicated commercial, industrial office, and showroom cleaning across Nisku.',
    description:
      'Keeping Nisku corporate offices, logistics facilities, engineering suites, and showrooms spotless with reliable after-hours and weekend janitorial crews.',
    neighborhoods: ['Nisku Business Park', 'Airport Perimeter', 'Sparrow Drive Corridor', '11 Street Commercial'],
    postalPrefixes: ['T9E'],
    driveTimeFromHq: '12–18 min via QEII South',
    lat: 53.3364,
    lng: -113.5328,
    popularServices: ['Commercial & Office Cleaning', 'Post-Construction Cleaning', 'Sanitizing & Disinfecting'],
    localHighlights: [
      'After-hours and weekend commercial crews that never disrupt office operations',
      'Breakroom, washroom, boardroom, and high-touch workstation disinfection',
      'Consistent invoicing and WCB-insured commercial cleaning teams',
    ],
    faq: [
      {
        q: 'Do you provide custom commercial cleaning plans for Nisku offices?',
        a: 'Yes. Contact us or book a commercial walkthrough to set up daily, twice-weekly, or weekly janitorial service.',
      },
    ],
  },
];
