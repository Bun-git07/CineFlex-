// ============================================================================
// CineFlex — Movies, Series, Episodes, Seat Hall, Snacks & Membership Data
// Pure Vanilla ES6 JavaScript
// ============================================================================

export const CINEMAS_LIST = [
  'Legend Cinema – Eden Garden',
  'Legend Cinema – Midtown Mall',
  'CineFlex IMAX Plex – Sorya Center',
  'CineFlex VIP Lounge – Chip Mong 271'
];

export const DATES_LIST = [
  { id: '2026-11-19', label: 'TODAY', dayNum: '19', month: 'NOV', fullLabel: 'Thu, 19 Nov' },
  { id: '2026-11-20', label: 'FRI', dayNum: '20', month: 'NOV', fullLabel: 'Fri, 20 Nov' },
  { id: '2026-11-21', label: 'SAT', dayNum: '21', month: 'NOV', fullLabel: 'Sat, 21 Nov' },
  { id: '2026-11-22', label: 'SUN', dayNum: '22', month: 'NOV', fullLabel: 'Sun, 22 Nov' },
  { id: '2026-11-23', label: 'MON', dayNum: '23', month: 'NOV', fullLabel: 'Mon, 23 Nov' },
  { id: '2026-11-24', label: 'TUE', dayNum: '24', month: 'NOV', fullLabel: 'Tue, 24 Nov' }
];

export const FORMATS_LIST = [
  'All Formats',
  'IMAX Laser',
  '4DX Kinetic',
  'ScreenX 270°',
  'VIP Gold Class'
];

export const HERO_SPOTLIGHTS = [
  {
    id: 'cyber-odyssey',
    kickerTheater: 'NOW IN THEATERS (IMAX 3D)',
    kickerVod: 'EPISODES 1–3 DIGITAL VOD',
    score: '9.6 IMDB',
    titleMain: 'CYBER ODYSSEY :',
    titleAccent: 'NEON DAWN',
    synopsis:
      'In a rain-drenched megalopolis governed by sentient neural networks, an ex-enforcer uncovers a forbidden memory core that could rewrite the solar grid. Experience unprecedented kinetic 4DX motion and crystal-clear laser projection.',
    director: 'Dir. Lucian Vance',
    duration: '2h 38m',
    genre: 'Sci-Fi / Action / Cyberpunk',
    rating: 'NC-16+',
    cropKey: 'hero_cyber_odyssey',
    movieId: 'movie-cyber-odyssey',
    seriesId: 'series-neon-frontier',
    epPrice: 1.99
  },
  {
    id: 'dune-resurgence',
    kickerTheater: 'IMAX 70MM EXCLUSIVE',
    kickerVod: 'PRE-ORDER 4K DIGITAL MASTER',
    score: '9.4 IMDB',
    titleMain: 'DUNE :',
    titleAccent: 'RESURGENCE PART II',
    synopsis:
      'Across the burning obsidian dunes of Arrakis, alliances fracture as ancient sandworm prophecies collide with imperial orbital fleets in breathtaking 64-channel Dolby Atmos.',
    director: 'Dir. Denis V.',
    duration: '2h 46m',
    genre: 'Sci-Fi / Adventure',
    rating: 'PG-13',
    cropKey: 'poster_dune',
    movieId: 'movie-dune',
    seriesId: 'series-chrono-collapse',
    epPrice: 2.49
  },
  {
    id: 'ebenezer-carol',
    kickerTheater: 'HOLIDAY IMAX PREMIERE',
    kickerVod: 'EARLY HOME STREAMING',
    score: '9.1 IMDB',
    titleMain: 'EBENEZER :',
    titleAccent: 'A CHRISTMAS CAROL',
    synopsis:
      'The nightmare began long before Christmas Eve. A visually haunting gothic reimagining of the timeless winter tale captured in dual 4K laser projection.',
    director: 'Dir. Ti West',
    duration: '2h 12m',
    genre: 'Fantasy / Drama',
    rating: 'G-13',
    cropKey: 'poster_ebenezer',
    movieId: 'movie-ebenezer',
    seriesId: 'series-shadow-syndicate',
    epPrice: 1.99
  }
];

export const THEATRICAL_MOVIES = [
  {
    id: 'movie-ebenezer',
    title: 'Ebenezer: A Christmas Carol',
    genre: 'Fantasy / Drama',
    primaryGenre: 'Fantasy',
    year: 2026,
    duration: '2h 12m',
    rating: 'G-13',
    score: '9.1',
    badgeLeft: 'Audience 96%',
    formatBadge: 'IMAX LASER',
    audioBadge: 'Dolby Atmos',
    formats: ['IMAX Laser', 'VIP Gold Class'],
    status: 'now_showing',
    cropKey: 'poster_ebenezer',
    palette: ['#0f172a', '#1e3a5f', '#f59e0b'],
    hallName: 'Screen Hall 3',
    synopsis:
      'A atmospheric gothic retelling of Charles Dickens’ classic ghost story set in candlelit Victorian London, mastered for Curved IMAX Laser and 64-channel Spatial Atmos.',
    showtimes: [
      { time: '12:45 PM', available: true },
      { time: '03:30 PM', available: true },
      { time: '06:15 PM', available: true },
      { time: '09:00 PM', available: true, featured: true },
      { time: '11:30 PM', available: true },
      { time: 'Sold Out', available: false }
    ]
  },
  {
    id: 'movie-dune',
    title: 'Dune: Resurgence (Part II)',
    genre: 'Sci-Fi / Adventure',
    primaryGenre: 'Sci-Fi',
    year: 2026,
    duration: '2h 46m',
    rating: 'PG-13',
    score: '8.8',
    badgeLeft: 'Trending',
    formatBadge: 'IMAX 70MM',
    audioBadge: '4DX',
    formats: ['IMAX Laser', '4DX Kinetic'],
    status: 'now_showing',
    cropKey: 'poster_dune',
    palette: ['#2e1909', '#451a03', '#f59e0b'],
    hallName: 'IMAX Grand Hall 1',
    synopsis:
      'Epic desert warfare and prophetic destiny unfold across deep-space empires with synchronized 4DX motion seats and IMAX 70mm clarity.',
    showtimes: [
      { time: '01:15 PM', available: true },
      { time: '04:45 PM', available: true },
      { time: '08:00 PM', available: true },
      { time: '10:15 PM', available: true },
      { time: '11:45 PM', available: true },
      { time: '01:00 AM', available: true }
    ]
  },
  {
    id: 'movie-phantom',
    title: 'The Phantom Sovereign: Eclipse',
    genre: 'Horror / Mystery',
    primaryGenre: 'Horror',
    year: 2026,
    duration: '1h 54m',
    rating: 'R-18+',
    score: '8.4',
    badgeLeft: 'R-18+',
    formatBadge: 'SCREENX',
    audioBadge: 'GOLD CLASS',
    extraMeta: 'Khmer Sub',
    formats: ['ScreenX 270°', 'VIP Gold Class'],
    status: 'now_showing',
    cropKey: 'poster_phantom',
    palette: ['#2a0a18', '#140814', '#ef4444'],
    hallName: 'ScreenX 270° Hall 4',
    synopsis:
      'Inside a cursed opera fortress, an investigative violinist awakens an ancient sovereign entity that projects across panoramic 270-degree theater walls.',
    showtimes: [
      { time: '02:00 PM', available: true },
      { time: '05:00 PM', available: true },
      { time: '07:45 PM', available: true },
      { time: '09:45 PM', available: true },
      { time: '11:15 PM', available: true },
      { time: '00:30 AM', available: true }
    ]
  },
  {
    id: 'movie-starlight',
    title: 'Starlight Odyssey: The Core',
    genre: 'Animation / Adventure',
    primaryGenre: 'Animation',
    year: 2026,
    duration: '1h 48m',
    rating: 'All Ages',
    score: '9.3',
    badgeLeft: 'Family Choice',
    formatBadge: 'LASER 3D',
    audioBadge: 'DOLBY',
    formats: ['IMAX Laser', '4DX Kinetic'],
    status: 'now_showing',
    cropKey: 'poster_starlight',
    palette: ['#0f172a', '#1e1b4b', '#38bdf8'],
    hallName: 'Laser 3D Hall 2',
    synopsis:
      'Two young star-navigators and their bioluminescent robot companion journey to the heart of a dying nebula to reignite their home constellation.',
    showtimes: [
      { time: '10:30 AM', available: true },
      { time: '01:00 PM', available: true },
      { time: '03:45 PM', available: true },
      { time: '06:20 PM', available: true },
      { time: '08:45 PM', available: true },
      { time: '10:30 PM', available: true }
    ]
  },
  {
    id: 'movie-cyber-odyssey',
    title: 'Cyber Odyssey: Neon Dawn',
    genre: 'Sci-Fi / Action',
    primaryGenre: 'Sci-Fi',
    year: 2026,
    duration: '2h 38m',
    rating: 'NC-16+',
    score: '9.6',
    badgeLeft: 'IMAX Exclusive',
    formatBadge: 'IMAX 3D',
    audioBadge: '4DX KINETIC',
    formats: ['IMAX Laser', '4DX Kinetic', 'VIP Gold Class'],
    status: 'now_showing',
    cropKey: 'hero_cyber_odyssey',
    palette: ['#082f49', '#0f172a', '#38bdf8'],
    hallName: 'Screen Hall 3',
    synopsis:
      'In a rain-drenched megalopolis governed by sentient neural networks, an ex-enforcer uncovers a forbidden memory core that could rewrite the solar grid.',
    showtimes: [
      { time: '01:30 PM', available: true },
      { time: '04:15 PM', available: true },
      { time: '07:30 PM', available: true, featured: true },
      { time: '09:30 PM', available: true },
      { time: '11:00 PM', available: true },
      { time: 'Sold Out', available: false }
    ]
  },
  {
    id: 'movie-angkor-empire',
    title: 'Angkor Chronicles: Golden Empire',
    genre: 'Action / Historical',
    primaryGenre: 'Action',
    year: 2026,
    duration: '2h 24m',
    rating: 'PG-13',
    score: '9.4',
    badgeLeft: 'Dec 2026 Premiere',
    formatBadge: 'IMAX LASER',
    audioBadge: 'KHMER ATMOS',
    formats: ['IMAX Laser', 'VIP Gold Class'],
    status: 'coming_soon',
    cropKey: 'series_chrono',
    palette: ['#3b2106', '#1c1917', '#f59e0b'],
    hallName: 'VIP Gold Lounge 1',
    synopsis:
      'A sweeping historical spectacle chronicling the master architects and royal guardians of Angkor during the zenith of the Khmer Empire.',
    showtimes: [
      { time: '02:00 PM', available: true },
      { time: '06:00 PM', available: true, featured: true },
      { time: '09:00 PM', available: true }
    ]
  },
  {
    id: 'movie-velocity-apex',
    title: 'Velocity Zero: Night Circuit',
    genre: 'Action / Sport',
    primaryGenre: 'Action',
    year: 2025,
    duration: '2h 08m',
    rating: 'PG-13',
    score: '8.9',
    badgeLeft: 'Pre-Sale Open',
    formatBadge: '4DX KINETIC',
    audioBadge: 'SCREENX',
    formats: ['4DX Kinetic', 'ScreenX 270°'],
    status: 'coming_soon',
    cropKey: 'series_singapore',
    palette: ['#0c192c', '#1e1b4b', '#38bdf8'],
    hallName: '4DX Motion Hall 5',
    synopsis:
      'Feel every downshift and rain-soaked hairpin turn as rival street telemetry drivers battle across the midnight Marina Bay street circuit.',
    showtimes: [
      { time: '04:00 PM', available: true },
      { time: '07:15 PM', available: true },
      { time: '10:00 PM', available: true }
    ]
  },
  {
    id: 'movie-mekong-whisper',
    title: 'Whisper of the Mekong',
    genre: 'Horror / Mystery',
    primaryGenre: 'Horror',
    year: 2025,
    duration: '1h 58m',
    rating: 'R-18+',
    score: '8.7',
    badgeLeft: 'Advance Tickets',
    formatBadge: 'VIP GOLD CLASS',
    audioBadge: 'DOLBY 7.1',
    formats: ['VIP Gold Class', 'ScreenX 270°'],
    status: 'coming_soon',
    cropKey: 'series_shadow',
    palette: ['#06281e', '#090d16', '#10b981'],
    hallName: 'VIP Gold Lounge 2',
    synopsis:
      'When a river expedition uncovers a sunken colonial bell along the upper Mekong delta, the crew must survive a three-night fogbound mystery.',
    showtimes: [
      { time: '05:30 PM', available: true },
      { time: '08:30 PM', available: true },
      { time: '11:15 PM', available: true }
    ]
  }
];

export const DIGITAL_SERIES_CATALOG = [
  {
    id: 'series-neon-frontier',
    type: 'series',
    title: 'The Neon Frontier',
    genre: 'Sci-Fi & Cyberpunk',
    primaryGenre: 'Sci-Fi',
    year: 2026,
    score: '4.9',
    ratingsCount: '14.2k ratings',
    badgeTop: 'TRENDING #1 DIGITAL SERIES',
    badgeTech: '4K UHD · DOLBY VISION · ATMOS 7.1',
    seasonKicker: 'SEASON 1 · 10 EPISODES',
    creator: 'K. Vance-Sato',
    cast: 'Elena Rost, Min-Ho Park, David O’Connell',
    language: 'English (Master), Khmer Dub & Sub',
    synopsis:
      'In New Neo-Vegas, rogue synthetic neural-agent Lyra Kane discovers a hidden subnet capable of hacking human memory matrices. Hunted by high-orbit mega-corporations and mercenary ghost squads, she must navigate the cyber-underworld to decode the protocol before planetary shutdown.',
    seasonPassPrice: 14.99,
    seasonPassOriginal: 24.9,
    goldPassPrice: 11.99,
    diamondPassPrice: 0.0,
    rental30DayPrice: 7.99,
    singleEpPrice: 1.49,
    cropKey: 'series_neon_frontier',
    palette: ['#0f172a', '#164e63', '#38bdf8'],
    episodes: [
      {
        id: 'nf-ep-01',
        num: '01',
        title: 'Pilot: The Awakening',
        duration: '58m 12s',
        tech: 'Subtitles: EN, KH',
        badge: 'FREE PREVIEW',
        badgeGold: true,
        price: 0.0,
        isFreePreview: true,
        cropKey: 'ep_01',
        desc: 'Awakening in Sector-9, a decommissioned military android awakens with corrupted memory fragments of the solar core.'
      },
      {
        id: 'nf-ep-02',
        num: '02',
        title: 'Shadows in the Grid',
        duration: '52m 40s',
        tech: '4K UHD · 5.1',
        badge: 'EPISODE 02',
        price: 1.49,
        cropKey: 'ep_02',
        desc: 'Kane infiltrates a clandestine black-market cyber-den to seek the truth behind the neural ghost transmissions.'
      },
      {
        id: 'nf-ep-03',
        num: '03',
        title: 'Quantum Breach',
        duration: '55m 05s',
        tech: 'Dolby 7.1',
        badge: 'EPISODE 03',
        price: 1.49,
        defaultInCart: true,
        cropKey: 'ep_03',
        desc: 'Corporate hunters trigger a grid-wide quarantine, forcing Kane into an unstable quantum data tunnel.'
      },
      {
        id: 'nf-ep-04',
        num: '04',
        title: 'Zero Protocol',
        duration: '50m 18s',
        tech: '4K HDR',
        badge: 'EPISODE 04',
        price: 1.49,
        defaultInCart: true,
        cropKey: 'ep_04',
        desc: 'A high-stakes aerial skyway chase forces an emergency crash landing in the abandoned industrial wastelands.'
      },
      {
        id: 'nf-ep-05',
        num: '05',
        title: 'Convergence',
        duration: '61m 45s',
        tech: 'Priority Access',
        badge: 'NEW RELEASE',
        badgeGold: true,
        price: 1.99,
        cropKey: 'ep_05',
        desc: 'The factions converge at the Central Neural Relay for a high-intensity showdown that changes Neo-Vegas forever.'
      },
      {
        id: 'nf-ep-06',
        num: '06',
        title: 'Static Horizon',
        duration: '49m 10s',
        tech: '4K UHD',
        badge: 'EPISODE 06',
        price: 1.49,
        cropKey: 'ep_06',
        desc: 'With communications severed, the crew constructs an analog radio array to broadcast the unredacted syndicate logs.'
      },
      {
        id: 'nf-ep-07',
        num: '07',
        title: 'Ghost in the Core',
        duration: '54m 30s',
        tech: 'Dolby Vision',
        badge: 'EPISODE 07',
        price: 1.49,
        cropKey: 'ep_07',
        desc: 'Kane must confront an ethereal digital consciousness born from deleted human memories inside the mainframe.'
      },
      {
        id: 'nf-ep-08',
        num: '08',
        title: 'The Orbital Gate',
        duration: '57m 22s',
        tech: 'Season Climax Pt. 1',
        badge: 'EPISODE 08',
        price: 1.49,
        cropKey: 'ep_08',
        desc: 'The rebellion launches an all-out assault against the orbital elevator uplink before planetary lockdown completes.'
      },
      {
        id: 'nf-ep-09',
        num: '09',
        title: 'Neural Singularity',
        duration: '59m 04s',
        tech: '4K UHD · Atmos',
        badge: 'EPISODE 09',
        price: 1.49,
        cropKey: 'ep_09',
        desc: 'Aboard the orbital ring, Lyra unlocks the final encryption key linking her past to the architect of the grid.'
      },
      {
        id: 'nf-ep-10',
        num: '10',
        title: 'Dawn of Neo-Vegas (Finale)',
        duration: '1h 12m',
        tech: 'IMAX Mastered',
        badge: 'SEASON FINALE',
        badgeGold: true,
        price: 1.99,
        cropKey: 'ep_10',
        desc: 'Feature-length season finale: The fate of two billion connected minds hangs on a single override command.'
      }
    ]
  },
  {
    id: 'series-chrono-collapse',
    type: 'series',
    title: 'The Chrono Collapse',
    genre: 'Sci-Fi / Time Thriller',
    primaryGenre: 'Sci-Fi',
    year: 2026,
    score: '4.8',
    ratingsCount: '9.8k ratings',
    badgeTop: 'NEW EPISODE WEEKLY',
    badgeTech: '4K · HDR · Atmos',
    seasonKicker: 'SEASON 2 · EPISODE 08',
    creator: 'M. Lindqvist',
    cast: 'Kai Takahashi, Sora Lin, Marcus Vance',
    language: 'English, Japanese, Khmer Sub',
    synopsis:
      'Kai returns to the prime timeline only to realize the neural rupture has cascaded across all 12 districts. Watch the mind-bending temporal thriller in 4K HDR.',
    seasonPassPrice: 11.99,
    seasonPassOriginal: 18.99,
    goldPassPrice: 9.59,
    diamondPassPrice: 0.0,
    rental30DayPrice: 5.99,
    singleEpPrice: 0.99,
    ctaLabel: 'Rent Ep. 8',
    priceCaption: 'Individual Episode',
    cropKey: 'series_chrono',
    palette: ['#0c4a6e', '#1e1b4b', '#38bdf8'],
    episodes: [
      {
        id: 'cc-ep-01',
        num: '01',
        title: 'Fracture Point Zero',
        duration: '51m 10s',
        tech: '4K HDR',
        badge: 'FREE PREVIEW',
        badgeGold: true,
        price: 0.0,
        isFreePreview: true,
        cropKey: 'series_chrono',
        desc: 'A routine temporal anchor test sends District 4 twelve hours out of phase with the rest of Tokyo.'
      },
      {
        id: 'cc-ep-08',
        num: '08',
        title: 'The Paradox Horizon',
        duration: '56m 40s',
        tech: 'Dolby Atmos',
        badge: 'NEW EPISODE 08',
        badgeGold: true,
        price: 0.99,
        defaultInCart: true,
        cropKey: 'ep_05',
        desc: 'Kai returns to the prime timeline only to realize the neural rupture has cascaded across all 12 districts.'
      }
    ]
  },
  {
    id: 'series-shadow-syndicate',
    type: 'series',
    title: 'Shadow Syndicate',
    genre: 'Crime / Espionage',
    primaryGenre: 'Action',
    year: 2025,
    score: '4.9',
    ratingsCount: '11.4k ratings',
    badgeTop: 'FULL SEASON DROPPED',
    badgeTech: 'Dolby Vision',
    seasonKicker: 'SEASON 1 · 10 EPISODES',
    creator: 'S. Chanthou & R. Thorne',
    cast: 'Claire Moreau, Dara Sok, Viktor K.',
    language: 'English, French, Khmer Sub',
    synopsis:
      'Binge the complete high-stakes thriller where an elite cabal of international fixers quietly pulls the strings of global financial security.',
    seasonPassPrice: 12.99,
    seasonPassOriginal: 19.99,
    goldPassPrice: 10.39,
    diamondPassPrice: 0.0,
    rental30DayPrice: 6.49,
    singleEpPrice: 1.29,
    ctaLabel: 'Season Pass',
    priceCaption: 'Full Season Pass',
    cropKey: 'series_shadow',
    palette: ['#1e293b', '#0f172a', '#f59e0b'],
    episodes: [
      {
        id: 'ss-ep-01',
        num: '01',
        title: 'The Geneva Ledger',
        duration: '54m 15s',
        tech: 'Dolby Vision',
        badge: 'FREE PREVIEW',
        badgeGold: true,
        price: 0.0,
        isFreePreview: true,
        cropKey: 'series_shadow',
        desc: 'An encrypted sovereign bond transfer triggers a silent manhunt across three capitals.'
      },
      {
        id: 'ss-ep-02',
        num: '02',
        title: 'Diplomatic Immunity',
        duration: '52m 08s',
        tech: '4K UHD',
        badge: 'EPISODE 02',
        price: 1.29,
        cropKey: 'ep_02',
        desc: 'Inside a high-altitude embassy gala, Moreau must swap a biometric key before midnight.'
      }
    ]
  },
  {
    id: 'series-singapore-circuit',
    type: 'series',
    title: 'Singapore Night Circuit',
    genre: 'Action / Motorsport',
    primaryGenre: 'Action',
    year: 2026,
    score: '4.7',
    ratingsCount: '8.3k ratings',
    badgeTop: 'IMAX ENHANCED',
    badgeTech: '4K 60FPS · Atmos',
    seasonKicker: 'SEASON 3 · EPISODE 04',
    creator: 'D. Tan & L. Mercer',
    cast: 'Ryan Lim, Priya Nair, Matteo Rossi',
    language: 'English, Mandarin, Khmer Sub',
    synopsis:
      'Inside the telemetry room during the wet-tyre monsoon race. Raw team radios, high heart rates, and an unbelievable final lap showdown.',
    seasonPassPrice: 13.99,
    seasonPassOriginal: 21.99,
    goldPassPrice: 11.19,
    diamondPassPrice: 0.0,
    rental30DayPrice: 6.99,
    singleEpPrice: 1.49,
    ctaLabel: 'Rent Ep. 4',
    priceCaption: '4K Streaming',
    cropKey: 'series_singapore',
    palette: ['#1e1b4b', '#31102f', '#f59e0b'],
    episodes: [
      {
        id: 'sn-ep-01',
        num: '01',
        title: 'Lights Out at Marina Bay',
        duration: '48m 50s',
        tech: 'IMAX Enhanced',
        badge: 'FREE PREVIEW',
        badgeGold: true,
        price: 0.0,
        isFreePreview: true,
        cropKey: 'series_singapore',
        desc: 'Qualifying under the floodlights pushes two rookie drivers to the edge of mechanical grip.'
      },
      {
        id: 'sn-ep-04',
        num: '04',
        title: 'Monsoon Sector Three',
        duration: '53m 18s',
        tech: 'Dolby Atmos',
        badge: 'EPISODE 04',
        badgeGold: true,
        price: 1.49,
        defaultInCart: true,
        cropKey: 'ep_04',
        desc: 'Torrential rain hits lap 42 as pit wall strategists gamble everything on slick tires.'
      }
    ]
  },
  {
    id: 'vod-movie-cyber-cut',
    type: 'movie',
    title: 'Cyber Odyssey: Director’s Cut (4K)',
    genre: 'Sci-Fi / Cyberpunk Movie',
    primaryGenre: 'Sci-Fi',
    year: 2026,
    score: '4.9',
    ratingsCount: '19.1k ratings',
    badgeTop: 'PREMIER HOME RELEASE',
    badgeTech: '4K HDR10+ · IMAX RATIO',
    seasonKicker: 'FEATURE FILM · 2H 52M',
    creator: 'Dir. Lucian Vance',
    cast: 'Elena Rost, Kenji Sato',
    language: 'English, Khmer Dub & Sub',
    synopsis:
      'Own the extended home cinema master of Cyber Odyssey: Neon Dawn featuring 14 minutes of additional world-building and director commentary.',
    seasonPassPrice: 9.99,
    seasonPassOriginal: 14.99,
    goldPassPrice: 7.99,
    diamondPassPrice: 0.0,
    rental30DayPrice: 3.99,
    singleEpPrice: 3.99,
    ctaLabel: 'Buy 4K Master',
    priceCaption: '4K Digital Movie',
    cropKey: 'hero_cyber_odyssey',
    palette: ['#082f49', '#0f172a', '#38bdf8'],
    episodes: [
      {
        id: 'co-feature-01',
        num: '01',
        title: 'Full Feature Film (4K IMAX Master)',
        duration: '2h 52m',
        tech: '4K HDR · Atmos',
        badge: 'FEATURE FILM',
        badgeGold: true,
        price: 3.99,
        cropKey: 'hero_cyber_odyssey',
        desc: 'Complete 4K UHD home release with bonus making-of featurette and isolated score track.'
      }
    ]
  },
  {
    id: 'vod-movie-khmer-blade',
    type: 'movie',
    title: 'Blade of the Khmer Kingdom',
    genre: 'Action / Historical Movie',
    primaryGenre: 'Action',
    year: 2025,
    score: '4.8',
    ratingsCount: '7.5k ratings',
    badgeTop: 'LOCAL BOX OFFICE HIT',
    badgeTech: '4K UHD · KHMER MASTER',
    seasonKicker: 'FEATURE FILM · 2H 15M',
    creator: 'Dir. Vannak Sok',
    cast: 'Rithy Chhem, Sophea Meas',
    language: 'Khmer (Original), English Sub',
    synopsis:
      'A royal blacksmith forges a legendary Damascus blade to defend the ancient capital from invading warlords in this martial-arts epic.',
    seasonPassPrice: 7.99,
    seasonPassOriginal: 12.99,
    goldPassPrice: 6.39,
    diamondPassPrice: 0.0,
    rental30DayPrice: 2.99,
    singleEpPrice: 2.99,
    ctaLabel: 'Buy Movie',
    priceCaption: 'Digital Ownership',
    cropKey: 'poster_dune',
    palette: ['#451a03', '#1c1917', '#f59e0b'],
    episodes: [
      {
        id: 'bk-feature-01',
        num: '01',
        title: 'Full Feature Film + Martial Arts Choreo Reel',
        duration: '2h 15m',
        tech: '4K UHD · Khmer 7.1',
        badge: 'FEATURE FILM',
        badgeGold: true,
        price: 2.99,
        cropKey: 'poster_dune',
        desc: 'Full theatrical feature film plus 25-minute Bokator stunt choreography documentary.'
      }
    ]
  }
];

export const CONCESSIONS_MENU = [
  {
    id: 'snack-caramel-coldbrew',
    name: 'Caramel Crunch & Cold Brew',
    desc: '1x Large Popcorn + 1x Nitro Draft',
    price: 3.5,
    recommended: true
  },
  {
    id: 'snack-truffle-duo',
    name: 'Truffle Butter Popcorn Combo',
    desc: '1x Gourmet Truffle Popcorn + 1x Coke Zero',
    price: 4.5,
    recommended: false
  },
  {
    id: 'snack-nacho-supreme',
    name: 'VIP Nacho Cheese & Iced Latte',
    desc: '1x Warm Nacho Tray + 1x Signature Latte',
    price: 4.99,
    recommended: false
  }
];

/**
 * Membership Tiers combining the 3-screen UI mockup cards and Section 6 of the PDF Proposal
 */
export const MEMBERSHIP_TIERS = {
  none: {
    id: 'none',
    name: 'Standard Guest',
    shortBadge: 'GUEST ACCOUNT',
    monthlyPrice: 0,
    vodPassPrice: 0,
    ticketDiscountRate: 0,
    proposalDiscountRate: 0,
    freeSnackThreshold: null,
    freeSnackMaxVal: 0,
    freeTheaterQuota: 0,
    freeOnlineQuota: 0,
    freeEpisodeForVip: false
  },
  pro: {
    id: 'pro',
    name: 'Pro Member',
    shortBadge: 'PRO MEMBER',
    monthlyPrice: 4.99,
    vodPassPrice: 4.99,
    ticketDiscountRate: 0.1, // 10%
    proposalDiscountRate: 0.1, // 10% from PDF Table
    freeSnackThreshold: null, // No free snacks in PDF Table
    freeSnackMaxVal: 0,
    freeTheaterQuota: 0,
    freeOnlineQuota: 0,
    freeEpisodeForVip: false,
    tagline: 'Ideal for frequent moviegoers wanting early theater booking & 10% VOD rental discounts.',
    perks: [
      { text: '10% Off all Regular & 2D Cinema Tickets & Digital Store purchases', included: true },
      { text: '48h Early Access to Advance Ticket Sales', included: true },
      { text: '$0.50 Discount on each Digital VOD Episode', included: true },
      { text: 'Free F&B Popcorn Perks (Excluded)', included: false }
    ]
  },
  gold: {
    id: 'gold',
    name: 'Gold Tier',
    shortBadge: 'GOLD MEMBER',
    monthlyPrice: 12.99,
    vodPassPrice: 9.99,
    ticketDiscountRate: 0.2, // 20% from PDF Table
    proposalDiscountRate: 0.2,
    freeSnackThreshold: 8.99, // Free snack up to $4.99 for purchase above $8.99
    freeSnackMaxVal: 4.99,
    freeTheaterQuota: 0,
    freeOnlineQuota: 1, // 1 free online movie/series
    freeEpisodeForVip: false,
    tagline: 'Premium experience tier for cinephiles craving IMAX perks, free snacks above $8.99 & digital bundles.',
    perks: [
      { text: '20% Off Movie & Series Purchases + IMAX/4DX Tickets', included: true },
      { text: 'Free Snacks (up to $4.99) on purchases above $8.99', included: true },
      { text: '1 Free Digital Movie or Series (Online) + 5 Episode Vouchers/mo', included: true },
      { text: 'Exclusive Invite to Midnight Premieres', included: true }
    ]
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond VIP',
    shortBadge: 'DIAMOND VIP',
    monthlyPrice: 24.99,
    vodPassPrice: 19.99,
    ticketDiscountRate: 0.25, // Matches mockup -25% automatic on $10 -> -$2.50 = $11.85 total!
    proposalDiscountRate: 0.3, // 30% on digital purchases or 100% free VIP episodes
    freeSnackThreshold: 0, // Free snacks up to $4.99 on every hall & seat booking
    freeSnackMaxVal: 4.99,
    freeTheaterQuota: 1, // 1 free movie at the theater
    freeOnlineQuota: 3, // 3 free movies/series online
    freeEpisodeForVip: true,
    tagline: 'The apex tier. Unlimited digital episode streaming, private VIP lounge access, and maximum theatrical savings.',
    perks: [
      { text: '25%–30% Flat Discount across all Cinema Formats & VIP Lounges', included: true },
      { text: '100% Free Digital Episodes & 3 Free Online Series/Movie Passes', included: true },
      { text: '1 Free Theater Movie Pass + Free Snack (up to $4.99) on every booking', included: true },
      { text: 'VIP Valet Parking + Zero Booking Fees & Instant Cancellations', included: true }
    ]
  }
};

export const VALID_COUPONS = {
  CINEFLEX10: { code: 'CINEFLEX10', label: '$2.00 Off Cinema or VOD Order', amountOff: 2.0 },
  STUDENT20: { code: 'STUDENT20', label: '15% Student Discount', percentOff: 0.15 },
  VIPWELCOME: { code: 'VIPWELCOME', label: '$3.00 Welcome Voucher', amountOff: 3.0 }
};

/**
 * Generates the default seat layout for rows F, E, D, C (VIP Sofa), B & A (Diamond Suite)
 * matching Screen 3 of the CineFlex mockup!
 */
export function buildHallSeatRows(occupiedSeatIds = []) {
  const occupiedSet = new Set(occupiedSeatIds);
  const standardRows = ['F', 'E', 'D'];
  const rows = [];

  standardRows.forEach((rowLetter) => {
    const seats = [];
    for (let col = 1; col <= 10; col++) {
      const id = `${rowLetter}${col}`;
      seats.push({
        id,
        row: rowLetter,
        col: String(col),
        label: String(col),
        type: 'standard',
        typeName: 'Standard Seat',
        price: 5.0,
        reserved: occupiedSet.has(id),
        aisleAfter: col === 3 || col === 8
      });
    }
    rows.push({ rowLetter, rowClass: 'standard-row', seats });
  });

  // Row C: VIP Sofa ($8.50) V-1 to V-6
  const vipSeats = [];
  for (let col = 1; col <= 6; col++) {
    const id = `C-V${col}`;
    vipSeats.push({
      id,
      row: 'C',
      col: `V-${col}`,
      label: `V-${col}`,
      type: 'vip',
      typeName: 'VIP Sofa',
      price: 8.5,
      reserved: occupiedSet.has(id),
      aisleAfter: col === 2 || col === 4
    });
  }
  rows.push({ rowLetter: 'C', rowClass: 'vip-row', seats: vipSeats });

  // Rows B & A: Diamond Suite ($12.00)
  ['B', 'A'].forEach((rowLetter) => {
    const count = rowLetter === 'B' ? 4 : 3;
    const prefix = rowLetter === 'B' ? 'V' : 'D';
    const suiteSeats = [];
    for (let col = 1; col <= count; col++) {
      const id = `${rowLetter}-${prefix}${col}`;
      suiteSeats.push({
        id,
        row: rowLetter,
        col: `${prefix}-${col}`,
        label: `${prefix}-${col}`,
        type: 'diamond',
        typeName: 'Diamond Suite',
        price: 12.0,
        reserved: occupiedSet.has(id),
        aisleAfter: false
      });
    }
    rows.push({ rowLetter, rowClass: 'diamond-row', seats: suiteSeats });
  });

  return rows;
}
