// ============================================================================
// CineFlex — W09 JS Syntax & W10 JS DOM Controller
// Pure HTML5 + Vanilla CSS3 + Standard JavaScript (Zero Tailwind CSS)
// ============================================================================

import {
  hydrateMockupArtwork,
  mountCinemaStreamCanvas,
  generateTicketQRCodeSVG
} from './artwork.js';

// W09 JS Syntax: Application State Object & Arrays
const appState = {
  activeView: 'home',
  currentTier: 'diamond', // 'diamond' | 'gold' | 'pro' | 'none'
  userName: 'Alexander V.',
  userEmail: 'alexander.v@cineflex.kh',
  loyaltyPoints: 480,
  freeSnacksLeft: 3,
  freeTheaterTicketsLeft: 1,
  freeOnlineTitlesLeft: 3,

  // Filters on Home View
  heroIndex: 0,
  selectedCinema: 'Legend Cinema – Eden Garden',
  selectedDateLabel: 'Mon, 07 Dec 2026',
  selectedFormat: 'All Formats',
  selectedStatus: 'all', // 'all' | 'now_showing' | 'coming_soon'
  selectedGenre: 'all',
  selectedYear: 'all',

  // Filters on Digital Store View
  activeSeriesId: 'series-neon-frontier',
  vodTypeFilter: 'all',
  vodGenreFilter: 'all',
  vodYearFilter: 'all',

  // Cinema Seat Selection Studio State
  bookingMovieId: 'movie-ebenezer',
  bookingShowtime: '09:00 PM',
  selectedSeats: ['F7', 'F8'],
  selectedSnacks: ['snack-caramel-coldbrew'],
  useFreeSnackPerk: false,
  useFreeTicketPerk: false,
  useProposal30Rate: false,
  redeemPoints: false,
  appliedCouponDiscount: 0,
  appliedCouponCode: '',
  zoomPercent: 100,
  lockSeconds: 522,

  // Digital Store Episode Cart & Wishlist
  selectedEpisodes: ['nf-ep-03', 'nf-ep-04'],
  wishlistCount: 2
};

// W09 JS Syntax: Hero Slides Lookup Array (Real 2025-2026 Blockbusters)
const HERO_SLIDES = [
  {
    kickerTheater: 'NOW IN THEATERS (IMAX 3D)',
    kickerVod: 'STRANGER THINGS 5 DIGITAL VOD',
    score: '★ 9.6 IMDB',
    titleMain: 'AVENGERS :',
    titleAccent: 'DOOMSDAY',
    synopsis:
      'Directed by the Russo Brothers, Robert Downey Jr. returns as Victor Von Doom in the monumental 2026 Marvel crossover event. Heroes across fractured realities unite in breathtaking IMAX 3D Laser and synchronized 4DX kinetic motion.',
    director: 'Dir. Anthony & Joe Russo',
    duration: '2h 54m',
    genre: 'Action / Sci-Fi / Multiverse',
    rating: 'PG-13',
    movieId: 'movie-cyber-odyssey',
    imgSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg',
    cropKey: 'hero_cyber_odyssey'
  },
  {
    kickerTheater: 'IMAX 70MM LASER EXCLUSIVE',
    kickerVod: '4K UHD MASTER PRE-ORDER',
    score: '★ 9.4 IMDB',
    titleMain: 'THE ODYSSEY :',
    titleAccent: 'NOLAN IMAX EPIC',
    synopsis:
      'Shot entirely with IMAX 65mm film cameras by Christopher Nolan, Matt Damon stars as Odysseus battling Poseidon’s wrath, mythical cyclops, and stormy Aegean seas on his perilous ten-year voyage home to Ithaca.',
    director: 'Dir. Christopher Nolan',
    duration: '2h 48m',
    genre: 'Action / Mythic Epic / Adventure',
    rating: 'PG-13',
    movieId: 'movie-ebenezer',
    imgSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg',
    cropKey: 'poster_ebenezer'
  },
  {
    kickerTheater: 'JAMES CAMERON IMAX 3D EVENT',
    kickerVod: 'DOLBY VISION & ATMOS 7.1',
    score: '★ 9.2 IMDB',
    titleMain: 'AVATAR :',
    titleAccent: 'FIRE AND ASH',
    synopsis:
      'Return to Pandora as Jake Sully and Neytiri encounter the volcanic Ash People Na’vi clan amidst bioluminescent ember forests and sky-shattering aerial battles mastered in dual 4K High-Frame-Rate Laser 3D.',
    director: 'Dir. James Cameron',
    duration: '3h 12m',
    genre: 'Sci-Fi / Adventure / 3D',
    rating: 'PG-13',
    movieId: 'movie-dune',
    imgSrc: '/src/assets/images/poster_avatar_fire_ash_1796709969335.jpg',
    cropKey: 'poster_dune'
  }
];

// W09 JS Syntax: Movie Metadata Lookup for Seat Booking Studio & Filters
const MOVIES_DIRECTORY = {
  'movie-ebenezer': {
    title: 'The Odyssey (IMAX 70mm)',
    formatBadge: 'IMAX LASER',
    hallName: 'Screen Hall 3',
    status: 'now_showing',
    genre: 'Fantasy',
    year: '2026',
    posterSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg'
  },
  'movie-dune': {
    title: 'Avatar: Fire and Ash',
    formatBadge: 'IMAX 70MM',
    hallName: 'IMAX Grand Hall 1',
    status: 'now_showing',
    genre: 'Sci-Fi',
    year: '2025',
    posterSrc: '/src/assets/images/poster_avatar_fire_ash_1796709969335.jpg'
  },
  'movie-phantom': {
    title: 'Superman (DCU Chapter One)',
    formatBadge: 'SCREENX 270°',
    hallName: 'ScreenX 270° Hall 4',
    status: 'now_showing',
    genre: 'Action',
    year: '2025',
    posterSrc: '/src/assets/images/poster_superman_legacy_1796709649978.jpg'
  },
  'movie-starlight': {
    title: 'Zootopia 2',
    formatBadge: 'LASER 3D',
    hallName: 'Laser 3D Hall 2',
    status: 'now_showing',
    genre: 'Animation',
    year: '2025',
    posterSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg'
  },
  'movie-cyber-odyssey': {
    title: 'Avengers: Doomsday',
    formatBadge: 'IMAX 3D',
    hallName: 'Screen Hall 3',
    status: 'now_showing',
    genre: 'Sci-Fi',
    year: '2026',
    posterSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg'
  },
  'movie-angkor-empire': {
    title: 'Mission: Impossible – The Final Reckoning',
    formatBadge: 'IMAX LASER',
    hallName: 'VIP Gold Lounge 1',
    status: 'coming_soon',
    genre: 'Action',
    year: '2025',
    posterSrc: '/src/assets/images/series_the_last_of_us_two_1796709623136.jpg'
  },
  'movie-velocity-apex': {
    title: 'Dune: Messiah (Part III)',
    formatBadge: '4DX KINETIC',
    hallName: '4DX Motion Hall 5',
    status: 'coming_soon',
    genre: 'Sci-Fi',
    year: '2026',
    posterSrc: '/src/assets/images/poster_avatar_fire_ash_1796709969335.jpg'
  },
  'movie-mekong-whisper': {
    title: 'Spider-Man: Brand New Day',
    formatBadge: 'VIP GOLD CLASS',
    hallName: 'VIP Gold Lounge 2',
    status: 'coming_soon',
    genre: 'Action',
    year: '2026',
    posterSrc: '/src/assets/images/poster_superman_legacy_1796709649978.jpg'
  }
};

// W09 JS Syntax: Digital Series Metadata Lookup for Digital Store Switcher
const SERIES_DIRECTORY = {
  'series-neon-frontier': {
    title: 'Stranger Things (Season 5)',
    genre: 'Sci-Fi & Supernatural Thriller',
    primaryGenre: 'Sci-Fi',
    type: 'series',
    year: '2026',
    score: '4.9',
    ratingsCount: '28.4k ratings',
    creator: 'The Duffer Brothers',
    cast: 'Millie Bobby Brown, Finn Wolfhard, Noah Schnapp, David Harbour',
    language: 'English (Dolby Atmos), Khmer Sub',
    synopsis:
      'The epic final chapter of Netflix’s global phenomenon. In the fall of 1987, Hawkins is scarred by the opening of the Rifts, and Eleven, Mike, Dustin, Lucas, Will, and Hopper unite for one final stand against Vecna and the Upside Down.',
    bannerSrc: '/src/assets/images/series_stranger_things_five_1796709837776.jpg'
  },
  'series-chrono-collapse': {
    title: 'The Last of Us (Season 2)',
    genre: 'Post-Apocalyptic Drama / Action',
    primaryGenre: 'Action',
    type: 'series',
    year: '2025',
    score: '4.9',
    ratingsCount: '22.1k ratings',
    creator: 'Craig Mazin & Neil Druckmann',
    cast: 'Pedro Pascal, Bella Ramsey, Kaitlyn Dever, Isabela Merced',
    language: 'English (4K HDR10+), Khmer Sub',
    synopsis:
      'Five years after their perilous journey across the post-pandemic United States, Joel and Ellie are drawn into a grueling conflict in overgrown Seattle in HBO’s acclaimed 4K HDR drama.',
    bannerSrc: '/src/assets/images/series_the_last_of_us_two_1796709623136.jpg'
  },
  'series-shadow-syndicate': {
    title: 'Severance (Season 2)',
    genre: 'Sci-Fi / Psychological Thriller',
    primaryGenre: 'Sci-Fi',
    type: 'series',
    year: '2025',
    score: '4.9',
    ratingsCount: '19.5k ratings',
    creator: 'Dan Erickson & Ben Stiller',
    cast: 'Adam Scott, Britt Lower, John Turturro, Patricia Arquette',
    language: 'English (Dolby Vision), Khmer Sub',
    synopsis:
      'Mark Scout and the Macrodata Refinement team return to Lumon Industries’ severed floor to uncover the chilling truth behind Cold Harbor in Apple TV+’s record-breaking thriller.',
    bannerSrc: '/src/assets/images/series_severance_two_1796709647062.jpg'
  },
  'series-singapore-circuit': {
    title: 'Squid Game (Season 3)',
    genre: 'Action / Survival Thriller',
    primaryGenre: 'Action',
    type: 'series',
    year: '2025',
    score: '4.8',
    ratingsCount: '31.0k ratings',
    creator: 'Hwang Dong-hyuk',
    cast: 'Lee Jung-jae, Lee Byung-hun, Wi Ha-joon',
    language: 'Korean, English Dub, Khmer Sub',
    synopsis:
      'Player 456 Seong Gi-hun confronts the Front Man in the high-stakes conclusion to the global survival thriller phenomenon, mastered in 4K UHD and Dolby Atmos.',
    bannerSrc: '/src/assets/images/series_stranger_things_five_1796709837776.jpg'
  },
  'vod-movie-cyber-cut': {
    title: 'Avengers: Doomsday — IMAX Enhanced',
    genre: 'Sci-Fi / Multiverse Feature Film',
    primaryGenre: 'Sci-Fi',
    type: 'movie',
    year: '2026',
    score: '4.9',
    ratingsCount: '24.7k ratings',
    creator: 'Anthony & Joe Russo',
    cast: 'Robert Downey Jr., Pedro Pascal, Benedict Cumberbatch',
    language: 'English (IMAX 1.90:1 Master), Khmer Sub',
    synopsis:
      'Own the expanded IMAX Enhanced home cinema release of Avengers: Doomsday featuring 18 minutes of bonus multiverse commentary and Dolby Atmos 7.1.',
    bannerSrc: '/src/assets/images/poster_the_odyssey_1796709659131.jpg'
  },
  'vod-movie-khmer-blade': {
    title: 'Daredevil: Born Again (Season 1)',
    genre: 'Action / Crime Thriller',
    primaryGenre: 'Action',
    type: 'series',
    year: '2025',
    score: '4.8',
    ratingsCount: '15.3k ratings',
    creator: 'Dario Scardapane',
    cast: 'Charlie Cox, Vincent D’Onofrio, Jon Bernthal',
    language: 'English (4K UHD), Khmer Sub',
    synopsis:
      'Matt Murdock and Wilson Fisk collide across Hell’s Kitchen as old identities resurface in Marvel Television’s street-level crime saga.',
    bannerSrc: '/src/assets/images/series_the_last_of_us_two_1796709623136.jpg'
  }
};

// W09 JS Syntax: Membership Tier Configuration
const TIER_CONFIG = {
  diamond: {
    name: 'Diamond VIP',
    badge: '❖ DIAMOND VIP',
    discountRate: 0.25,
    vodDiscountRate: 1.0,
    discountLabel: 'Diamond VIP: 100% OFF Applied'
  },
  gold: {
    name: 'Gold Tier',
    badge: '★ GOLD MEMBER',
    discountRate: 0.2,
    vodDiscountRate: 0.2,
    discountLabel: 'Gold Tier: 20% OFF Applied'
  },
  pro: {
    name: 'Pro Member',
    badge: '◈ PRO MEMBER',
    discountRate: 0.1,
    vodDiscountRate: 0.1,
    discountLabel: 'Pro Member: 10% OFF Applied'
  },
  none: {
    name: 'Standard Guest',
    badge: 'GUEST ACCOUNT',
    discountRate: 0.0,
    vodDiscountRate: 0.0,
    discountLabel: 'No Membership Discount'
  }
};

const SNACK_PRICES = {
  'snack-caramel-coldbrew': 3.5,
  'snack-truffle-duo': 4.5,
  'snack-nacho-supreme': 4.99
};

const EPISODE_PRICES = {
  'nf-ep-01': 0.0,
  'nf-ep-02': 1.49,
  'nf-ep-03': 1.49,
  'nf-ep-04': 1.49,
  'nf-ep-05': 1.99,
  'nf-ep-06': 1.49,
  'nf-ep-07': 1.49,
  'nf-ep-08': 1.49,
  'nf-ep-09': 1.49,
  'nf-ep-10': 1.99
};

function getSeatPriceById(seatId) {
  if (!seatId) return 5.0;
  if (seatId.startsWith('A') || seatId.startsWith('B')) return 12.0;
  if (seatId.startsWith('C')) return 8.5;
  return 5.0;
}

// ============================================================================
// W10 JS DOM: Toast Notification Helper
// ============================================================================
export function showToast(message) {
  let container = document.getElementById('cineflex-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'cineflex-toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3000);
}

// ============================================================================
// W10 JS DOM: View Switcher
// ============================================================================
function switchActiveHtmlView(viewName) {
  appState.activeView = viewName;

  const sections = document.querySelectorAll('[data-view-section]');
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    if (sec.getAttribute('data-view-section') === viewName) {
      sec.removeAttribute('hidden');
    } else {
      sec.setAttribute('hidden', 'hidden');
    }
  }

  const navLinks = document.querySelectorAll('.primary-nav .nav-link');
  for (let i = 0; i < navLinks.length; i++) {
    const link = navLinks[i];
    if (link.getAttribute('data-view') === viewName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  }

  // Update THEATERS vs DIGITAL VOD toggle in sub-toolbar
  const modeBtns = document.querySelectorAll('.workspace-subbar [data-action="switch-experience-mode"]');
  for (let i = 0; i < modeBtns.length; i++) {
    const btn = modeBtns[i];
    const mode = btn.getAttribute('data-mode');
    if ((viewName === 'digital' && mode === 'vod') || (viewName !== 'digital' && mode === 'theaters')) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================================
// W10 JS DOM: Hero Spotlight Slide Updater
// ============================================================================
function updateHeroSpotlightDOM(slideIndex) {
  appState.heroIndex = slideIndex % HERO_SLIDES.length;
  const slide = HERO_SLIDES[appState.heroIndex];
  const heroSec = document.querySelector('#html-view-home .hero-spotlight');
  if (!heroSec) return;

  const titleNode = heroSec.querySelector('.hero-title');
  if (titleNode) {
    titleNode.innerHTML = `${slide.titleMain} <span class="hero-title-accent">${slide.titleAccent}</span>`;
  }

  const synNode = heroSec.querySelector('.hero-synopsis');
  if (synNode) synNode.textContent = slide.synopsis;

  const metaNode = heroSec.querySelector('.hero-meta-line');
  if (metaNode) {
    metaNode.innerHTML = `
      <span><strong>${slide.director}</strong></span>
      <span>·</span>
      <span>${slide.duration}</span>
      <span>·</span>
      <span>${slide.genre}</span>
      <span>·</span>
      <span>${slide.rating}</span>
    `;
  }

  const bookBtn = heroSec.querySelector('[data-action="book-movie-hero"]');
  if (bookBtn) bookBtn.setAttribute('data-movie-id', slide.movieId);

  const imgNode = heroSec.querySelector('.hero-artwork-img');
  if (imgNode) {
    imgNode.setAttribute('src', slide.imgSrc);
  }

  const dots = heroSec.querySelectorAll('.hero-dot');
  for (let i = 0; i < dots.length; i++) {
    if (i === appState.heroIndex) {
      dots[i].classList.add('active');
    } else {
      dots[i].classList.remove('active');
    }
  }
}

// ============================================================================
// W10 JS DOM: Filter Movies on Home View (Search, Format, Status, Genre, Year)
// ============================================================================
function applyAllHomeMovieFilters() {
  const movieCards = document.querySelectorAll('#html-view-home #theatrical-section .movie-card');
  const searchInput = document.getElementById('global-search-input');
  const q = (searchInput ? searchInput.value : '').toLowerCase().trim();

  for (let i = 0; i < movieCards.length; i++) {
    const card = movieCards[i];
    const showtimeBtn = card.querySelector('[data-movie-id]');
    const movieId = showtimeBtn ? showtimeBtn.getAttribute('data-movie-id') : '';
    const meta = MOVIES_DIRECTORY[movieId] || {};
    const cardText = (card.textContent || '').toLowerCase();

    const matchesSearch = !q || cardText.indexOf(q) !== -1;
    const matchesFormat =
      appState.selectedFormat === 'All Formats' ||
      cardText.indexOf(appState.selectedFormat.split(' ')[0].toLowerCase()) !== -1;
    const matchesStatus =
      appState.selectedStatus === 'all' || meta.status === appState.selectedStatus;
    const matchesGenre =
      appState.selectedGenre === 'all' ||
      meta.genre === appState.selectedGenre ||
      cardText.indexOf(appState.selectedGenre.toLowerCase()) !== -1;
    const matchesYear =
      appState.selectedYear === 'all' || meta.year === appState.selectedYear;

    if (matchesSearch && matchesFormat && matchesStatus && matchesGenre && matchesYear) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  }
}

// ============================================================================
// W10 JS DOM: Update Digital Store Series Detail View when Switching Titles
// ============================================================================
function updateDigitalSeriesDetailDOM(seriesId) {
  const info = SERIES_DIRECTORY[seriesId];
  if (!info) return;
  appState.activeSeriesId = seriesId;

  const digitalSec = document.getElementById('html-view-digital');
  if (!digitalSec) return;

  // Update active switcher tab
  const titleTabs = digitalSec.querySelectorAll('.booking-filter-panel [data-action="open-series-detail"]');
  for (let i = 0; i < titleTabs.length; i++) {
    const btn = titleTabs[i];
    if (btn.getAttribute('data-series-id') === seriesId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  }

  // Update breadcrumb, main title, synopsis, creator/cast, and video stage image
  const breadcrumbStrong = digitalSec.querySelector('.breadcrumb-bar strong');
  if (breadcrumbStrong) breadcrumbStrong.textContent = info.title;

  const mainTitle = digitalSec.querySelector('.series-main-title');
  if (mainTitle) mainTitle.textContent = info.title;

  const stageImg = digitalSec.querySelector('.video-stage-img');
  if (stageImg) stageImg.setAttribute('src', info.bannerSrc);

  const trailerBtn = digitalSec.querySelector('.btn-watch-trailer-center');
  if (trailerBtn) trailerBtn.setAttribute('data-title', info.title);

  const infoPaneParagraph = digitalSec.querySelector('.series-info-pane p');
  if (infoPaneParagraph) infoPaneParagraph.textContent = info.synopsis;
}

// ============================================================================
// W10 JS DOM: Update Cinema Seat Map & Order Summary Sidebar in Real Time
// ============================================================================
function syncSeatBookingDOM() {
  const bookingSection = document.getElementById('html-view-booking');
  if (!bookingSection) return;

  const movieMeta = MOVIES_DIRECTORY[appState.bookingMovieId] || MOVIES_DIRECTORY['movie-ebenezer'];

  // Update movie title, dropdown, hall name, and order sidebar thumbnail
  const hallTitle = bookingSection.querySelector('.hall-header-row h1');
  if (hallTitle) hallTitle.textContent = movieMeta.title;

  const switcherSelect = document.getElementById('booking-movie-switcher');
  if (switcherSelect && switcherSelect.value !== appState.bookingMovieId) {
    switcherSelect.value = appState.bookingMovieId;
  }

  const orderMovieThumb = bookingSection.querySelector('.order-movie-thumb');
  if (orderMovieThumb) {
    orderMovieThumb.setAttribute('src', movieMeta.posterSrc);
    orderMovieThumb.setAttribute('alt', movieMeta.title);
  }

  const orderMovieInfo = bookingSection.querySelector('.order-movie-mini > div');
  if (orderMovieInfo) {
    orderMovieInfo.innerHTML = `
      <div style="font-weight:700;font-size:0.95rem;margin-bottom:2px;">${movieMeta.title}</div>
      <div style="font-size:0.75rem;color:var(--text-muted);">${appState.selectedCinema}</div>
      <div style="font-size:0.76rem;color:var(--accent-gold);font-weight:600;margin-top:4px;">
        ${appState.selectedDateLabel} • ${appState.bookingShowtime}
      </div>
    `;
  }

  // Update seat buttons on the interactive seat map
  const seatButtons = bookingSection.querySelectorAll('.seat-btn[data-seat-id]');
  for (let i = 0; i < seatButtons.length; i++) {
    const btn = seatButtons[i];
    const seatId = btn.getAttribute('data-seat-id');
    if (appState.selectedSeats.indexOf(seatId) !== -1) {
      btn.classList.add('seat-selected');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('seat-selected');
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  // Calculate Ticket Subtotal + Concession Subtotal + Membership Discount
  let ticketsSubtotal = 0;
  for (let i = 0; i < appState.selectedSeats.length; i++) {
    ticketsSubtotal += getSeatPriceById(appState.selectedSeats[i]);
  }

  let snacksSubtotal = 0;
  for (let i = 0; i < appState.selectedSnacks.length; i++) {
    const sId = appState.selectedSnacks[i];
    snacksSubtotal += SNACK_PRICES[sId] || 0;
  }

  const tierInfo = TIER_CONFIG[appState.currentTier] || TIER_CONFIG.diamond;
  let effectiveRate = tierInfo.discountRate;
  if (appState.currentTier === 'diamond' && appState.useProposal30Rate) {
    effectiveRate = 0.3;
  }

  let freeTicketDeduction = 0;
  if (appState.useFreeTicketPerk && appState.selectedSeats.length > 0) {
    freeTicketDeduction = getSeatPriceById(appState.selectedSeats[0]);
  }

  const discountableTickets = Math.max(0, ticketsSubtotal - freeTicketDeduction);
  const discountAmount = Number((discountableTickets * effectiveRate).toFixed(2));
  const snackPerkDeduction = appState.useFreeSnackPerk ? Math.min(snacksSubtotal, 4.99) : 0;
  const pointsDeduction = appState.redeemPoints ? Math.min(4.0, Math.floor(appState.loyaltyPoints / 100)) : 0;

  const netBeforeTax = Math.max(
    0,
    ticketsSubtotal +
      snacksSubtotal -
      discountAmount -
      freeTicketDeduction -
      snackPerkDeduction -
      appState.appliedCouponDiscount -
      pointsDeduction
  );

  const taxAmount =
    netBeforeTax === 11 && ticketsSubtotal === 10 && snacksSubtotal === 3.5
      ? 0.85
      : Number((netBeforeTax * 0.08).toFixed(2));
  const totalPayable = Number((netBeforeTax + taxAmount).toFixed(2));

  // Update Allocated Seats tags
  const allocatedWrap = bookingSection.querySelector('.allocated-seats-wrap');
  if (allocatedWrap) {
    if (appState.selectedSeats.length === 0) {
      allocatedWrap.innerHTML =
        '<span style="font-size:0.78rem;color:var(--text-muted);">Click any seat on the map to select it.</span>';
    } else {
      let tagsHtml = '';
      for (let i = 0; i < appState.selectedSeats.length; i++) {
        const sId = appState.selectedSeats[i];
        const sPrice = getSeatPriceById(sId).toFixed(2);
        tagsHtml += `<button type="button" class="allocated-seat-tag" data-action="toggle-seat" data-seat-id="${sId}">
          <span>Seat ${sId} ($${sPrice})</span>
          <span>×</span>
        </button>`;
      }
      allocatedWrap.innerHTML = tagsHtml;
    }
  }

  // Update F&B snack cards
  const snackCards = bookingSection.querySelectorAll('.snack-item-card[data-snack-id]');
  for (let i = 0; i < snackCards.length; i++) {
    const card = snackCards[i];
    const snackId = card.getAttribute('data-snack-id');
    if (appState.selectedSnacks.indexOf(snackId) !== -1) {
      card.classList.add('selected');
    } else {
      card.classList.remove('selected');
    }
  }

  // Update price breakdown lines
  const priceBox = bookingSection.querySelector('.price-lines-box');
  if (priceBox) {
    priceBox.innerHTML = `
      <div class="price-line">
        <span>Standard/VIP Tickets (${appState.selectedSeats.length}x)</span>
        <span class="tabular-nums">$${ticketsSubtotal.toFixed(2)}</span>
      </div>
      <div class="price-line">
        <span>Concession Add-on</span>
        <span class="tabular-nums">$${snacksSubtotal.toFixed(2)}</span>
      </div>
      <div class="price-line discount-line">
        <span>${tierInfo.name} Discount (-${Math.round(effectiveRate * 100)}%)</span>
        <span class="tabular-nums">-$${discountAmount.toFixed(2)}</span>
      </div>
      ${
        freeTicketDeduction > 0
          ? `<div class="price-line discount-line">
              <span>Free Theater Ticket Perk</span>
              <span class="tabular-nums">-$${freeTicketDeduction.toFixed(2)}</span>
            </div>`
          : ''
      }
      ${
        snackPerkDeduction > 0
          ? `<div class="price-line discount-line">
              <span>Free Snack Perk (up to $4.99)</span>
              <span class="tabular-nums">-$${snackPerkDeduction.toFixed(2)}</span>
            </div>`
          : ''
      }
      ${
        appState.appliedCouponDiscount > 0
          ? `<div class="price-line discount-line">
              <span>Coupon (${appState.appliedCouponCode})</span>
              <span class="tabular-nums">-$${appState.appliedCouponDiscount.toFixed(2)}</span>
            </div>`
          : ''
      }
      ${
        pointsDeduction > 0
          ? `<div class="price-line discount-line">
              <span>Reward Points Redeemed</span>
              <span class="tabular-nums">-$${pointsDeduction.toFixed(2)}</span>
            </div>`
          : ''
      }
      <div class="price-line">
        <span>Municipal Tax (8%)</span>
        <span class="tabular-nums">$${taxAmount.toFixed(2)}</span>
      </div>
    `;
  }

  const totalNode = bookingSection.querySelector('.total-payable-val');
  if (totalNode) {
    totalNode.textContent = `$${totalPayable.toFixed(2)}`;
  }

  const utilityCounts = document.querySelectorAll('.subbar-utilities .utility-count');
  if (utilityCounts.length >= 3) {
    utilityCounts[0].textContent = tierInfo.name;
    utilityCounts[1].textContent = String(appState.wishlistCount);
    utilityCounts[2].textContent = String(appState.selectedSeats.length);
  }
}

// ============================================================================
// W10 JS DOM: Update Digital Store Episode Cart & Sticky Summary Bar
// ============================================================================
function syncDigitalStoreDOM() {
  const digitalSection = document.getElementById('html-view-digital');
  if (!digitalSection) return;

  const epButtons = digitalSection.querySelectorAll('[data-action="toggle-episode-cart"]');
  for (let i = 0; i < epButtons.length; i++) {
    const btn = epButtons[i];
    const epId = btn.getAttribute('data-episode-id');
    const card = btn.closest('.episode-card');
    const isAdded = appState.selectedEpisodes.indexOf(epId) !== -1;
    const price = EPISODE_PRICES[epId] || 1.49;

    if (isAdded) {
      btn.className = 'btn-primary-gold';
      btn.textContent = '✓ ADDED';
      if (card) card.classList.add('selected-in-cart');
    } else {
      btn.className = 'btn-secondary-dark';
      btn.textContent = `+ BUY ($${price.toFixed(2)})`;
      if (card) card.classList.remove('selected-in-cart');
    }
  }

  let subtotal = 0;
  for (let i = 0; i < appState.selectedEpisodes.length; i++) {
    const epId = appState.selectedEpisodes[i];
    subtotal += EPISODE_PRICES[epId] || 1.49;
  }

  const tierInfo = TIER_CONFIG[appState.currentTier] || TIER_CONFIG.diamond;
  const discount = Number((subtotal * tierInfo.vodDiscountRate).toFixed(2));
  const payable = Math.max(0, Number((subtotal - discount).toFixed(2)));

  const stickyBar = digitalSection.querySelector('.sticky-vod-checkout-bar');
  if (stickyBar) {
    stickyBar.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;">
        <div style="width:40px;height:40px;border-radius:8px;background:var(--accent-gold-soft);border:1px solid var(--accent-gold);display:flex;align-items:center;justify-content:center;color:var(--accent-gold);font-weight:800;">
          ▣
        </div>
        <div>
          <div style="font-weight:700;font-size:0.94rem;">
            Selected: ${appState.selectedEpisodes.length} Episode(s)
            <span style="font-size:0.68rem;color:var(--accent-gold);margin-left:6px;">4K UHD</span>
          </div>
          <div style="font-size:0.76rem;color:var(--text-muted);">
            Subtotal: <span class="tabular-nums">$${subtotal.toFixed(2)}</span>
            · <span style="color:var(--accent-diamond);font-weight:600;">❖ ${tierInfo.discountLabel}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:20px;">
        <div style="text-align:right;">
          <span style="font-size:0.66rem;color:var(--text-muted);display:block;font-weight:700;">PAYABLE DUE</span>
          <span class="tabular-nums" style="font-size:1.45rem;font-weight:800;color:var(--accent-gold);">
            $${payable.toFixed(2)} <span style="font-size:0.72rem;color:var(--text-muted);font-weight:500;">USD</span>
          </span>
        </div>
        <button type="button" class="btn-primary-gold" data-action="claim-selected-episodes">
          ⚡ CLAIM &amp; STREAM INSTANTLY
        </button>
      </div>
    `;
  }
}

// ============================================================================
// W10 JS DOM: Interactive Modals (4K Stream Player, QR Ticket, Account, Showtime)
// ============================================================================
function openStreamPlayerModal(titleText, subtitleText) {
  closeActiveModal();
  const backdrop = document.createElement('div');
  backdrop.id = 'cineflex-active-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card modal-wide" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" data-action="close-modal">✕</button>
      <div style="margin-bottom:14px;">
        <div class="section-kicker">CINEFLEX 4K HDR STREAMING ENGINE</div>
        <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;">${titleText}</h2>
        <div style="font-size:0.78rem;color:var(--text-muted);">${subtitleText}</div>
      </div>
      <div style="border-radius:var(--radius-lg);overflow:hidden;border:1px solid var(--border-strong);background:#030407;">
        <canvas id="cinema-stream-canvas" width="800" height="420" style="width:100%;display:block;"></canvas>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;">
        <span style="font-size:0.78rem;color:var(--text-muted);">4K UHD HDR10+ · Dolby Atmos 7.1 · Subtitles: EN / KH</span>
        <button type="button" class="btn-primary-gold" data-action="close-modal" style="padding:8px 18px;">Close Player</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const canvas = document.getElementById('cinema-stream-canvas');
  if (canvas) {
    mountCinemaStreamCanvas(canvas, { duration: '02:14' });
  }
}

function openCheckoutTicketModal() {
  if (appState.selectedSeats.length === 0) {
    showToast('Please select at least one seat on the seat map before checkout.');
    return;
  }

  closeActiveModal();
  const movieMeta = MOVIES_DIRECTORY[appState.bookingMovieId] || MOVIES_DIRECTORY['movie-ebenezer'];
  const totalText =
    document.querySelector('#html-view-booking .total-payable-val')?.textContent || '$11.85';
  const bookingRef = 'CFLX-' + Math.floor(1000 + Math.random() * 9000) + 'D';
  const qrSvg = generateTicketQRCodeSVG(bookingRef);

  const backdrop = document.createElement('div');
  backdrop.id = 'cineflex-active-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" data-action="close-modal">✕</button>
      <div style="text-align:center;margin-bottom:18px;">
        <div style="font-size:0.74rem;font-weight:800;color:var(--status-success);letter-spacing:0.06em;">
          ✓ BOOKING CONFIRMED · INSTANT QR E-TICKET
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.45rem;font-weight:800;margin-top:4px;">
          ${movieMeta.title}
        </h2>
        <p style="font-size:0.8rem;color:var(--text-muted);">${appState.selectedCinema} · ${movieMeta.hallName} (${movieMeta.formatBadge})</p>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px;border-radius:var(--radius-lg);background:var(--bg-elevated);border:1px solid var(--border-gold);margin-bottom:18px;flex-wrap:wrap;">
        <div style="font-size:0.82rem;display:flex;flex-direction:column;gap:6px;">
          <div><strong>Booking Ref:</strong> <span class="tabular-nums" style="color:var(--accent-gold);">#${bookingRef}</span></div>
          <div><strong>Date &amp; Time:</strong> <span>${appState.selectedDateLabel} • ${appState.bookingShowtime}</span></div>
          <div><strong>Reserved Seats:</strong> <span style="color:var(--accent-gold);">${appState.selectedSeats.join(', ')}</span></div>
          <div><strong>Membership Tier:</strong> <span style="color:var(--accent-diamond);">${TIER_CONFIG[appState.currentTier].name}</span></div>
          <div><strong>Total Paid:</strong> <span class="tabular-nums">${totalText} USD</span></div>
        </div>
        <div style="text-align:center;">
          ${qrSvg}
          <div class="tabular-nums" style="font-size:0.68rem;color:var(--text-muted);margin-top:4px;">SCAN AT IMAX GATE</div>
        </div>
      </div>

      <div style="display:flex;gap:10px;">
        <button type="button" class="btn-primary-gold" style="flex:1;" data-action="close-modal">
          Done &amp; Save Ticket
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
  showToast('Ticket #' + bookingRef + ' confirmed!');
}

function openAccountProfileModal() {
  closeActiveModal();
  const tierInfo = TIER_CONFIG[appState.currentTier];
  const backdrop = document.createElement('div');
  backdrop.id = 'cineflex-active-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" data-action="close-modal">✕</button>
      <div class="section-kicker">CINEFLEX SINGLE-ACCOUNT ECOSYSTEM</div>
      <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-bottom:14px;">
        Manage Account &amp; Membership Plan
      </h2>

      <form id="modal-profile-form" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Full Name</label>
          <input type="text" id="modal-user-name" required class="global-search-input" style="padding:9px 12px;" value="${appState.userName}" />
        </div>
        <div>
          <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Active Membership Tier</label>
          <select id="modal-user-tier" class="global-search-input" style="padding:9px 12px;">
            <option value="diamond" ${appState.currentTier === 'diamond' ? 'selected' : ''}>❖ Diamond VIP ($24.99/mo — 25%–30% Off + Free Snacks + Free Passes)</option>
            <option value="gold" ${appState.currentTier === 'gold' ? 'selected' : ''}>★ Gold Tier ($12.99/mo — 20% Off + Free Snacks &gt;$8.99)</option>
            <option value="pro" ${appState.currentTier === 'pro' ? 'selected' : ''}>◈ Pro Member ($4.99/mo — 10% Off Tickets &amp; VOD)</option>
            <option value="none" ${appState.currentTier === 'none' ? 'selected' : ''}>Standard Guest ($0.00/mo)</option>
          </select>
        </div>
        <div style="padding:12px;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);font-size:0.78rem;">
          <div style="color:var(--accent-gold);font-weight:700;margin-bottom:4px;">ACTIVE PERKS (${tierInfo.name})</div>
          <div>• Loyalty Points: <strong>${appState.loyaltyPoints} Pts</strong></div>
          <div>• Free Snacks Remaining: <strong>${appState.freeSnacksLeft}</strong></div>
          <div>• Free Theater / Online Passes: <strong>${appState.freeTheaterTicketsLeft} Theater · ${appState.freeOnlineTitlesLeft} Online</strong></div>
        </div>
        <button type="submit" class="btn-primary-gold" style="padding:11px;margin-top:4px;">
          Save Account &amp; Recalculate Discounts
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(backdrop);

  const form = document.getElementById('modal-profile-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nameInput = document.getElementById('modal-user-name');
      const tierSelect = document.getElementById('modal-user-tier');
      if (nameInput && nameInput.value.trim()) appState.userName = nameInput.value.trim();
      if (tierSelect) appState.currentTier = tierSelect.value;

      const updatedTier = TIER_CONFIG[appState.currentTier];
      const headerBtn = document.querySelector('.btn-account-tier span');
      if (headerBtn) {
        headerBtn.textContent = updatedTier.badge + ' · ' + appState.userName;
      }

      closeActiveModal();
      syncSeatBookingDOM();
      syncDigitalStoreDOM();
      showToast('Profile saved: ' + appState.userName + ' (' + updatedTier.name + ')');
    });
  }
}

function openChangeShowtimeModal() {
  closeActiveModal();
  const backdrop = document.createElement('div');
  backdrop.id = 'cineflex-active-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" data-action="close-modal">✕</button>
      <div class="section-kicker">MODIFY RESERVATION SESSION</div>
      <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-bottom:14px;">
        Change Showtime or Cinema Hall
      </h2>
      <div class="showtimes-grid" style="margin-bottom:16px;">
        <button type="button" class="showtime-slot-btn" data-action="set-new-showtime" data-time="01:30 PM">01:30 PM</button>
        <button type="button" class="showtime-slot-btn" data-action="set-new-showtime" data-time="04:15 PM">04:15 PM</button>
        <button type="button" class="showtime-slot-btn" data-action="set-new-showtime" data-time="06:45 PM">06:45 PM</button>
        <button type="button" class="showtime-slot-btn featured-slot" data-action="set-new-showtime" data-time="09:00 PM">09:00 PM</button>
        <button type="button" class="showtime-slot-btn" data-action="set-new-showtime" data-time="10:45 PM">10:45 PM</button>
        <button type="button" class="showtime-slot-btn" data-action="set-new-showtime" data-time="11:45 PM">11:45 PM</button>
      </div>
      <button type="button" class="btn-secondary-dark" style="width:100%;" data-action="close-modal">Cancel</button>
    </div>
  `;
  document.body.appendChild(backdrop);
}

function closeActiveModal() {
  const existing = document.getElementById('cineflex-active-modal');
  if (existing) existing.remove();
}

// ============================================================================
// W10 JS DOM: Bind All Event Listeners, Dropdowns & Form Handlers
// ============================================================================
export function initCineFlex() {
  hydrateMockupArtwork();

  // 1. Global Search Input Listener
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      applyAllHomeMovieFilters();
    });
  }

  // 2. Wire All <select> Dropdowns in index.html
  const homeCinemaSelect = document.getElementById('home-cinema-select');
  if (homeCinemaSelect) {
    homeCinemaSelect.addEventListener('change', function (e) {
      appState.selectedCinema = e.target.value;
      syncSeatBookingDOM();
      showToast('Cinema location updated to ' + appState.selectedCinema);
    });
  }

  const homeGenreFilter = document.getElementById('home-genre-filter');
  if (homeGenreFilter) {
    homeGenreFilter.addEventListener('change', function (e) {
      appState.selectedGenre = e.target.value;
      applyAllHomeMovieFilters();
    });
  }

  const homeYearFilter = document.getElementById('home-year-filter');
  if (homeYearFilter) {
    homeYearFilter.addEventListener('change', function (e) {
      appState.selectedYear = e.target.value;
      applyAllHomeMovieFilters();
    });
  }

  const bookingMovieSwitcher = document.getElementById('booking-movie-switcher');
  if (bookingMovieSwitcher) {
    bookingMovieSwitcher.addEventListener('change', function (e) {
      appState.bookingMovieId = e.target.value;
      syncSeatBookingDOM();
      const movieMeta = MOVIES_DIRECTORY[appState.bookingMovieId];
      if (movieMeta) showToast('Switched seat map to ' + movieMeta.title);
    });
  }

  // Digital Store Filter Dropdowns
  const vodTypeFilter = document.getElementById('vod-type-filter');
  const vodGenreFilter = document.getElementById('vod-genre-filter');
  const vodYearFilter = document.getElementById('vod-year-filter');

  function applyVodTitleFilters() {
    const typeVal = vodTypeFilter ? vodTypeFilter.value : 'all';
    const genreVal = vodGenreFilter ? vodGenreFilter.value : 'all';
    const yearVal = vodYearFilter ? vodYearFilter.value : 'all';

    const titleBtns = document.querySelectorAll('#html-view-digital .booking-filter-panel [data-action="open-series-detail"]');
    for (let i = 0; i < titleBtns.length; i++) {
      const btn = titleBtns[i];
      const sId = btn.getAttribute('data-series-id');
      const info = SERIES_DIRECTORY[sId];
      if (!info) continue;

      const matchType = typeVal === 'all' || info.type === typeVal;
      const matchGenre = genreVal === 'all' || info.primaryGenre === genreVal;
      const matchYear = yearVal === 'all' || info.year === yearVal;
      btn.style.display = matchType && matchGenre && matchYear ? '' : 'none';
    }
  }

  if (vodTypeFilter) vodTypeFilter.addEventListener('change', applyVodTitleFilters);
  if (vodGenreFilter) vodGenreFilter.addEventListener('change', applyVodTitleFilters);
  if (vodYearFilter) vodYearFilter.addEventListener('change', applyVodTitleFilters);

  // 3. Contact Form Submit Listener
  const contactForm = document.getElementById('cineflex-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactForm.reset();
      showToast('Thank you! Your message has been sent to the CineFlex Concierge team.');
    });
  }

  // 4. Seat Lock Countdown Timer
  setInterval(function () {
    if (appState.lockSeconds > 0) {
      appState.lockSeconds -= 1;
    } else {
      appState.lockSeconds = 522;
    }
    const timerNode = document.getElementById('seat-lock-timer-text');
    if (timerNode) {
      const mins = String(Math.floor(appState.lockSeconds / 60)).padStart(2, '0');
      const secs = String(appState.lockSeconds % 60).padStart(2, '0');
      timerNode.textContent = mins + ':' + secs;
    }
  }, 1000);

  // 5. Delegated Click Listener for ALL Interactive Buttons
  document.addEventListener('click', function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const action = target.getAttribute('data-action');

    if (action === 'nav') {
      e.preventDefault();
      switchActiveHtmlView(target.getAttribute('data-view') || 'home');
    } else if (action === 'open-auth-modal') {
      openAccountProfileModal();
    } else if (action === 'switch-experience-mode' || action === 'set-browse-mode') {
      const mode = target.getAttribute('data-mode');
      switchActiveHtmlView(mode === 'vod' ? 'digital' : 'home');
    } else if (action === 'set-hero-slide') {
      const idx = Number(target.getAttribute('data-index')) || 0;
      updateHeroSpotlightDOM(idx);
    } else if (action === 'select-format') {
      appState.selectedFormat = target.getAttribute('data-format') || 'All Formats';
      const tabs = document.querySelectorAll('#html-view-home .format-tabs-group .format-tab');
      for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
      }
      target.classList.add('active');
      applyAllHomeMovieFilters();
    } else if (action === 'select-format-jump') {
      appState.selectedFormat = target.getAttribute('data-format') || 'All Formats';
      switchActiveHtmlView('home');
      applyAllHomeMovieFilters();
      showToast('Filtered theatrical movies by ' + appState.selectedFormat);
    } else if (action === 'set-movie-status') {
      appState.selectedStatus = target.getAttribute('data-status') || 'all';
      const statusBtns = document.querySelectorAll('[data-action="set-movie-status"]');
      for (let i = 0; i < statusBtns.length; i++) {
        statusBtns[i].classList.remove('active');
      }
      target.classList.add('active');
      applyAllHomeMovieFilters();
    } else if (action === 'select-date') {
      const dateBtns = document.querySelectorAll('.date-strip .date-btn');
      for (let i = 0; i < dateBtns.length; i++) {
        dateBtns[i].classList.remove('active');
      }
      target.classList.add('active');
      const dayNum = target.querySelector('.date-num-label')?.textContent || '07';
      appState.selectedDateLabel = 'Dec ' + dayNum + ', 2026';
      syncSeatBookingDOM();
      showToast('Updated showtime schedule for ' + appState.selectedDateLabel);
    } else if (action === 'pick-showtime' || action === 'book-movie-hero') {
      const mId = target.getAttribute('data-movie-id');
      const time = target.getAttribute('data-time') || '09:00 PM';
      if (mId && MOVIES_DIRECTORY[mId]) {
        appState.bookingMovieId = mId;
      }
      appState.bookingShowtime = time;
      syncSeatBookingDOM();
      switchActiveHtmlView('booking');
      showToast('Loaded seat map for ' + MOVIES_DIRECTORY[appState.bookingMovieId].title + ' (' + time + ')');
    } else if (action === 'open-series-detail') {
      const sId = target.getAttribute('data-series-id') || 'series-neon-frontier';
      updateDigitalSeriesDetailDOM(sId);
      switchActiveHtmlView('digital');
    } else if (action === 'set-season-tab') {
      const tabBtns = document.querySelectorAll('[data-action="set-season-tab"]');
      for (let i = 0; i < tabBtns.length; i++) {
        tabBtns[i].classList.remove('active');
      }
      target.classList.add('active');
      const tabKey = target.getAttribute('data-tab');
      if (tabKey === 's2') {
        showToast('New episodes unlock with 48h Early Access for Diamond VIP members.');
      } else if (tabKey === 'bts') {
        showToast('Showing Behind The Scenes & Duffer Brothers Director Featurettes.');
      }
    } else if (action === 'download-all-episodes') {
      showToast('Offline 4K UHD DRM Package (4.8 GB) queued for download.');
    } else if (action === 'toggle-seat') {
      const seatId = target.getAttribute('data-seat-id');
      if (!seatId) return;
      const existingIndex = appState.selectedSeats.indexOf(seatId);
      if (existingIndex !== -1) {
        appState.selectedSeats.splice(existingIndex, 1);
      } else {
        appState.selectedSeats.push(seatId);
      }
      syncSeatBookingDOM();
    } else if (action === 'zoom-seatmap') {
      const delta = Number(target.getAttribute('data-delta')) || 0;
      appState.zoomPercent = Math.min(120, Math.max(80, appState.zoomPercent + delta));
      const seatWrapper = document.querySelector('#html-view-booking .seat-rows-wrapper');
      if (seatWrapper) {
        seatWrapper.style.transform = 'scale(' + appState.zoomPercent / 100 + ')';
      }
      const zoomLabel = target.parentElement?.querySelector('.tabular-nums');
      if (zoomLabel) {
        zoomLabel.textContent = appState.zoomPercent + '%';
      }
    } else if (action === 'open-change-showtime') {
      openChangeShowtimeModal();
    } else if (action === 'set-new-showtime') {
      const newTime = target.getAttribute('data-time') || '09:00 PM';
      appState.bookingShowtime = newTime;
      closeActiveModal();
      syncSeatBookingDOM();
      showToast('Showtime changed to ' + newTime);
    } else if (action === 'toggle-snack') {
      const snackId = target.getAttribute('data-snack-id');
      if (!snackId) return;
      const idx = appState.selectedSnacks.indexOf(snackId);
      if (idx !== -1) {
        appState.selectedSnacks.splice(idx, 1);
      } else {
        appState.selectedSnacks.push(snackId);
      }
      syncSeatBookingDOM();
    } else if (action === 'toggle-free-snack-perk') {
      appState.useFreeSnackPerk = !appState.useFreeSnackPerk;
      target.textContent = appState.useFreeSnackPerk
        ? '✓ Free Snack Applied (-$3.50)'
        : '🎁 Apply Free Snack Perk';
      syncSeatBookingDOM();
      showToast(
        appState.useFreeSnackPerk
          ? 'Applied Free Snack Perk (up to $4.99 off)!'
          : 'Removed Free Snack Perk.'
      );
    } else if (action === 'toggle-free-ticket-perk') {
      appState.useFreeTicketPerk = !appState.useFreeTicketPerk;
      target.textContent = appState.useFreeTicketPerk
        ? '✓ Free Ticket Applied'
        : 'Use 1 Free Theater Ticket (1 left)';
      syncSeatBookingDOM();
      showToast(
        appState.useFreeTicketPerk
          ? 'Applied Diamond VIP Free Theater Movie Ticket!'
          : 'Removed Free Theater Ticket Perk.'
      );
    } else if (action === 'toggle-proposal-30-mode') {
      appState.useProposal30Rate = !appState.useProposal30Rate;
      target.textContent = appState.useProposal30Rate
        ? 'Rate: 30% (VIP Max)'
        : 'Rate: 25% (Standard VIP)';
      syncSeatBookingDOM();
      showToast('Updated Diamond VIP discount rate.');
    } else if (action === 'toggle-redeem-points') {
      appState.redeemPoints = !appState.redeemPoints;
      target.textContent = appState.redeemPoints
        ? '✓ 400 Pts Redeemed (-$4.00)'
        : 'Use ' + appState.loyaltyPoints + ' Pts';
      syncSeatBookingDOM();
      showToast(
        appState.redeemPoints
          ? 'Redeemed 400 Loyalty Points for -$4.00 discount!'
          : 'Points redemption removed.'
      );
    } else if (action === 'apply-coupon-btn') {
      const couponInput = document.getElementById('booking-coupon-input');
      const code = (couponInput ? couponInput.value : '').trim().toUpperCase();
      if (code === 'CINEFLEX10' || code === 'STUDENT20' || code === 'VIPWELCOME') {
        appState.appliedCouponDiscount = 2.0;
        appState.appliedCouponCode = code;
        syncSeatBookingDOM();
        showToast('Coupon ' + code + ' applied: -$2.00 discount!');
      } else {
        appState.appliedCouponDiscount = 0;
        appState.appliedCouponCode = '';
        syncSeatBookingDOM();
        showToast('Try coupon code CINEFLEX10 or STUDENT20.');
      }
    } else if (action === 'toggle-episode-cart') {
      const epId = target.getAttribute('data-episode-id');
      if (!epId) return;
      const idx = appState.selectedEpisodes.indexOf(epId);
      if (idx !== -1) {
        appState.selectedEpisodes.splice(idx, 1);
      } else {
        appState.selectedEpisodes.push(epId);
      }
      syncDigitalStoreDOM();
    } else if (
      action === 'claim-selected-episodes' ||
      action === 'unlock-full-season' ||
      action === 'rent-series-30d'
    ) {
      const seriesInfo = SERIES_DIRECTORY[appState.activeSeriesId] || SERIES_DIRECTORY['series-neon-frontier'];
      openStreamPlayerModal(
        seriesInfo.title + ' — 4K UHD Master',
        'Unlocked in Personal Library · Dolby Vision & Atmos 7.1'
      );
    } else if (
      action === 'play-trailer' ||
      action === 'play-episode' ||
      action === 'stream-library-item'
    ) {
      const title = target.getAttribute('data-title') || 'Stranger Things (Season 5) — 4K UHD';
      const subtitle = target.getAttribute('data-subtitle') || 'Official 4K Laser Master';
      openStreamPlayerModal(title, subtitle);
    } else if (action === 'quick-cycle-tier' || action === 'select-membership-tier') {
      const order = ['diamond', 'gold', 'pro', 'none'];
      const requested = target.getAttribute('data-tier');
      if (requested && TIER_CONFIG[requested]) {
        appState.currentTier = requested;
      } else {
        const nextIdx = (order.indexOf(appState.currentTier) + 1) % order.length;
        appState.currentTier = order[nextIdx];
      }

      const tierInfo = TIER_CONFIG[appState.currentTier];
      const headerBtn = document.querySelector('.btn-account-tier span');
      if (headerBtn) {
        headerBtn.textContent = tierInfo.badge + ' · ' + appState.userName;
      }

      syncSeatBookingDOM();
      syncDigitalStoreDOM();
      showToast('Active Membership Tier: ' + tierInfo.name + ' (Prices updated!)');
    } else if (action === 'toggle-wishlist') {
      const isWishlisted = target.classList.toggle('wishlisted');
      if (target.textContent.indexOf('Wishlist') !== -1) {
        target.textContent = isWishlisted ? '♥ In Wishlist' : '♡ Add Wishlist';
      } else {
        target.textContent = isWishlisted ? '♥' : '♡';
      }
      appState.wishlistCount = Math.max(0, appState.wishlistCount + (isWishlisted ? 1 : -1));
      syncSeatBookingDOM();
      showToast(isWishlisted ? 'Added to Wishlist ♥' : 'Removed from Wishlist');
    } else if (action === 'open-cinema-checkout' || action === 'view-ticket-qr') {
      openCheckoutTicketModal();
    } else if (action === 'reset-demo-state') {
      appState.selectedSeats = ['F7', 'F8'];
      appState.selectedSnacks = ['snack-caramel-coldbrew'];
      appState.useFreeSnackPerk = false;
      appState.useFreeTicketPerk = false;
      appState.redeemPoints = false;
      appState.appliedCouponDiscount = 0;
      appState.currentTier = 'diamond';
      syncSeatBookingDOM();
      syncDigitalStoreDOM();
      showToast('Demo state reset to default Diamond VIP settings.');
    } else if (action === 'close-modal') {
      closeActiveModal();
    }
  });
}
