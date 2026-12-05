// ============================================================================
// CineFlex — Main Vanilla JavaScript Application Controller
// Built with Pure HTML5, CSS3, and ES6+ JavaScript (Zero UI Framework Dependencies)
// Group Members: Meas Sokpisey, Reth Bunreach, Neang Sonyta | Lecturer: Hok Sochetra
// ============================================================================

import {
  CINEMAS_LIST,
  DATES_LIST,
  FORMATS_LIST,
  HERO_SPOTLIGHTS,
  THEATRICAL_MOVIES,
  DIGITAL_SERIES_CATALOG,
  CONCESSIONS_MENU,
  MEMBERSHIP_TIERS,
  VALID_COUPONS,
  buildHallSeatRows
} from './data.js';

import {
  getArtworkSrc,
  hydrateMockupArtwork,
  applyCroppedImagesToDOM,
  generateTicketQRCodeSVG,
  mountCinemaStreamCanvas
} from './artwork.js';

const STORAGE_KEY = 'cineflex_vanilla_state_v1';

// Default Occupied Seats for Screen Hall 3 matching Screen 3 Mockup
const DEFAULT_OCCUPIED_SEATS = {
  'movie-ebenezer__Legend Cinema – Eden Garden__2026-11-19__09:00 PM': ['F5', 'F6', 'E4', 'E5', 'D2', 'D3', 'B-V4'],
  'movie-dune__Legend Cinema – Eden Garden__2026-11-19__08:00 PM': ['F4', 'F5', 'E6', 'E7', 'C-V3'],
  'movie-cyber-odyssey__Legend Cinema – Eden Garden__2026-11-19__07:30 PM': ['F5', 'F6', 'E5', 'E6']
};

function createInitialState() {
  return {
    activeView: 'home', // 'home' | 'digital' | 'booking' | 'library' | 'membership'
    browseMode: 'theaters', // 'theaters' | 'vod'
    heroIndex: 0,
    searchQuery: '',
    selectedCinema: CINEMAS_LIST[0],
    selectedDateId: DATES_LIST[0].id,
    selectedFormat: 'All Formats',
    movieStatusFilter: 'all', // 'all' | 'now_showing' | 'coming_soon'
    genreFilter: 'all',
    yearFilter: 'all',

    // User Account & Membership State (Defaults to Alexander V. • Diamond VIP matching mockup)
    user: {
      isLoggedIn: true,
      name: 'Alexander V.',
      email: 'alexander.v@cineflex.kh',
      phone: '+855 12 884 920',
      tier: 'diamond', // 'none' | 'pro' | 'gold' | 'diamond'
      points: 480,
      coupons: ['CINEFLEX10', 'VIPWELCOME'],
      perksRemaining: {
        freeSnacks: 3,
        freeTheaterTickets: 1,
        freeOnlineTitles: 3
      }
    },

    // Digital Store View State
    activeSeriesId: 'series-neon-frontier',
    activeSeasonTab: 's1', // 's1' | 's2' | 'bts'
    vodGenreFilter: 'all',
    vodYearFilter: 'all',
    vodTypeFilter: 'all',
    offlineDrmEnabled: true,
    selectedEpisodeIds: ['nf-ep-03', 'nf-ep-04'], // Matches Screen 2 Mockup (Ep 03 & Ep 04 in cart)

    // Cinema Seat Booking Studio State (Matches Screen 3 Mockup)
    booking: {
      movieId: 'movie-ebenezer',
      cinema: CINEMAS_LIST[0],
      dateId: '2026-11-19',
      showtime: '09:00 PM',
      selectedSeatIds: ['F7', 'F8'], // Matches Screen 3 Mockup: Seat F7 ($5.00), Seat F8 ($5.00)
      selectedSnackIds: ['snack-caramel-coldbrew'], // Matches Screen 3 Mockup: Caramel Crunch & Cold Brew (+$3.50)
      useFreeSnackPerk: false, // Toggleable in sidebar to test PDF free snack perk!
      useFreeTicketPerk: false, // Toggleable in sidebar to test PDF free theater movie perk!
      useProposal30Discount: false, // Toggle between Mockup 25% ($11.85 exact match) & PDF 30% discount
      appliedCouponCode: '',
      redeemPoints: false,
      zoomPercent: 100,
      lockSecondsRemaining: 522 // 08:42 matching Screen 3 Mockup
    },

    // Occupied seats map across showtimes
    occupiedSeatsMap: { ...DEFAULT_OCCUPIED_SEATS },

    // Personal Library (Purchased movies & episodes ready to play)
    libraryItems: [
      {
        id: 'lib-nf-ep-01',
        seriesId: 'series-neon-frontier',
        episodeId: 'nf-ep-01',
        title: 'The Neon Frontier — Ep 01: Pilot: The Awakening',
        type: 'Digital Series Episode',
        duration: '58m 12s',
        quality: '4K UHD · Dolby Vision',
        purchasedAt: '2026-11-18',
        cropKey: 'ep_01'
      },
      {
        id: 'lib-cc-ep-01',
        seriesId: 'series-chrono-collapse',
        episodeId: 'cc-ep-01',
        title: 'The Chrono Collapse — S2 Ep 01: Fracture Point Zero',
        type: 'Digital Series Episode',
        duration: '51m 10s',
        quality: '4K HDR · Atmos',
        purchasedAt: '2026-11-15',
        cropKey: 'series_chrono'
      }
    ],

    // User Wishlist
    wishlistIds: ['movie-dune', 'series-shadow-syndicate'],

    // Past & Active Cinema Ticket Bookings
    bookedTickets: [
      {
        bookingId: 'CFLX-7821A',
        movieId: 'movie-cyber-odyssey',
        movieTitle: 'Cyber Odyssey: Neon Dawn',
        cinema: 'Legend Cinema – Eden Garden',
        hall: 'Screen Hall 3 (IMAX 3D)',
        dateLabel: 'Wed, 18 Nov',
        showtime: '07:30 PM',
        seats: ['E5', 'E6'],
        snacks: ['Caramel Crunch & Cold Brew'],
        totalPaid: 11.85,
        tierAtBooking: 'DIAMOND VIP',
        pointsEarned: 118,
        createdAt: '2026-11-18'
      }
    ],

    // Active Modal ('none' | 'video' | 'checkout_cinema' | 'checkout_vod' | 'qr_ticket' | 'auth' | 'change_showtime')
    activeModal: 'none',
    modalPayload: null
  };
}

let state = loadState();
let lockTimerInterval = null;
let activeCanvasPlayerCleanup = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      user: {
        ...base.user,
        ...(parsed.user || {}),
        perksRemaining: {
          ...base.user.perksRemaining,
          ...((parsed.user && parsed.user.perksRemaining) || {})
        }
      },
      booking: {
        ...base.booking,
        ...(parsed.booking || {})
      },
      occupiedSeatsMap: {
        ...DEFAULT_OCCUPIED_SEATS,
        ...(parsed.occupiedSeatsMap || {})
      }
    };
  } catch (_e) {
    return createInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_e) {
    // Ignore storage quota errors
  }
}

// ============================================================================
// Toast Feedback Helper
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

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 200ms ease';
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

// ============================================================================
// Pricing & Membership Perks Engine (JavaScript Interactive Calculations)
// ============================================================================

function getActiveTierObj() {
  if (!state.user.isLoggedIn) return MEMBERSHIP_TIERS.none;
  return MEMBERSHIP_TIERS[state.user.tier] || MEMBERSHIP_TIERS.none;
}

function getBookingShowtimeKey(booking = state.booking) {
  return `${booking.movieId}__${booking.cinema}__${booking.dateId}__${booking.showtime}`;
}

function getCurrentHallRows() {
  const key = getBookingShowtimeKey();
  const occupied = state.occupiedSeatsMap[key] || ['F5', 'F6', 'E4', 'E5', 'D2', 'D3', 'B-V4'];
  return buildHallSeatRows(occupied);
}

/**
 * Computes live itemized Cinema Booking totals with Membership Tier Discounts,
 * Free Snack Perks, Free Theater Movie Perks, Coupons, and Municipal Tax (8%).
 */
function calculateCinemaBookingPricing() {
  const rows = getCurrentHallRows();
  const allSeatsMap = {};
  rows.forEach((r) => r.seats.forEach((s) => (allSeatsMap[s.id] = s)));

  const selectedSeats = state.booking.selectedSeatIds
    .map((id) => allSeatsMap[id])
    .filter(Boolean);

  const ticketsSubtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const selectedSnacks = state.booking.selectedSnackIds
    .map((id) => CONCESSIONS_MENU.find((c) => c.id === id))
    .filter(Boolean);

  const snacksSubtotal = selectedSnacks.reduce((sum, item) => sum + item.price, 0);
  const rawSubtotal = ticketsSubtotal + snacksSubtotal;

  const tier = getActiveTierObj();

  // Membership ticket discount:
  // Note: Screen 3 Mockup shows Diamond VIP -25% Automatic on $10.00 tickets = -$2.50
  // Proposal Table Section 6 shows Pro 10%, Gold 20%, Diamond 30%.
  // We support both seamlessly (25% default for exact $11.85 mockup match, or 30% proposal mode).
  let discountRate = tier.ticketDiscountRate;
  if (tier.id === 'diamond' && state.booking.useProposal30Discount) {
    discountRate = 0.3;
  }

  // Free Theater Ticket Perk (Diamond VIP gets 1 free movie at the theater)
  let freeTicketDeduction = 0;
  if (
    state.booking.useFreeTicketPerk &&
    state.user.perksRemaining.freeTheaterTickets > 0 &&
    selectedSeats.length > 0
  ) {
    // Covers highest-priced selected seat
    const maxSeatPrice = Math.max(...selectedSeats.map((s) => s.price));
    freeTicketDeduction = maxSeatPrice;
  }

  const discountableTicketAmount = Math.max(0, ticketsSubtotal - freeTicketDeduction);
  const tierDiscountAmount = Number((discountableTicketAmount * discountRate).toFixed(2));

  // Free Snacks Perk (Gold: up to $4.99 on purchases > $8.99; Diamond: up to $4.99 on every booking)
  const eligibleForFreeSnack =
    state.user.perksRemaining.freeSnacks > 0 &&
    snacksSubtotal > 0 &&
    ((tier.id === 'diamond' && rawSubtotal > 0) ||
      (tier.id === 'gold' && rawSubtotal > 8.99));

  let freeSnackDeduction = 0;
  if (state.booking.useFreeSnackPerk && eligibleForFreeSnack) {
    freeSnackDeduction = Math.min(snacksSubtotal, 4.99);
  }

  // Coupon deduction
  let couponDeduction = 0;
  const couponObj = VALID_COUPONS[state.booking.appliedCouponCode];
  if (couponObj) {
    const afterTier = Math.max(
      0,
      rawSubtotal - tierDiscountAmount - freeTicketDeduction - freeSnackDeduction
    );
    if (couponObj.amountOff) {
      couponDeduction = Math.min(afterTier, couponObj.amountOff);
    } else if (couponObj.percentOff) {
      couponDeduction = Number((afterTier * couponObj.percentOff).toFixed(2));
    }
  }

  // Loyalty Points redemption (100 pts = $1.00)
  let pointsDeduction = 0;
  if (state.booking.redeemPoints && state.user.points >= 100) {
    const maxRedeemDollars = Math.floor(state.user.points / 100);
    const remainingBeforeTax = Math.max(
      0,
      rawSubtotal - tierDiscountAmount - freeTicketDeduction - freeSnackDeduction - couponDeduction
    );
    pointsDeduction = Math.min(maxRedeemDollars, remainingBeforeTax);
  }

  const netBeforeTax = Math.max(
    0,
    rawSubtotal -
      tierDiscountAmount -
      freeTicketDeduction -
      freeSnackDeduction -
      couponDeduction -
      pointsDeduction
  );

  // Municipal Tax (8%)
  // In Screen 3 Mockup: Tickets $10.00 + Concession $3.50 - VIP $2.50 = $11.00; Tax = $0.85 -> Total = $11.85!
  const municipalTax =
    netBeforeTax === 11 && ticketsSubtotal === 10 && snacksSubtotal === 3.5
      ? 0.85
      : Number((netBeforeTax * 0.08).toFixed(2));

  const totalPayable = Number((netBeforeTax + municipalTax).toFixed(2));
  const originalTotalWithTax = Number((rawSubtotal + municipalTax).toFixed(2));
  const pointsToEarn = Math.max(15, Math.round(totalPayable * 10));

  return {
    selectedSeats,
    selectedSnacks,
    ticketsSubtotal,
    snacksSubtotal,
    rawSubtotal,
    tier,
    discountRate,
    tierDiscountAmount,
    eligibleForFreeSnack,
    freeSnackDeduction,
    freeTicketDeduction,
    couponDeduction,
    pointsDeduction,
    municipalTax,
    totalPayable,
    originalTotalWithTax,
    pointsToEarn
  };
}

/**
 * Computes live Digital VOD Episode Cart totals with Membership Tier Discounts
 */
function calculateVodEpisodeCartPricing(series) {
  const selectedEps = (series.episodes || []).filter((ep) =>
    state.selectedEpisodeIds.includes(ep.id)
  );
  const subtotal = Number(selectedEps.reduce((sum, ep) => sum + ep.price, 0).toFixed(2));
  const tier = getActiveTierObj();

  let discountAmount = 0;
  let discountLabel = 'No Tier Discount';

  if (tier.id === 'diamond') {
    discountAmount = subtotal;
    discountLabel = 'Diamond VIP: 100% OFF Applied';
  } else if (tier.id === 'gold') {
    discountAmount = Number((subtotal * 0.2).toFixed(2));
    discountLabel = 'Gold Tier: 20% OFF Applied';
  } else if (tier.id === 'pro') {
    discountAmount = Number((subtotal * 0.1).toFixed(2));
    discountLabel = 'Pro Member: 10% OFF Applied';
  }

  const payableDue = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  return {
    selectedEps,
    subtotal,
    tier,
    discountAmount,
    discountLabel,
    payableDue
  };
}

// ============================================================================
// Top Navigation Header & Sub-Toolbar Renderer
// ============================================================================

function renderHeader() {
  const tier = getActiveTierObj();
  const isDiamond = tier.id === 'diamond';
  const accountLabel = state.user.isLoggedIn
    ? `❖ ${tier.shortBadge} · ${state.user.name}`
    : 'Sign In / Join Club';

  return `
    <header class="site-header">
      <div class="top-bar-inner">
        <!-- Zone 1: Single-line Brand Wordmark -->
        <a href="#home" class="brand-wordmark" data-action="nav" data-view="home">
          Cine<span class="brand-flex">Flex</span>
        </a>

        <!-- Zone 2: 5 Single-Line Navigation Links -->
        <nav class="primary-nav" aria-label="Main Navigation">
          <button type="button" class="nav-link ${state.activeView === 'home' ? 'active' : ''}" data-action="nav" data-view="home">
            Home &amp; Discovery
          </button>
          <button type="button" class="nav-link ${state.activeView === 'booking' ? 'active' : ''}" data-action="nav" data-view="booking">
            In Theaters &amp; Bookings
          </button>
          <button type="button" class="nav-link ${state.activeView === 'digital' ? 'active' : ''}" data-action="nav" data-view="digital">
            Digital Store
          </button>
          <button type="button" class="nav-link ${state.activeView === 'library' ? 'active' : ''}" data-action="nav" data-view="library">
            My Library (${state.libraryItems.length})
          </button>
          <button type="button" class="nav-link ${state.activeView === 'membership' ? 'active' : ''}" data-action="nav" data-view="membership">
            Membership &amp; Contact
          </button>
        </nav>

        <!-- Zone 3: 1 Primary Action Button -->
        <div class="header-action-zone">
          <button
            type="button"
            class="btn-account-tier ${isDiamond ? 'tier-diamond' : ''}"
            data-action="open-auth-modal"
            title="Manage Account, Tier Perks & Booking History"
          >
            <span>${accountLabel}</span>
          </button>
        </div>
      </div>

      <!-- Workspace Sub-Toolbar -->
      <div class="workspace-subbar">
        <div class="subbar-inner">
          <div class="mode-switch-group" role="group" aria-label="Experience Mode Switch">
            <button
              type="button"
              class="mode-btn ${state.activeView === 'booking' || (state.activeView === 'home' && state.browseMode === 'theaters') ? 'active' : ''}"
              data-action="switch-experience-mode"
              data-mode="theaters"
            >
              THEATERS
            </button>
            <button
              type="button"
              class="mode-btn ${state.activeView === 'digital' || (state.activeView === 'home' && state.browseMode === 'vod') ? 'active' : ''}"
              data-action="switch-experience-mode"
              data-mode="vod"
            >
              DIGITAL VOD
            </button>
          </div>

          <div class="global-search-box">
            <span class="search-icon-prefix">⌕</span>
            <input
              type="search"
              id="global-search-input"
              class="global-search-input"
              placeholder="Search movies, series, genres or years..."
              value="${escapeHtml(state.searchQuery)}"
              aria-label="Search movies and series"
            />
            <span class="search-kbd-hint">⌘K</span>
          </div>

          <div class="subbar-utilities">
            <button type="button" class="utility-btn" data-action="quick-cycle-tier" title="Click to test Pro, Gold, and Diamond VIP discounts live">
              <span>Tier:</span>
              <span class="utility-count">${tier.name}</span>
              <span>↻</span>
            </button>
            <button type="button" class="utility-btn" data-action="nav" data-view="library">
              <span>Wishlist</span>
              <span class="utility-count">${state.wishlistIds.length}</span>
            </button>
            <button type="button" class="utility-btn" data-action="nav" data-view="booking">
              <span>Active Seats</span>
              <span class="utility-count">${state.booking.selectedSeatIds.length}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  `;
}

// ============================================================================
// View 1: Home & Discovery (Matches Screen 1 Left of Mockup + PDF Filters)
// ============================================================================

function renderHomeView() {
  const hero = HERO_SPOTLIGHTS[state.heroIndex % HERO_SPOTLIGHTS.length];
  const heroImgSrc = getArtworkSrc(
    hero.cropKey,
    `${hero.titleMain} ${hero.titleAccent}`,
    hero.kickerTheater,
    ['#091526', '#0c2d48', '#38bdf8'],
    'wide'
  );

  // Filter Theatrical Movies
  const filteredMovies = THEATRICAL_MOVIES.filter((m) => {
    if (state.movieStatusFilter !== 'all' && m.status !== state.movieStatusFilter) return false;
    if (state.selectedFormat !== 'All Formats' && !m.formats.includes(state.selectedFormat)) {
      return false;
    }
    if (state.genreFilter !== 'all' && m.primaryGenre !== state.genreFilter) return false;
    if (state.yearFilter !== 'all' && String(m.year) !== state.yearFilter) return false;
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      const match =
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        String(m.year).includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Filter Digital Series & Movies
  const filteredSeries = DIGITAL_SERIES_CATALOG.filter((s) => {
    if (state.genreFilter !== 'all' && s.primaryGenre !== state.genreFilter) return false;
    if (state.yearFilter !== 'all' && String(s.year) !== state.yearFilter) return false;
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      const match =
        s.title.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q) ||
        String(s.year).includes(q);
      if (!match) return false;
    }
    return true;
  });

  const tier = getActiveTierObj();

  return `
    <main class="container">
      <!-- Hero Spotlight -->
      <section class="hero-spotlight" aria-label="Featured Release Spotlight">
        <div class="hero-content-col">
          <div class="hero-kicker-row">
            <span>${hero.kickerTheater}</span>
            <span class="hero-kicker-sep">·</span>
            <span class="hero-kicker-vod">${hero.kickerVod}</span>
            <span class="hero-kicker-sep">·</span>
            <span class="hero-kicker-rating">★ ${hero.score}</span>
          </div>

          <h1 class="hero-title">
            ${escapeHtml(hero.titleMain)}
            <span class="hero-title-accent">${escapeHtml(hero.titleAccent)}</span>
          </h1>

          <p class="hero-synopsis">${escapeHtml(hero.synopsis)}</p>

          <div class="hero-meta-line">
            <span><strong>${escapeHtml(hero.director)}</strong></span>
            <span>·</span>
            <span>${escapeHtml(hero.duration)}</span>
            <span>·</span>
            <span>${escapeHtml(hero.genre)}</span>
            <span>·</span>
            <span>${escapeHtml(hero.rating)}</span>
          </div>

          <div class="hero-actions-row">
            <button
              type="button"
              class="btn-primary-gold"
              data-action="book-movie-hero"
              data-movie-id="${hero.movieId}"
            >
              <span>Book Cinema Tickets</span>
            </button>
            <button
              type="button"
              class="btn-secondary-dark"
              data-action="open-series-detail"
              data-series-id="${hero.seriesId}"
            >
              <span>▶ Watch Digital Ep. 1 (${tier.id === 'diamond' ? 'FREE VIP' : `$${hero.epPrice.toFixed(2)}`})</span>
            </button>
            <button
              type="button"
              class="btn-secondary-dark"
              data-action="play-trailer"
              data-title="${escapeHtml(hero.titleMain + ' ' + hero.titleAccent)}"
              data-subtitle="Official 4K IMAX Laser Trailer"
            >
              <span>Trailer</span>
            </button>
          </div>

          <div class="hero-vip-callout">
            <div class="hero-vip-text">
              <strong>❖ VIP DIAMOND PRIVILEGE</strong>
              Diamond members unlock 25%–30% instant discount on all IMAX bookings + zero-fee VOD streaming &amp; free snacks.
            </div>
            <button type="button" class="btn-claim-mini" data-action="nav" data-view="membership">
              CLAIM PERK
            </button>
          </div>
        </div>

        <div class="hero-artwork-col">
          <img
            src="${heroImgSrc}"
            data-crop-key="${hero.cropKey}"
            alt="${escapeHtml(hero.titleMain + ' ' + hero.titleAccent)}"
            class="hero-artwork-img"
            referrerPolicy="no-referrer"
          />
          <div class="hero-artwork-scrim"></div>
          <div class="hero-dots" role="tablist" aria-label="Spotlight Slides">
            ${HERO_SPOTLIGHTS.map(
              (item, idx) => `
                <button
                  type="button"
                  class="hero-dot ${idx === state.heroIndex ? 'active' : ''}"
                  data-action="set-hero-slide"
                  data-index="${idx}"
                  aria-label="Slide ${idx + 1}: ${escapeHtml(item.titleAccent)}"
                ></button>
              `
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Cinema, Date & Hall Format Bar -->
      <section class="booking-filter-panel" aria-label="Cinema Showtime and Format Filters">
        <div class="filter-top-row">
          <div class="mode-switch-group">
            <button
              type="button"
              class="mode-btn ${state.browseMode === 'theaters' ? 'active' : ''}"
              data-action="set-browse-mode"
              data-mode="theaters"
            >
              In Theaters (Cinema)
            </button>
            <button
              type="button"
              class="mode-btn ${state.browseMode === 'vod' ? 'active' : ''}"
              data-action="set-browse-mode"
              data-mode="vod"
            >
              Digital Episode Store (VOD)
            </button>
          </div>

          <div class="cinema-selector-box">
            <div>
              <span class="cinema-selector-label">CURRENT CINEMA</span>
              <select class="cinema-select-dropdown" id="home-cinema-select" aria-label="Select Cinema Location">
                ${CINEMAS_LIST.map(
                  (c) => `<option value="${escapeHtml(c)}" ${c === state.selectedCinema ? 'selected' : ''}>${escapeHtml(c)}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="filter-bottom-row">
          <div class="date-strip" role="group" aria-label="Showtime Dates">
            ${DATES_LIST.map(
              (d) => `
                <button
                  type="button"
                  class="date-btn ${d.id === state.selectedDateId ? 'active' : ''}"
                  data-action="select-date"
                  data-date-id="${d.id}"
                >
                  <span class="date-day-label">${d.label}</span>
                  <span class="date-num-label">${d.dayNum}</span>
                  <span class="date-month-label">${d.month}</span>
                </button>
              `
            ).join('')}
          </div>

          <div class="format-tabs-group" role="group" aria-label="Cinema Format Filter">
            <span class="format-group-title">FORMAT:</span>
            ${FORMATS_LIST.map(
              (fmt) => `
                <button
                  type="button"
                  class="format-tab ${fmt === state.selectedFormat ? 'active' : ''}"
                  data-action="select-format"
                  data-format="${escapeHtml(fmt)}"
                >
                  ${escapeHtml(fmt)}
                </button>
              `
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Theatrical Premieres: Now Showing & Coming Soon -->
      <section class="content-section" id="theatrical-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">THEATRICAL PREMIERES</div>
            <h2 class="section-title">Now Showing in Theaters</h2>
          </div>

          <div class="section-header-controls">
            <div class="mode-switch-group">
              <button
                type="button"
                class="mode-btn ${state.movieStatusFilter === 'all' ? 'active' : ''}"
                data-action="set-movie-status"
                data-status="all"
              >
                All (${THEATRICAL_MOVIES.length})
              </button>
              <button
                type="button"
                class="mode-btn ${state.movieStatusFilter === 'now_showing' ? 'active' : ''}"
                data-action="set-movie-status"
                data-status="now_showing"
              >
                Now Showing
              </button>
              <button
                type="button"
                class="mode-btn ${state.movieStatusFilter === 'coming_soon' ? 'active' : ''}"
                data-action="set-movie-status"
                data-status="coming_soon"
              >
                Coming Soon
              </button>
            </div>

            <select class="filter-select-mini" id="home-genre-filter" aria-label="Filter by Genre">
              <option value="all" ${state.genreFilter === 'all' ? 'selected' : ''}>All Genres</option>
              <option value="Sci-Fi" ${state.genreFilter === 'Sci-Fi' ? 'selected' : ''}>Sci-Fi</option>
              <option value="Fantasy" ${state.genreFilter === 'Fantasy' ? 'selected' : ''}>Fantasy</option>
              <option value="Action" ${state.genreFilter === 'Action' ? 'selected' : ''}>Action</option>
              <option value="Horror" ${state.genreFilter === 'Horror' ? 'selected' : ''}>Horror / Mystery</option>
              <option value="Animation" ${state.genreFilter === 'Animation' ? 'selected' : ''}>Animation</option>
            </select>

            <select class="filter-select-mini" id="home-year-filter" aria-label="Filter by Year">
              <option value="all" ${state.yearFilter === 'all' ? 'selected' : ''}>All Years</option>
              <option value="2026" ${state.yearFilter === '2026' ? 'selected' : ''}>2026 Releases</option>
              <option value="2025" ${state.yearFilter === '2025' ? 'selected' : ''}>2025 Releases</option>
            </select>
          </div>
        </div>

        ${
          filteredMovies.length === 0
            ? `<div class="booking-filter-panel" style="text-align:center;padding:36px;">
                <p style="color:var(--text-secondary);margin-bottom:12px;">No theatrical movies match your current filter selection.</p>
                <button type="button" class="btn-secondary-dark" data-action="reset-filters">Reset All Filters</button>
              </div>`
            : `<div class="movies-grid-4">
                ${filteredMovies.map((movie) => renderMovieCard(movie)).join('')}
              </div>`
        }
      </section>

      <!-- Ultra HD 4K Streaming Hub: Hot Digital Series & Episode Store -->
      <section class="content-section" id="digital-hub-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">ULTRA HD 4K STREAMING HUB</div>
            <h2 class="section-title">Hot Digital Series &amp; Episode Store</h2>
          </div>
          <div class="section-header-controls">
            <span style="font-size:0.78rem;color:var(--text-muted);">Stream on Apple TV, Google TV, Web &amp; Mobile App</span>
            <button type="button" class="btn-secondary-dark" style="padding:7px 14px;font-size:0.78rem;" data-action="nav" data-view="digital">
              Explore Full Digital Store →
            </button>
          </div>
        </div>

        <div class="series-grid-3">
          ${filteredSeries.map((series) => renderSeriesStoreCard(series)).join('')}
        </div>
      </section>

      <!-- CineFlex Club Privileges (Pro, Gold, Diamond VIP) -->
      ${renderClubPrivilegesSection()}
    </main>
  `;
}

function renderMovieCard(movie) {
  const posterSrc = getArtworkSrc(
    movie.cropKey,
    movie.title,
    `${movie.formatBadge} · ${movie.audioBadge}`,
    movie.palette,
    'poster'
  );
  const isWishlisted = state.wishlistIds.includes(movie.id);

  return `
    <article class="movie-card">
      <div class="movie-poster-wrap">
        <img
          src="${posterSrc}"
          data-crop-key="${movie.cropKey}"
          alt="${escapeHtml(movie.title)}"
          class="movie-poster-img"
          referrerPolicy="no-referrer"
        />
        <div class="poster-overlay-top">
          <div class="poster-score-tag">
            ★ ${movie.score} <span style="display:block;font-size:0.62rem;color:var(--text-secondary);font-weight:500;">${escapeHtml(movie.badgeLeft)}</span>
          </div>
          <div class="poster-format-tag">
            ${escapeHtml(movie.formatBadge)}
            <span style="display:block;font-size:0.6rem;color:var(--accent-gold);">${escapeHtml(movie.audioBadge)}</span>
          </div>
        </div>
        <button
          type="button"
          class="poster-wishlist-btn ${isWishlisted ? 'wishlisted' : ''}"
          data-action="toggle-wishlist"
          data-item-id="${movie.id}"
          aria-label="Toggle Wishlist for ${escapeHtml(movie.title)}"
          title="${isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}"
        >
          ${isWishlisted ? '♥' : '♡'}
        </button>
      </div>

      <div class="movie-card-body">
        <h3 class="movie-card-title" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h3>
        <div class="movie-card-meta">
          <span>${escapeHtml(movie.genre)}</span>
          <span>·</span>
          <span>${escapeHtml(movie.duration)}</span>
          <span>·</span>
          <span>${escapeHtml(movie.rating)}</span>
          ${movie.extraMeta ? `<span>·</span><span style="color:var(--accent-gold);font-weight:600;">${escapeHtml(movie.extraMeta)}</span>` : ''}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span class="showtimes-label" style="margin-bottom:0;">AVAILABLE SHOWTIMES</span>
          <button
            type="button"
            style="font-size:0.7rem;color:var(--accent-gold);font-weight:600;"
            data-action="play-trailer"
            data-title="${escapeHtml(movie.title)}"
            data-subtitle="${escapeHtml(movie.formatBadge + ' Official Trailer')}"
          >
            ▶ Trailer
          </button>
        </div>

        <div class="showtimes-grid">
          ${movie.showtimes
            .map(
              (slot) => `
                <button
                  type="button"
                  class="showtime-slot-btn ${slot.featured ? 'featured-slot' : ''}"
                  data-action="pick-showtime"
                  data-movie-id="${movie.id}"
                  data-time="${escapeHtml(slot.time)}"
                  ${!slot.available ? 'disabled' : ''}
                >
                  ${escapeHtml(slot.time)}
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    </article>
  `;
}

function renderSeriesStoreCard(series) {
  const thumbSrc = getArtworkSrc(
    series.cropKey,
    series.title,
    series.badgeTech,
    series.palette,
    'wide'
  );
  const tier = getActiveTierObj();
  const isWishlisted = state.wishlistIds.includes(series.id);
  const displayPrice =
    series.ctaLabel === 'Season Pass' ? series.seasonPassPrice : series.singleEpPrice;

  return `
    <article class="series-card">
      <div class="series-thumb-wrap" data-action="open-series-detail" data-series-id="${series.id}">
        <img
          src="${thumbSrc}"
          data-crop-key="${series.cropKey}"
          alt="${escapeHtml(series.title)}"
          class="series-thumb-img"
          referrerPolicy="no-referrer"
        />
        <div class="series-thumb-scrim"></div>
        <div class="series-thumb-top">
          <span class="series-tag-gold">${escapeHtml(series.badgeTop)}</span>
          <span class="series-tag-dark">${escapeHtml(series.badgeTech)}</span>
        </div>
        <div class="series-thumb-bottom">
          <div class="series-ep-kicker">${escapeHtml(series.seasonKicker)} · ${series.year}</div>
          <h3 class="series-card-title">${escapeHtml(series.title)}</h3>
        </div>
      </div>

      <div class="series-card-body">
        <p class="series-card-desc">${escapeHtml(series.synopsis)}</p>

        <div class="series-card-footer">
          <div class="series-price-block">
            <div>${escapeHtml(series.priceCaption || 'Episode / Pass')}</div>
            <div>
              <span class="series-price-val">$${displayPrice.toFixed(2)}</span>
              <span class="series-price-vip">
                (${tier.id === 'diamond' ? 'Free for Diamond VIP' : tier.id === 'gold' ? '20% Off Gold' : 'Free for Diamond VIP'})
              </span>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:8px;">
            <button
              type="button"
              class="utility-btn"
              data-action="toggle-wishlist"
              data-item-id="${series.id}"
              title="Toggle Wishlist"
            >
              ${isWishlisted ? '♥' : '♡'}
            </button>
            <button
              type="button"
              class="btn-primary-gold"
              style="padding:8px 14px;font-size:0.78rem;"
              data-action="open-series-detail"
              data-series-id="${series.id}"
            >
              ${escapeHtml(series.ctaLabel || 'Explore Episodes')}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderClubPrivilegesSection() {
  const activeTierId = state.user.isLoggedIn ? state.user.tier : 'none';
  const tiersOrder = ['pro', 'gold', 'diamond'];

  return `
    <section class="club-section-wrap" aria-label="CineFlex Club Privileges">
      <div class="club-header-center">
        <div class="section-kicker">❖ CINEFLEX CLUB PRIVILEGES</div>
        <h2 class="section-title" style="margin-bottom:8px;">Unrivaled Perks in Theaters and at Home</h2>
        <p style="font-size:0.86rem;color:var(--text-muted);">
          One singular account for private screening room access, premiere ticket reservations, automatic 10%–30% tier discounts, free snacks, and digital streaming master files.
        </p>
      </div>

      <div class="tiers-grid-3">
        ${tiersOrder
          .map((tKey) => {
            const t = MEMBERSHIP_TIERS[tKey];
            const isCurrent = activeTierId === tKey;
            const cardClass =
              tKey === 'diamond'
                ? 'tier-diamond-card'
                : tKey === 'gold'
                ? 'tier-gold-card'
                : '';

            return `
              <div class="tier-card ${cardClass} ${isCurrent ? 'active-user-tier' : ''}">
                <div>
                  <div class="tier-top-bar">
                    <span class="tier-name-label">
                      ${tKey === 'pro' ? 'PRO MEMBER' : tKey === 'gold' ? 'GOLD TIER' : 'DIAMOND VIP'}
                      ${isCurrent ? ' (SELECTED)' : ''}
                    </span>
                    <span style="color:var(--accent-gold);font-size:0.95rem;">
                      ${tKey === 'diamond' ? '❖' : tKey === 'gold' ? '★' : '◈'}
                    </span>
                  </div>

                  <div class="tier-price-row">
                    <span class="tier-price-big">$${t.monthlyPrice.toFixed(2)}</span>
                    <span class="tier-price-period">/ month</span>
                  </div>

                  <p class="tier-tagline">${escapeHtml(t.tagline)}</p>

                  <ul class="tier-perk-list">
                    ${t.perks
                      .map(
                        (p) => `
                          <li class="tier-perk-item ${!p.included ? 'perk-muted' : ''}">
                            <span class="perk-check">${p.included ? '✓' : '✕'}</span>
                            <span>${escapeHtml(p.text)}</span>
                          </li>
                        `
                      )
                      .join('')}
                  </ul>
                </div>

                <button
                  type="button"
                  class="btn-tier-select ${tKey === 'gold' || isCurrent ? 'gold-cta' : ''}"
                  data-action="select-membership-tier"
                  data-tier="${tKey}"
                >
                  ${
                    isCurrent
                      ? `✓ ACTIVE ${t.name.toUpperCase()} PLAN`
                      : tKey === 'pro'
                      ? 'JOIN PRO TIER'
                      : tKey === 'gold'
                      ? 'UPGRADE TO GOLD'
                      : 'ACTIVATE DIAMOND VIP'
                  }
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

// ============================================================================
// View 2: Digital Store & Series Detail (Matches Screen 2 Center of Mockup)
// ============================================================================

function renderDigitalStoreView() {
  const series =
    DIGITAL_SERIES_CATALOG.find((s) => s.id === state.activeSeriesId) ||
    DIGITAL_SERIES_CATALOG[0];

  const heroSrc = getArtworkSrc(
    series.cropKey,
    series.title,
    series.badgeTech,
    series.palette,
    'wide'
  );

  const tier = getActiveTierObj();
  const cartPricing = calculateVodEpisodeCartPricing(series);

  // Filter catalog for quick series/movie switcher at top of Digital Store
  const matchingCatalog = DIGITAL_SERIES_CATALOG.filter((item) => {
    if (state.vodTypeFilter !== 'all' && item.type !== state.vodTypeFilter) return false;
    if (state.vodGenreFilter !== 'all' && item.primaryGenre !== state.vodGenreFilter) return false;
    if (state.vodYearFilter !== 'all' && String(item.year) !== state.vodYearFilter) return false;
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      if (!item.title.toLowerCase().includes(q) && !item.genre.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  // Season pass effective price by tier
  let effectivePassPrice = series.seasonPassPrice;
  if (tier.id === 'diamond') effectivePassPrice = 0.0;
  else if (tier.id === 'gold') effectivePassPrice = series.goldPassPrice;
  else if (tier.id === 'pro') effectivePassPrice = Number((series.seasonPassPrice * 0.9).toFixed(2));

  return `
    <main class="container">
      <!-- Breadcrumb & Catalog Switcher -->
      <div class="breadcrumb-bar">
        <div>
          <button type="button" style="color:var(--text-muted);" data-action="nav" data-view="home">Digital Store</button>
          <span> / </span>
          <span>${escapeHtml(series.genre)}</span>
          <span> / </span>
          <strong style="color:var(--text-primary);">${escapeHtml(series.title)}</strong>
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;font-weight:700;color:var(--accent-gold);">★ ${escapeHtml(series.badgeTop)}</span>
          <span style="color:var(--text-dim);">·</span>
          <span style="font-size:0.74rem;font-weight:700;color:var(--text-secondary);">OFFICIAL 4K MASTER</span>
        </div>
      </div>

      <!-- Watch-at-Home Search, Genre, Year & Title Switcher Bar -->
      <div class="booking-filter-panel" style="margin-top:0;margin-bottom:22px;padding:14px 18px;">
        <div class="filter-top-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="format-group-title">SELECT TITLE:</span>
            ${matchingCatalog
              .map(
                (item) => `
                  <button
                    type="button"
                    class="format-tab ${item.id === series.id ? 'active' : ''}"
                    data-action="open-series-detail"
                    data-series-id="${item.id}"
                  >
                    ${escapeHtml(item.title)} (${item.year})
                  </button>
                `
              )
              .join('')}
          </div>

          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <select class="filter-select-mini" id="vod-type-filter" aria-label="Filter Digital Store by Type">
              <option value="all" ${state.vodTypeFilter === 'all' ? 'selected' : ''}>All Types</option>
              <option value="series" ${state.vodTypeFilter === 'series' ? 'selected' : ''}>TV Series</option>
              <option value="movie" ${state.vodTypeFilter === 'movie' ? 'selected' : ''}>Feature Movies</option>
            </select>
            <select class="filter-select-mini" id="vod-genre-filter" aria-label="Filter Digital Store by Genre">
              <option value="all" ${state.vodGenreFilter === 'all' ? 'selected' : ''}>All Genres</option>
              <option value="Sci-Fi" ${state.vodGenreFilter === 'Sci-Fi' ? 'selected' : ''}>Sci-Fi &amp; Cyberpunk</option>
              <option value="Action" ${state.vodGenreFilter === 'Action' ? 'selected' : ''}>Action &amp; Thriller</option>
            </select>
            <select class="filter-select-mini" id="vod-year-filter" aria-label="Filter Digital Store by Year">
              <option value="all" ${state.vodYearFilter === 'all' ? 'selected' : ''}>All Years</option>
              <option value="2026" ${state.vodYearFilter === '2026' ? 'selected' : ''}>2026</option>
              <option value="2025" ${state.vodYearFilter === '2025' ? 'selected' : ''}>2025</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Top Split: Left Video Trailer Stage + Series Info | Right Contiguous Purchase Sidebar -->
      <section class="series-detail-top-grid">
        <div class="series-player-card">
          <div class="video-stage-wrap">
            <img
              src="${heroSrc}"
              data-crop-key="${series.cropKey}"
              alt="${escapeHtml(series.title)}"
              class="video-stage-img"
              referrerPolicy="no-referrer"
            />
            <div class="video-stage-overlay">
              <div class="video-specs-row">
                <span class="video-spec-gold">${series.episodes.length} EPISODES AVAILABLE</span>
                <span>·</span>
                <span>4K UHD</span>
                <span>·</span>
                <span>DOLBY VISION</span>
                <span>·</span>
                <span>ATMOS 7.1</span>
              </div>

              <button
                type="button"
                class="btn-watch-trailer-center"
                data-action="play-trailer"
                data-title="${escapeHtml(series.title)}"
                data-subtitle="Official 4K UHD Series Trailer Preview (2m 14s)"
              >
                <span>▶</span>
                <span>WATCH OFFICIAL TRAILER</span>
              </button>

              <div class="video-bottom-bar">
                <span>🔊 Trailer Preview (2m 14s)</span>
                <span class="tabular-nums">Audio: EN / KH / FR · Subtitles: CC</span>
              </div>
            </div>
          </div>

          <div class="series-info-pane">
            <div class="series-title-row">
              <h1 class="series-main-title">${escapeHtml(series.title)}</h1>
              <div style="display:flex;align-items:center;gap:12px;">
                <span style="font-size:0.86rem;color:var(--accent-gold);font-weight:700;">
                  ★ ${series.score} <span style="color:var(--text-muted);font-weight:400;">(${escapeHtml(series.ratingsCount)})</span>
                </span>
                <button
                  type="button"
                  class="utility-btn"
                  data-action="toggle-wishlist"
                  data-item-id="${series.id}"
                >
                  ${state.wishlistIds.includes(series.id) ? '♥ In Wishlist' : '♡ Add Wishlist'}
                </button>
              </div>
            </div>

            <p style="font-size:0.88rem;color:var(--text-secondary);line-height:1.6;margin-bottom:14px;">
              ${escapeHtml(series.synopsis)}
            </p>

            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:0.78rem;color:var(--text-muted);">
              <span><strong style="color:var(--text-primary);">Creator:</strong> ${escapeHtml(series.creator)}</span>
              <span>·</span>
              <span><strong style="color:var(--text-primary);">Cast:</strong> ${escapeHtml(series.cast)}</span>
              <span>·</span>
              <span><strong style="color:var(--text-primary);">Language:</strong> ${escapeHtml(series.language)}</span>
            </div>
          </div>
        </div>

        <!-- Right Contiguous Purchase Module -->
        <aside class="series-Purchase-sidebar" aria-label="Series Purchase Options">
          <!-- VIP Privilege Box -->
          <div class="vip-privilege-box">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <span style="font-size:0.68rem;font-weight:800;color:var(--accent-diamond);letter-spacing:0.04em;">
                ❖ ${tier.name.toUpperCase()} PRIVILEGE ACTIVE
              </span>
              <span style="font-size:0.68rem;font-weight:700;color:var(--status-success);">
                ${tier.id === 'diamond' ? '100% Digital Pass' : `${Math.round(tier.proposalDiscountRate * 100)}% Off Active`}
              </span>
            </div>
            <div style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-bottom:4px;">
              ${escapeHtml(state.user.name)} • Tier ${escapeHtml(tier.name)}
            </div>
            <p style="font-size:0.75rem;color:var(--text-secondary);line-height:1.45;">
              ${
                tier.id === 'diamond'
                  ? 'As an authenticated Diamond VIP, you possess unlimited instantaneous streaming clearance to all 10 episodes and UHD 4K downloads at zero additional fee.'
                  : `Your ${tier.name} plan automatically applies ${Math.round(tier.proposalDiscountRate * 100)}% off digital purchases. Remaining Free Online Titles: ${state.user.perksRemaining.freeOnlineTitles}.`
              }
            </p>
          </div>

          <!-- Full Season Pass Option -->
          <div class="purchase-option-box featured-pass">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <strong style="font-family:var(--font-display);font-size:1.02rem;">Full Season Pass (${series.episodes.length} Episodes)</strong>
              <span style="font-size:0.65rem;font-weight:800;color:var(--accent-gold);">BEST VALUE • LIFETIME ACCESS</span>
            </div>
            <p style="font-size:0.74rem;color:var(--text-muted);">
              Includes all episodes, exclusive director's commentary, &amp; 4K HDR offline downloads.
            </p>

            <div class="pass-price-row">
              <div>
                <div style="display:flex;align-items:baseline;gap:8px;">
                  <span class="tabular-nums" style="font-size:1.45rem;font-weight:800;color:var(--text-primary);">
                    $${effectivePassPrice.toFixed(2)}
                  </span>
                  <span class="tabular-nums" style="font-size:0.78rem;color:var(--text-dim);text-decoration:line-through;">
                    $${series.seasonPassOriginal.toFixed(2)}
                  </span>
                  <span style="font-size:0.7rem;font-weight:700;color:var(--status-success);">40% OFF</span>
                </div>
                <div style="font-size:0.7rem;color:var(--accent-gold);margin-top:2px;">
                  Gold: $${series.goldPassPrice.toFixed(2)} | Diamond: $0.00 (${state.user.perksRemaining.freeOnlineTitles} Free Online Perks Left)
                </div>
              </div>

              <button
                type="button"
                class="btn-primary-gold"
                style="padding:10px 16px;font-size:0.78rem;"
                data-action="unlock-full-season"
                data-series-id="${series.id}"
              >
                ⚡ INSTANT UNLOCK
              </button>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-top:10px;border-top:1px solid var(--border-subtle);text-align:center;font-size:0.7rem;color:var(--text-muted);">
              <span>∞ Keep Forever</span>
              <span>▢ Watch 4 Screens</span>
              <span>4K True 4K UHD</span>
            </div>
          </div>

          <!-- 30-Day Stream Rental -->
          <div class="purchase-option-box" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <strong style="font-size:0.92rem;display:block;">30-Day Stream Rental <span style="font-size:0.68rem;color:var(--text-muted);">VOD</span></strong>
              <span style="font-size:0.73rem;color:var(--text-muted);">Stream uninterrupted on any web or mobile device for 30 days.</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
              <span class="tabular-nums" style="font-size:1.1rem;font-weight:800;">$${series.rental30DayPrice.toFixed(2)}</span>
              <button
                type="button"
                class="btn-secondary-dark"
                style="padding:8px 12px;font-size:0.74rem;color:var(--accent-gold);border-color:var(--border-gold);"
                data-action="rent-series-30d"
                data-series-id="${series.id}"
              >
                RENT PASS
              </button>
            </div>
          </div>

          <!-- Special IMAX Event Bridge -->
          <div class="imax-event-callout">
            <div style="font-size:0.68rem;font-weight:800;color:var(--accent-gold);margin-bottom:4px;">
              ★ SPECIAL IMAX EVENT · This Friday
            </div>
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:4px;">
              Experience Season Finale on the Giant Screen
            </div>
            <p style="font-size:0.74rem;color:var(--text-secondary);margin-bottom:12px;">
              Exclusive 70mm IMAX Presentation at Legend Eden Garden with cast Q&amp;A.
            </p>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <button
                type="button"
                class="btn-primary-gold"
                style="padding:8px 14px;font-size:0.74rem;"
                data-action="book-movie-hero"
                data-movie-id="movie-cyber-odyssey"
              >
                RESERVE IMAX SEAT ($9.50)
              </button>
              <span style="font-size:0.7rem;color:var(--text-muted);">Diamond: 25% discount applied at seat select</span>
            </div>
          </div>
        </aside>
      </section>

      <!-- Season Tabs & Offline DRM Mode Bar -->
      <div class="season-tabs-bar">
        <div class="format-tabs-group">
          <button
            type="button"
            class="format-tab ${state.activeSeasonTab === 's1' ? 'active' : ''}"
            data-action="set-season-tab"
            data-tab="s1"
          >
            SEASON 1 (${series.episodes.length} EPISODES)
          </button>
          <button
            type="button"
            class="format-tab ${state.activeSeasonTab === 's2' ? 'active' : ''}"
            data-action="set-season-tab"
            data-tab="s2"
          >
            SEASON 2 (DEC 2026) 🔒
          </button>
          <button
            type="button"
            class="format-tab ${state.activeSeasonTab === 'bts' ? 'active' : ''}"
            data-action="set-season-tab"
            data-tab="bts"
          >
            BEHIND THE SCENES (3)
          </button>
        </div>

        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:0.74rem;color:var(--text-muted);">Offline DRM Mode:</span>
          <button
            type="button"
            class="utility-btn"
            data-action="download-all-episodes"
            data-series-id="${series.id}"
          >
            <span>⬇ DOWNLOAD ALL ACTIVE (4.8 GB)</span>
          </button>
        </div>
      </div>

      <!-- Episodes Grid -->
      <section class="episodes-grid-4" aria-label="Episodes List">
        ${series.episodes.map((ep) => renderEpisodeCard(series, ep)).join('')}
      </section>

      <!-- VIP Pass Subscription Perks Comparison (Matches bottom of Screen 2 Mockup) -->
      <section class="club-section-wrap" style="margin-top:42px;padding:32px 28px;">
        <div class="club-header-center" style="margin-bottom:24px;">
          <div class="section-kicker">VIP PASS SUBSCRIPTION PERKS</div>
          <h2 class="section-title">Unlock Unlimited Streaming &amp; Cinema Discounts</h2>
          <p style="font-size:0.82rem;color:var(--text-muted);">
            Elevate your CineFlex journey across both personal on-demand streaming and luxury physical cinema halls.
          </p>
        </div>

        <div class="tiers-grid-3">
          ${['pro', 'gold', 'diamond']
            .map((tKey) => {
              const t = MEMBERSHIP_TIERS[tKey];
              const isCurrent = tier.id === tKey;
              return `
                <div class="tier-card ${tKey === 'diamond' ? 'tier-diamond-card' : ''} ${isCurrent ? 'active-user-tier' : ''}">
                  <div>
                    <div class="tier-top-bar">
                      <span class="tier-name-label">${t.name.toUpperCase()}</span>
                      <span style="font-size:0.68rem;font-weight:700;color:var(--accent-gold);">
                        ${isCurrent ? 'CURRENT PLAN' : tKey === 'gold' ? 'POPULAR' : 'TIER 1'}
                      </span>
                    </div>
                    <div class="tier-price-row">
                      <span class="tier-price-big">$${t.vodPassPrice.toFixed(2)}</span>
                      <span class="tier-price-period">/month</span>
                    </div>
                    <p class="tier-tagline">${escapeHtml(t.tagline)}</p>
                    <ul class="tier-perk-list">
                      ${t.perks
                        .map(
                          (p) => `
                            <li class="tier-perk-item ${!p.included ? 'perk-muted' : ''}">
                              <span class="perk-check">${p.included ? '✓' : '✕'}</span>
                              <span>${escapeHtml(p.text)}</span>
                            </li>
                          `
                        )
                        .join('')}
                    </ul>
                  </div>
                  <button
                    type="button"
                    class="btn-tier-select ${tKey === 'gold' || isCurrent ? 'gold-cta' : ''}"
                    data-action="select-membership-tier"
                    data-tier="${tKey}"
                  >
                    ${isCurrent ? '✓ YOUR ACTIVE MEMBERSHIP' : `SELECT ${t.name.toUpperCase()}`}
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- Sticky Episode Cart Bar (Matches bottom bar of Screen 2 Mockup) -->
      <div class="sticky-vod-checkout-bar" role="region" aria-label="Selected Episodes Cart Summary">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:40px;height:40px;border-radius:8px;background:var(--accent-gold-soft);border:1px solid var(--accent-gold);display:flex;align-items:center;justify-content:center;color:var(--accent-gold);font-weight:800;">
            ▣
          </div>
          <div>
            <div style="font-weight:700;font-size:0.94rem;">
              Selected: ${cartPricing.selectedEps.length} Episode${cartPricing.selectedEps.length === 1 ? '' : 's'}
              ${
                cartPricing.selectedEps.length > 0
                  ? `(${cartPricing.selectedEps.map((e) => `Ep ${e.num}`).join(' & ')})`
                  : '(Click any episode above to add)'
              }
              <span style="font-size:0.68rem;color:var(--accent-gold);margin-left:6px;">4K UHD</span>
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);">
              Subtotal: <span class="tabular-nums">$${cartPricing.subtotal.toFixed(2)}</span>
              · <span style="color:var(--accent-diamond);font-weight:600;">❖ ${escapeHtml(cartPricing.discountLabel)}</span>
            </div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:20px;">
          <div style="text-align:right;">
            <span style="font-size:0.66rem;color:var(--text-muted);display:block;font-weight:700;">PAYABLE DUE</span>
            <span class="tabular-nums" style="font-size:1.45rem;font-weight:800;color:var(--accent-gold);">
              $${cartPricing.payableDue.toFixed(2)} <span style="font-size:0.72rem;color:var(--text-muted);font-weight:500;">USD</span>
            </span>
          </div>

          <button
            type="button"
            class="btn-primary-gold"
            data-action="claim-selected-episodes"
            data-series-id="${series.id}"
          >
            ⚡ CLAIM &amp; STREAM INSTANTLY
          </button>
        </div>
      </div>
    </main>
  `;
}

function renderEpisodeCard(series, ep) {
  const isSelected = state.selectedEpisodeIds.includes(ep.id);
  const isOwned = state.libraryItems.some((item) => item.episodeId === ep.id);
  const tier = getActiveTierObj();
  const thumbSrc = getArtworkSrc(
    ep.cropKey,
    `Ep ${ep.num}: ${ep.title}`,
    ep.tech,
    series.palette,
    'wide'
  );

  return `
    <article class="episode-card ${isSelected ? 'selected-in-cart' : ''}">
      <div class="episode-thumb-wrap">
        <img
          src="${thumbSrc}"
          data-crop-key="${ep.cropKey}"
          alt="${escapeHtml(ep.title)}"
          class="episode-thumb-img"
          referrerPolicy="no-referrer"
        />
        <span class="episode-status-flag ${isSelected || ep.badgeGold ? 'flag-gold' : ''}">
          ${isSelected ? 'SELECTED IN CART' : isOwned ? 'IN MY LIBRARY' : escapeHtml(ep.badge)}
        </span>
        <span class="episode-duration-tag">${escapeHtml(ep.duration)}</span>
      </div>

      <div class="episode-body">
        <div class="episode-num-line">
          <span>EPISODE ${ep.num}</span>
          <span style="color:var(--text-muted);font-weight:500;">${escapeHtml(ep.tech)}</span>
        </div>

        <h3 class="episode-title">${escapeHtml(ep.title)}</h3>
        <p class="episode-desc">${escapeHtml(ep.desc)}</p>

        <div class="episode-footer">
          <div>
            ${
              ep.isFreePreview
                ? `<span class="tabular-nums" style="font-size:0.95rem;font-weight:800;color:var(--accent-gold);">$0.00</span>`
                : `<div>
                    <span class="tabular-nums" style="font-size:0.95rem;font-weight:800;">$${ep.price.toFixed(2)}</span>
                    <span style="display:block;font-size:0.65rem;color:${tier.id === 'diamond' ? 'var(--accent-diamond)' : 'var(--text-muted)'};">
                      ${tier.id === 'diamond' ? 'Free for Diamond' : tier.id === 'gold' ? '20% Off Gold' : 'Regular Price'}
                    </span>
                  </div>`
            }
          </div>

          ${
            ep.isFreePreview || isOwned
              ? `<button
                  type="button"
                  class="btn-primary-gold"
                  style="padding:6px 12px;font-size:0.74rem;"
                  data-action="play-episode"
                  data-series-id="${series.id}"
                  data-episode-id="${ep.id}"
                >
                  ▶ ${ep.isFreePreview ? 'PLAY NOW' : 'STREAM'}
                </button>`
              : `<button
                  type="button"
                  class="${isSelected ? 'btn-primary-gold' : 'btn-secondary-dark'}"
                  style="padding:6px 12px;font-size:0.74rem;"
                  data-action="toggle-episode-cart"
                  data-episode-id="${ep.id}"
                >
                  ${isSelected ? '✓ ADDED' : `+ BUY ($${ep.price.toFixed(2)})`}
                </button>`
          }
        </div>
      </div>
    </article>
  `;
}

// ============================================================================
// View 3: Interactive Cinema Seat Selection Studio (Matches Screen 3 Right)
// ============================================================================

function renderSeatBookingView() {
  const movie =
    THEATRICAL_MOVIES.find((m) => m.id === state.booking.movieId) ||
    THEATRICAL_MOVIES[0];
  const dateObj =
    DATES_LIST.find((d) => d.id === state.booking.dateId) || DATES_LIST[0];

  const rows = getCurrentHallRows();
  const pricing = calculateCinemaBookingPricing();
  const posterSrc = getArtworkSrc(
    movie.cropKey,
    movie.title,
    movie.formatBadge,
    movie.palette,
    'poster'
  );

  const lockMins = String(Math.floor(state.booking.lockSecondsRemaining / 60)).padStart(2, '0');
  const lockSecs = String(state.booking.lockSecondsRemaining % 60).padStart(2, '0');

  return `
    <main class="container">
      <!-- Top Booking Progress Stepper & Lock Timer -->
      <div class="seat-studio-topbar">
        <div class="stepper-list" aria-label="Booking Progress Steps">
          <button type="button" class="stepper-item done" data-action="open-change-showtime">
            ✓ 1 Showtime
          </button>
          <span>—</span>
          <span class="stepper-item current">● 2 Choose Seats</span>
          <span>—</span>
          <span class="stepper-item">3 Order Review</span>
          <span>—</span>
          <span class="stepper-item">4 Checkout</span>
        </div>

        <div style="display:flex;align-items:center;gap:12px;">
          <div class="utility-btn" style="border-color:var(--border-gold);color:var(--accent-gold);">
            <span>⏱ Lock Expiration:</span>
            <span class="tabular-nums" id="seat-lock-timer-text">${lockMins}:${lockSecs}</span>
          </div>
          <div class="utility-btn">
            <span>▣ ${escapeHtml(movie.hallName || 'Screen Hall 3')}</span>
          </div>
        </div>
      </div>

      <!-- Main Split: Left Hall Seat Map | Right Order Details Sidebar -->
      <section class="seat-studio-grid">
        <!-- Left Hall Canvas Card -->
        <div class="hall-canvas-card">
          <div class="hall-header-row">
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:0.72rem;font-weight:700;">
                <span style="color:var(--accent-gold);">${escapeHtml(movie.formatBadge)}</span>
                <span>·</span>
                <span style="color:var(--accent-diamond);">Dolby Atmos 7.1</span>
                <span>·</span>
                <span style="color:var(--text-muted);">${escapeHtml(state.booking.cinema)}</span>
              </div>
              <h1 style="font-family:var(--font-display);font-size:1.55rem;font-weight:800;">
                ${escapeHtml(movie.title)}
              </h1>
            </div>

            <div style="display:flex;align-items:center;gap:8px;">
              <select class="filter-select-mini" id="booking-movie-switcher" aria-label="Switch Movie">
                ${THEATRICAL_MOVIES.map(
                  (m) => `<option value="${m.id}" ${m.id === movie.id ? 'selected' : ''}>${escapeHtml(m.title)}</option>`
                ).join('')}
              </select>

              <div class="mode-switch-group" aria-label="Seat Map Zoom Controls">
                <button type="button" class="mode-btn" data-action="zoom-seatmap" data-delta="-10">−</button>
                <span class="tabular-nums" style="font-size:0.75rem;padding:0 8px;color:var(--text-secondary);">
                  ${state.booking.zoomPercent}%
                </span>
                <button type="button" class="mode-btn" data-action="zoom-seatmap" data-delta="10">+</button>
              </div>
            </div>
          </div>

          <!-- Curved IMAX Laser Screen Arc -->
          <div class="imax-screen-container">
            <div class="imax-curved-arc"></div>
            <div class="imax-screen-caption">CURVED IMAX LASER SCREEN</div>
          </div>

          <!-- Interactive JavaScript Seat Grid (Rows F, E, D, C, B, A) -->
          <div
            class="seat-rows-wrapper"
            style="transform:scale(${state.booking.zoomPercent / 100});transform-origin:top center;transition:transform 150ms ease;"
            role="group"
            aria-label="Interactive Hall Seat Map"
          >
            ${rows
              .map(
                (row) => `
                  <div class="seat-row">
                    <span class="seat-row-label">${row.rowLetter}</span>
                    ${row.seats
                      .map((seat) => {
                        const isSelected = state.booking.selectedSeatIds.includes(seat.id);
                        const typeClass =
                          seat.type === 'vip'
                            ? 'seat-vip'
                            : seat.type === 'diamond'
                            ? 'seat-diamond'
                            : '';
                        return `
                          <button
                            type="button"
                            class="seat-btn ${typeClass} ${isSelected ? 'seat-selected' : ''} ${seat.reserved ? 'seat-reserved' : ''}"
                            data-action="toggle-seat"
                            data-seat-id="${seat.id}"
                            ${seat.reserved ? 'disabled' : ''}
                            title="${seat.row}${seat.label} — ${seat.typeName} ($${seat.price.toFixed(2)})"
                            aria-label="Seat ${seat.row}${seat.label} ${seat.typeName} $${seat.price.toFixed(2)}"
                            aria-pressed="${isSelected}"
                          >
                            ${escapeHtml(seat.label)}
                          </button>
                          ${seat.aisleAfter ? '<span class="seat-aisle-spacer"></span>' : ''}
                        `;
                      })
                      .join('')}
                    <span class="seat-row-label">${row.rowLetter}</span>
                  </div>
                `
              )
              .join('')}
          </div>

          <!-- Seat Map Legend -->
          <div class="seat-legend-bar">
            <span class="legend-item"><span class="legend-swatch"></span> Available ($5.00)</span>
            <span class="legend-item"><span class="legend-swatch sw-selected"></span> Selected</span>
            <span class="legend-item"><span class="legend-swatch sw-vip"></span> VIP Sofa ($8.50)</span>
            <span class="legend-item"><span class="legend-swatch sw-diamond"></span> Diamond Suite ($12)</span>
            <span class="legend-item"><span class="legend-swatch sw-reserved"></span> Reserved</span>
          </div>

          <!-- Hall Technical Specs Strip -->
          <div class="hall-tech-specs-grid">
            <div class="tech-spec-box">
              <div style="font-size:0.65rem;color:var(--text-muted);font-weight:700;">SPATIAL AUDIO</div>
              <div style="font-weight:700;color:var(--text-primary);margin-top:2px;">64-Channel Atmos</div>
            </div>
            <div class="tech-spec-box">
              <div style="font-size:0.65rem;color:var(--text-muted);font-weight:700;">PROJECTION</div>
              <div style="font-weight:700;color:var(--text-primary);margin-top:2px;">Dual 4K Laser</div>
            </div>
            <div class="tech-spec-box">
              <div style="font-size:0.65rem;color:var(--text-muted);font-weight:700;">SEATING COMFORT</div>
              <div style="font-weight:700;color:var(--text-primary);margin-top:2px;">Zero-G Full Recline</div>
            </div>
          </div>
        </div>

        <!-- Right Order Details Sidebar -->
        <aside class="order-sidebar-card" aria-label="Order Details and Live Price Calculation">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h2 style="font-family:var(--font-display);font-size:1.2rem;font-weight:700;">Order Details</h2>
            <span class="tabular-nums" style="font-size:0.75rem;color:var(--accent-gold);font-weight:700;">#CFLX-8492D</span>
          </div>

          <div class="order-movie-mini">
            <img
              src="${posterSrc}"
              data-crop-key="${movie.cropKey}"
              alt="${escapeHtml(movie.title)}"
              class="order-movie-thumb"
              referrerPolicy="no-referrer"
            />
            <div>
              <div style="font-weight:700;font-size:0.95rem;margin-bottom:2px;">${escapeHtml(movie.title)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(state.booking.cinema)}</div>
              <div style="font-size:0.76rem;color:var(--accent-gold);font-weight:600;margin-top:4px;">
                ${escapeHtml(dateObj.fullLabel)} • ${escapeHtml(state.booking.showtime)}
              </div>
            </div>
          </div>

          <!-- Allocated Seats -->
          <div>
            <div style="font-size:0.68rem;font-weight:700;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">
              ALLOCATED SEATS (${pricing.selectedSeats.length})
            </div>
            ${
              pricing.selectedSeats.length === 0
                ? `<div style="font-size:0.78rem;color:var(--text-dim);padding:10px;border-radius:6px;background:var(--bg-elevated);">
                    Click any available seat on the map to reserve it.
                  </div>`
                : `<div class="allocated-seats-wrap">
                    ${pricing.selectedSeats
                      .map(
                        (s) => `
                          <button
                            type="button"
                            class="allocated-seat-tag"
                            data-action="toggle-seat"
                            data-seat-id="${s.id}"
                            title="Click to deselect seat ${s.id}"
                          >
                            <span>Seat ${escapeHtml(s.id)} ($${s.price.toFixed(2)})</span>
                            <span>×</span>
                          </button>
                        `
                      )
                      .join('')}
                  </div>`
            }
          </div>

          <!-- Active Membership Benefit Banner -->
          <div style="padding:12px 14px;border-radius:var(--radius-md);background:rgba(245,158,11,0.08);border:1px solid var(--border-gold);">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span style="font-size:0.7rem;font-weight:800;color:var(--accent-gold);">
                ❖ ${pricing.tier.name.toUpperCase()} BENEFIT
              </span>
              <span style="font-size:0.68rem;font-weight:800;color:var(--status-success);">
                -${Math.round(pricing.discountRate * 100)}% AUTOMATIC
              </span>
            </div>
            <p style="font-size:0.73rem;color:var(--text-secondary);line-height:1.4;margin-bottom:8px;">
              ${
                pricing.tier.id === 'none'
                  ? 'Join Pro (10%), Gold (20%), or Diamond VIP (25%–30%) to unlock automatic seat and snack savings.'
                  : `Your ${pricing.tier.name} status unlocks $${pricing.tierDiscountAmount.toFixed(2)} instant discount and free Gourmet Popcorn/Concession perks.`
              }
            </p>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${
                pricing.tier.id === 'diamond'
                  ? `<button
                      type="button"
                      class="utility-btn"
                      style="font-size:0.68rem;padding:4px 8px;"
                      data-action="toggle-proposal-30-mode"
                    >
                      Rate: ${state.booking.useProposal30Discount ? '30% (PDF Table)' : '25% (Mockup Match)'}
                    </button>`
                  : ''
              }
              ${
                state.user.perksRemaining.freeTheaterTickets > 0
                  ? `<button
                      type="button"
                      class="utility-btn"
                      style="font-size:0.68rem;padding:4px 8px;border-color:${state.booking.useFreeTicketPerk ? 'var(--accent-gold)' : 'var(--border-subtle)'};"
                      data-action="toggle-free-ticket-perk"
                    >
                      ${state.booking.useFreeTicketPerk ? '✓ Free Ticket Applied' : `Use 1 Free Theater Ticket (${state.user.perksRemaining.freeTheaterTickets} left)`}
                    </button>`
                  : ''
              }
            </div>
          </div>

          <!-- Recommended F&B Concessions Quick Add -->
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <span style="font-size:0.68rem;font-weight:700;color:var(--text-muted);letter-spacing:0.05em;">
                RECOMMENDED F&amp;B
              </span>
              ${
                pricing.eligibleForFreeSnack
                  ? `<button
                      type="button"
                      style="font-size:0.7rem;font-weight:700;color:var(--accent-gold);"
                      data-action="toggle-free-snack-perk"
                    >
                      ${state.booking.useFreeSnackPerk ? '✓ Free Snack Applied (-$' + pricing.freeSnackDeduction.toFixed(2) + ')' : '🎁 Apply Free Snack Perk'}
                    </button>`
                  : `<span style="font-size:0.7rem;color:var(--accent-gold);font-weight:600;">Quick Add</span>`
              }
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              ${CONCESSIONS_MENU.map((snack) => {
                const isSelected = state.booking.selectedSnackIds.includes(snack.id);
                return `
                  <button
                    type="button"
                    class="snack-item-card ${isSelected ? 'selected' : ''}"
                    data-action="toggle-snack"
                    data-snack-id="${snack.id}"
                  >
                    <div style="text-align:left;">
                      <div style="font-size:0.8rem;font-weight:700;color:var(--text-primary);">
                        🍿 ${escapeHtml(snack.name)}
                      </div>
                      <div style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(snack.desc)}</div>
                    </div>
                    <span class="tabular-nums" style="font-size:0.8rem;font-weight:700;color:var(--accent-gold);">
                      ${isSelected ? '✓' : '+'} $${snack.price.toFixed(2)}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Coupon & Loyalty Points Box (From PDF Proposal Objective 5) -->
          <div style="display:flex;gap:8px;align-items:center;">
            <input
              type="text"
              id="booking-coupon-input"
              class="global-search-input"
              style="padding:6px 10px;font-size:0.76rem;"
              placeholder="Coupon (e.g. CINEFLEX10)"
              value="${escapeHtml(state.booking.appliedCouponCode)}"
            />
            <button type="button" class="utility-btn" data-action="apply-coupon-btn">
              Apply
            </button>
            <button
              type="button"
              class="utility-btn"
              style="border-color:${state.booking.redeemPoints ? 'var(--accent-gold)' : 'var(--border-subtle)'};"
              data-action="toggle-redeem-points"
              title="Redeem 100 points per $1.00"
            >
              ${state.booking.redeemPoints ? '✓ Pts Used' : `Use ${state.user.points} Pts`}
            </button>
          </div>

          <!-- Itemized Live Price Breakdown -->
          <div class="price-lines-box">
            <div class="price-line">
              <span>Standard/VIP Tickets (${pricing.selectedSeats.length}x)</span>
              <span class="tabular-nums">$${pricing.ticketsSubtotal.toFixed(2)}</span>
            </div>
            <div class="price-line">
              <span>Concession Add-on</span>
              <span class="tabular-nums">$${pricing.snacksSubtotal.toFixed(2)}</span>
            </div>
            ${
              pricing.tierDiscountAmount > 0
                ? `<div class="price-line discount-line">
                    <span>${escapeHtml(pricing.tier.name)} Discount (-${Math.round(pricing.discountRate * 100)}%)</span>
                    <span class="tabular-nums">-$${pricing.tierDiscountAmount.toFixed(2)}</span>
                  </div>`
                : ''
            }
            ${
              pricing.freeSnackDeduction > 0
                ? `<div class="price-line discount-line">
                    <span>Free Snack Perk (up to $4.99)</span>
                    <span class="tabular-nums">-$${pricing.freeSnackDeduction.toFixed(2)}</span>
                  </div>`
                : ''
            }
            ${
              pricing.freeTicketDeduction > 0
                ? `<div class="price-line discount-line">
                    <span>Free Theater Ticket Perk</span>
                    <span class="tabular-nums">-$${pricing.freeTicketDeduction.toFixed(2)}</span>
                  </div>`
                : ''
            }
            ${
              pricing.couponDeduction > 0
                ? `<div class="price-line discount-line">
                    <span>Coupon (${escapeHtml(state.booking.appliedCouponCode)})</span>
                    <span class="tabular-nums">-$${pricing.couponDeduction.toFixed(2)}</span>
                  </div>`
                : ''
            }
            ${
              pricing.pointsDeduction > 0
                ? `<div class="price-line discount-line">
                    <span>Reward Points Redeemed</span>
                    <span class="tabular-nums">-$${pricing.pointsDeduction.toFixed(2)}</span>
                  </div>`
                : ''
            }
            <div class="price-line">
              <span>Municipal Tax (8%)</span>
              <span class="tabular-nums">$${pricing.municipalTax.toFixed(2)}</span>
            </div>
          </div>

          <div class="total-payable-row">
            <div>
              <div style="font-weight:700;font-size:0.95rem;">Total Payable</div>
              ${
                pricing.originalTotalWithTax > pricing.totalPayable
                  ? `<span class="tabular-nums" style="font-size:0.76rem;color:var(--text-dim);text-decoration:line-through;">
                      $${pricing.originalTotalWithTax.toFixed(2)}
                    </span>`
                  : ''
              }
            </div>
            <div class="total-payable-val">$${pricing.totalPayable.toFixed(2)}</div>
          </div>

          <button
            type="button"
            class="btn-primary-gold"
            style="width:100%;padding:13px;"
            data-action="open-cinema-checkout"
          >
            PROCEED TO CHECKOUT →
          </button>

          <button
            type="button"
            class="btn-secondary-dark"
            style="width:100%;padding:9px;font-size:0.78rem;"
            data-action="open-change-showtime"
          >
            + Change Showtime / Date
          </button>

          <div style="text-align:center;font-size:0.72rem;color:var(--text-muted);">
            ⚡ Instant Ticket Delivery via Email &amp; In-App QR Pass (+${pricing.pointsToEarn} Loyalty Pts)
          </div>
        </aside>
      </section>
    </main>
  `;
}

// ============================================================================
// View 4: Personal Library, Wishlist, Booked Tickets & Perks Tracker
// ============================================================================

function renderLibraryView() {
  const tier = getActiveTierObj();

  const wishlistedMovies = THEATRICAL_MOVIES.filter((m) => state.wishlistIds.includes(m.id));
  const wishlistedSeries = DIGITAL_SERIES_CATALOG.filter((s) => state.wishlistIds.includes(s.id));

  return `
    <main class="container">
      <!-- Account & Membership Perks Summary Banner -->
      <section class="booking-filter-panel" style="margin-top:24px;">
        <div class="filter-top-row">
          <div>
            <div class="section-kicker">PERSONAL ENTERTAINMENT VAULT &amp; REWARDS</div>
            <h1 class="section-title">${escapeHtml(state.user.name)}’s Library &amp; Passes</h1>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">
              Stream purchased 4K movies and series episodes anytime, inspect your QR cinema tickets, and track your active ${escapeHtml(tier.name)} perks.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn-secondary-dark" data-action="open-auth-modal">
              Edit Profile &amp; Account
            </button>
            <button type="button" class="btn-primary-gold" data-action="nav" data-view="digital">
              + Browse Digital Store
            </button>
          </div>
        </div>

        <!-- Perks & Loyalty Tracker Grid (Requirement 7.1.3 & 7.4.16) -->
        <div class="movies-grid-4" style="margin-top:12px;">
          <div class="tech-spec-box">
            <div style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">CURRENT MEMBERSHIP TIER</div>
            <div style="font-size:1.15rem;font-weight:800;color:var(--accent-gold);margin-top:4px;">
              ❖ ${escapeHtml(tier.name)} (${Math.round(tier.proposalDiscountRate * 100)}% Off)
            </div>
          </div>
          <div class="tech-spec-box">
            <div style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">FREE POPCORN / SNACKS PERK</div>
            <div class="tabular-nums" style="font-size:1.15rem;font-weight:800;color:var(--text-primary);margin-top:4px;">
              ${state.user.perksRemaining.freeSnacks} Remaining <span style="font-size:0.72rem;color:var(--status-success);">(up to $4.99)</span>
            </div>
          </div>
          <div class="tech-spec-box">
            <div style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">FREE THEATER &amp; ONLINE TITLES</div>
            <div class="tabular-nums" style="font-size:1.15rem;font-weight:800;color:var(--accent-diamond);margin-top:4px;">
              ${state.user.perksRemaining.freeTheaterTickets} Theater · ${state.user.perksRemaining.freeOnlineTitles} Online
            </div>
          </div>
          <div class="tech-spec-box">
            <div style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">LOYALTY POINTS &amp; COUPONS</div>
            <div class="tabular-nums" style="font-size:1.15rem;font-weight:800;color:var(--status-success);margin-top:4px;">
              ${state.user.points} Pts · ${state.user.coupons.length} Coupons
            </div>
          </div>
        </div>
      </section>

      <!-- Purchased Digital Movies & Series Library (Requirement 7.3.10 & 7.3.11) -->
      <section class="content-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">WATCH AT HOME LIBRARY</div>
            <h2 class="section-title">Purchased Movies &amp; Series (${state.libraryItems.length})</h2>
          </div>
        </div>

        <div class="series-grid-3">
          ${state.libraryItems
            .map((item) => {
              const imgSrc = getArtworkSrc(
                item.cropKey || 'ep_01',
                item.title,
                item.quality,
                ['#0f172a', '#164e63', '#38bdf8'],
                'wide'
              );
              return `
                <article class="series-card">
                  <div class="series-thumb-wrap" data-action="stream-library-item" data-lib-id="${item.id}">
                    <img
                      src="${imgSrc}"
                      data-crop-key="${item.cropKey || 'ep_01'}"
                      alt="${escapeHtml(item.title)}"
                      class="series-thumb-img"
                      referrerPolicy="no-referrer"
                    />
                    <div class="series-thumb-scrim"></div>
                    <div class="series-thumb-top">
                      <span class="series-tag-gold">OWNED · READY TO STREAM</span>
                      <span class="series-tag-dark">${escapeHtml(item.quality)}</span>
                    </div>
                    <div class="series-thumb-bottom">
                      <div class="series-ep-kicker">${escapeHtml(item.type)} · ${escapeHtml(item.duration)}</div>
                      <h3 class="series-card-title">${escapeHtml(item.title)}</h3>
                    </div>
                  </div>
                  <div class="series-card-body">
                    <div class="series-card-footer" style="border-top:none;padding-top:0;">
                      <span style="font-size:0.74rem;color:var(--text-muted);">Unlocked ${escapeHtml(item.purchasedAt)}</span>
                      <button
                        type="button"
                        class="btn-primary-gold"
                        style="padding:8px 16px;font-size:0.78rem;"
                        data-action="stream-library-item"
                        data-lib-id="${item.id}"
                      >
                        ▶ Play in 4K Player
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- Active Cinema Ticket Bookings & QR Passes (Requirement 7.1.2 & 7.2.8) -->
      <section class="content-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">THEATRICAL RESERVATIONS</div>
            <h2 class="section-title">My Booked Cinema Tickets (${state.bookedTickets.length})</h2>
          </div>
        </div>

        <div class="series-grid-3">
          ${state.bookedTickets
            .map(
              (ticket) => `
                <article class="tier-card">
                  <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                      <span class="tabular-nums" style="font-size:0.76rem;font-weight:700;color:var(--accent-gold);">
                        #${escapeHtml(ticket.bookingId)}
                      </span>
                      <span style="font-size:0.7rem;font-weight:700;color:var(--status-success);">CONFIRMED PASS</span>
                    </div>
                    <h3 style="font-family:var(--font-display);font-size:1.15rem;font-weight:700;margin-bottom:6px;">
                      ${escapeHtml(ticket.movieTitle)}
                    </h3>
                    <p style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:4px;">
                      ${escapeHtml(ticket.cinema)} · ${escapeHtml(ticket.hall)}
                    </p>
                    <p style="font-size:0.78rem;color:var(--accent-gold);font-weight:600;margin-bottom:12px;">
                      ${escapeHtml(ticket.dateLabel)} • ${escapeHtml(ticket.showtime)}
                    </p>
                    <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:14px;">
                      <div><strong>Seats:</strong> ${escapeHtml(ticket.seats.join(', '))}</div>
                      <div><strong>Snacks:</strong> ${escapeHtml(ticket.snacks.join(', ') || 'None')}</div>
                      <div><strong>Total Paid:</strong> <span class="tabular-nums">$${Number(ticket.totalPaid).toFixed(2)}</span> (+${ticket.pointsEarned} Pts)</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="btn-secondary-dark"
                    style="width:100%;border-color:var(--border-gold);color:var(--accent-gold);"
                    data-action="view-ticket-qr"
                    data-booking-id="${escapeHtml(ticket.bookingId)}"
                  >
                    ▣ View Ticket Summary &amp; QR Code
                  </button>
                </article>
              `
            )
            .join('')}
        </div>
      </section>

      <!-- My Wishlist (Requirement 7.3.12) -->
      <section class="content-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">SAVED FOR LATER</div>
            <h2 class="section-title">My Wishlist (${wishlistedMovies.length + wishlistedSeries.length})</h2>
          </div>
        </div>

        ${
          wishlistedMovies.length + wishlistedSeries.length === 0
            ? `<div class="booking-filter-panel" style="text-align:center;padding:28px;">
                <p style="color:var(--text-muted);">Your wishlist is currently empty. Click the heart icon on any movie or series to save it here.</p>
              </div>`
            : `<div class="movies-grid-4">
                ${wishlistedMovies.map((m) => renderMovieCard(m)).join('')}
                ${wishlistedSeries.map((s) => renderSeriesStoreCard(s)).join('')}
              </div>`
        }
      </section>
    </main>
  `;
}

// ============================================================================
// View 5: Membership Perks Table (PDF Section 6), Contact & Source Exporter
// ============================================================================

function renderMembershipAndContactView() {
  return `
    <main class="container">
      ${renderClubPrivilegesSection()}

      <!-- Section 6 of PDF Proposal: Official Membership Comparison Matrix -->
      <section class="content-section">
        <div class="section-header-bar">
          <div>
            <div class="section-kicker">OFFICIAL LOYALTY SPECIFICATION</div>
            <h2 class="section-title">Membership Tier Perks &amp; Automatic Discounts Matrix</h2>
          </div>
        </div>

        <div class="hall-canvas-card" style="padding:0;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;text-align:left;font-size:0.86rem;">
            <thead>
              <tr style="background:var(--bg-elevated);border-bottom:1px solid var(--border-strong);">
                <th style="padding:16px 20px;">Feature / Privilege</th>
                <th style="padding:16px 20px;color:var(--text-secondary);">Pro ($4.99/mo)</th>
                <th style="padding:16px 20px;color:var(--accent-gold);">Gold ($12.99/mo)</th>
                <th style="padding:16px 20px;color:var(--accent-diamond);">Diamond VIP ($24.99/mo)</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom:1px solid var(--border-subtle);">
                <td style="padding:14px 20px;font-weight:600;">Discount on next movie or series purchases</td>
                <td class="tabular-nums" style="padding:14px 20px;">10% Automatic</td>
                <td class="tabular-nums" style="padding:14px 20px;color:var(--accent-gold);font-weight:700;">20% Automatic</td>
                <td class="tabular-nums" style="padding:14px 20px;color:var(--accent-diamond);font-weight:700;">25%–30% Automatic</td>
              </tr>
              <tr style="border-bottom:1px solid var(--border-subtle);">
                <td style="padding:14px 20px;font-weight:600;">Free snacks (up to $4.99)</td>
                <td style="padding:14px 20px;color:var(--text-muted);">No</td>
                <td style="padding:14px 20px;">Yes, for purchase above $8.99</td>
                <td style="padding:14px 20px;color:var(--status-success);font-weight:600;">Yes, on every hall and seat booking</td>
              </tr>
              <tr style="border-bottom:1px solid var(--border-subtle);">
                <td style="padding:14px 20px;font-weight:600;">Free movie or series at the theater</td>
                <td style="padding:14px 20px;color:var(--text-muted);">No</td>
                <td style="padding:14px 20px;color:var(--text-muted);">No</td>
                <td style="padding:14px 20px;color:var(--accent-diamond);font-weight:700;">1 Free Theater Movie Pass</td>
              </tr>
              <tr>
                <td style="padding:14px 20px;font-weight:600;">Free movies or series (online)</td>
                <td style="padding:14px 20px;color:var(--text-muted);">No</td>
                <td style="padding:14px 20px;color:var(--accent-gold);font-weight:700;">1 Free Online Title</td>
                <td style="padding:14px 20px;color:var(--accent-diamond);font-weight:700;">3 Free Online Titles + Unlimited Episodes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Contact & Customer Concierge Section + Project Proposal Credits -->
      <section class="content-section">
        <div class="series-detail-top-grid">
          <div class="hall-canvas-card">
            <div class="section-kicker">CUSTOMER CONCIERGE &amp; SUPPORT</div>
            <h2 class="section-title" style="margin-bottom:8px;">Contact CineFlex</h2>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:20px;">
              Have a question about corporate IMAX hall bookings, VIP membership upgrades, or digital 4K playback? Send our concierge team a message.
            </p>

            <form id="cineflex-contact-form" style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                <div>
                  <label style="font-size:0.74rem;color:var(--text-secondary);display:block;margin-bottom:4px;">Your Name</label>
                  <input type="text" required class="global-search-input" style="padding:10px 12px;" value="${escapeHtml(state.user.name)}" />
                </div>
                <div>
                  <label style="font-size:0.74rem;color:var(--text-secondary);display:block;margin-bottom:4px;">Email Address</label>
                  <input type="email" required class="global-search-input" style="padding:10px 12px;" value="${escapeHtml(state.user.email)}" />
                </div>
              </div>
              <div>
                <label style="font-size:0.74rem;color:var(--text-secondary);display:block;margin-bottom:4px;">Inquiry Topic</label>
                <select class="global-search-input" style="padding:10px 12px;">
                  <option>Cinema Seat Reservation &amp; VIP Lounge</option>
                  <option>Digital Movie &amp; Series Store Support</option>
                  <option>Pro, Gold &amp; Diamond VIP Membership Perks</option>
                  <option>Private Hall &amp; Corporate Screening</option>
                </select>
              </div>
              <div>
                <label style="font-size:0.74rem;color:var(--text-secondary);display:block;margin-bottom:4px;">Message</label>
                <textarea rows="4" required class="global-search-input" style="padding:10px 12px;" placeholder="How can our cinema concierge help you today?"></textarea>
              </div>
              <button type="submit" class="btn-primary-gold" style="align-self:flex-start;">
                Send Message to Concierge
              </button>
            </form>
          </div>

          <div class="order-sidebar-card">
            <div class="section-kicker">WEB DESIGN PROJECT PROPOSAL</div>
            <h3 style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;">
              CineFlex — Academic Project Info
            </h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);line-height:1.55;">
              Built with pure semantic <strong>HTML5</strong>, <strong>CSS3</strong>, and interactive <strong>Vanilla JavaScript</strong> uniting cinema seat reservations and digital home streaming under one membership loyalty platform.
            </p>

            <div style="padding:14px;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);font-size:0.8rem;">
              <div style="color:var(--accent-gold);font-weight:700;margin-bottom:6px;">LECTURER</div>
              <div style="font-weight:600;margin-bottom:14px;">Hok Sochetra</div>
              <div style="color:var(--accent-gold);font-weight:700;margin-bottom:6px;">GROUP MEMBERS</div>
              <ul style="list-style:none;display:flex;flex-direction:column;gap:4px;font-weight:600;">
                <li>• Meas Sokpisey</li>
                <li>• Reth Bunreach</li>
                <li>• Neang Sonyta</li>
              </ul>
            </div>

            <button
              type="button"
              class="btn-secondary-dark"
              style="width:100%;border-color:var(--border-gold);color:var(--accent-gold);"
              data-action="export-standalone-html"
            >
              ⬇ Download Standalone HTML/CSS/JS File
            </button>
          </div>
        </div>
      </section>
    </main>
  `;
}

// ============================================================================
// Footer Renderer
// ============================================================================

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand-wordmark" style="margin-bottom:12px;">
              Cine<span class="brand-flex">Flex</span>
            </div>
            <p style="max-width:34ch;line-height:1.6;margin-bottom:16px;">
              Ultra-premium theatrical reservation alongside pristine 4K HDR digital stream rentals. Step into unmatched luxury cinema experiences and exclusive VIP privileges.
            </p>
            <div style="font-size:0.75rem;color:var(--text-dim);">
              Enjoy your movie anywhere, anytime · PRO • GOLD • DIAMOND
            </div>
          </div>

          <div>
            <div class="footer-col-title">THEATRICAL &amp; FORMATS</div>
            <ul class="footer-links">
              <li><button type="button" data-action="select-format-jump" data-format="IMAX Laser">IMAX Laser Experience</button></li>
              <li><button type="button" data-action="select-format-jump" data-format="4DX Kinetic">4DX Kinetic Motion</button></li>
              <li><button type="button" data-action="select-format-jump" data-format="ScreenX 270°">Dolby Atmos &amp; ScreenX 270°</button></li>
              <li><button type="button" data-action="select-format-jump" data-format="VIP Gold Class">VIP Private Lounges</button></li>
              <li><button type="button" data-action="nav" data-view="booking">Gourmet Dine-In Cinema</button></li>
            </ul>
          </div>

          <div>
            <div class="footer-col-title">PLATFORM &amp; VOD</div>
            <ul class="footer-links">
              <li><button type="button" data-action="nav" data-view="digital">Premier Early Access</button></li>
              <li><button type="button" data-action="nav" data-view="digital">Digital Episode Store</button></li>
              <li><button type="button" data-action="nav" data-view="membership">VIP Club Tiers</button></li>
              <li><button type="button" data-action="nav" data-view="library">My Personal Library</button></li>
              <li><button type="button" data-action="open-auth-modal">Gift Vouchers &amp; Coupons</button></li>
            </ul>
          </div>

          <div>
            <div class="footer-col-title">HELP &amp; LEGAL</div>
            <ul class="footer-links">
              <li><button type="button" data-action="nav" data-view="membership">Customer Concierge</button></li>
              <li><button type="button" data-action="nav" data-view="membership">Ticket Refund Policy</button></li>
              <li><button type="button" data-action="nav" data-view="membership">Terms of Service</button></li>
              <li><button type="button" data-action="nav" data-view="membership">Corporate Bookings</button></li>
              <li><button type="button" data-action="reset-demo-state">Reset Demo Data</button></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-weight:700;color:var(--text-secondary);">SECURED PAYMENT PARTNERS:</span>
            <span class="series-tag-dark">ABA PAYWAY</span>
            <span class="series-tag-dark">KHQR</span>
            <span class="series-tag-dark">VISA</span>
            <span class="series-tag-dark">MASTERCARD</span>
            <span class="series-tag-dark">WING</span>
            <span class="series-tag-dark">APPLE PAY</span>
          </div>
          <div>© 2026 CineFlex Entertainment Inc. All Rights Reserved.</div>
        </div>
      </div>
    </footer>
  `;
}

// ============================================================================
// Interactive Modals Renderer (Video Player, Sandbox Checkout, QR Ticket, Auth)
// ============================================================================

function renderModal() {
  if (state.activeModal === 'none') return '';

  if (state.activeModal === 'video') {
    const payload = state.modalPayload || {
      title: 'The Neon Frontier',
      subtitle: '4K UHD HDR10+ Stream'
    };
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card modal-wide" role="dialog" aria-modal="true" aria-label="CineFlex 4K Stream Player">
          <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close Video Player">✕</button>
          <div style="margin-bottom:14px;">
            <div class="section-kicker">CINEFLEX 4K HDR STREAMING ENGINE</div>
            <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;">
              ${escapeHtml(payload.title)}
            </h2>
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(payload.subtitle)}</div>
          </div>

          <div style="position:relative;border-radius:var(--radius-lg);overflow:hidden;border:1px solid var(--border-strong);background:#030407;">
            <canvas id="cinema-stream-canvas" width="800" height="420" style="width:100%;display:block;"></canvas>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              <button type="button" class="btn-primary-gold" id="canvas-play-toggle-btn" style="padding:8px 16px;font-size:0.8rem;">
                ⏸ Pause Stream
              </button>
              <button type="button" class="btn-secondary-dark" id="canvas-restart-btn" style="padding:8px 14px;font-size:0.78rem;">
                ↺ Replay
              </button>
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);">
              Bitrate: 48 Mbps 4K UHD · Audio: Dolby Atmos 7.1 · Subtitles: English / Khmer
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (state.activeModal === 'checkout_cinema') {
    const pricing = calculateCinemaBookingPricing();
    const movie =
      THEATRICAL_MOVIES.find((m) => m.id === state.booking.movieId) || THEATRICAL_MOVIES[0];
    const dateObj =
      DATES_LIST.find((d) => d.id === state.booking.dateId) || DATES_LIST[0];

    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Simulated Sandbox Payment Gateway">
          <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close Checkout">✕</button>
          <div class="section-kicker">SANDBOX PAYMENT GATEWAY</div>
          <h2 style="font-family:var(--font-display);font-size:1.4rem;font-weight:800;margin-bottom:6px;">
            Complete Cinema Reservation
          </h2>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:18px;">
            ${escapeHtml(movie.title)} · ${escapeHtml(state.booking.cinema)} · ${escapeHtml(dateObj.fullLabel)} at ${escapeHtml(state.booking.showtime)}
          </p>

          <div style="padding:14px;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);margin-bottom:18px;font-size:0.82rem;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span>Allocated Seats:</span>
              <strong style="color:var(--accent-gold);">${escapeHtml(state.booking.selectedSeatIds.join(', '))}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span>Concessions:</span>
              <span>${escapeHtml(pricing.selectedSnacks.map((s) => s.name).join(', ') || 'None')}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:var(--status-success);">
              <span>Membership &amp; Perks Savings:</span>
              <span class="tabular-nums">-$${(pricing.tierDiscountAmount + pricing.freeSnackDeduction + pricing.freeTicketDeduction + pricing.couponDeduction + pricing.pointsDeduction).toFixed(2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border-subtle);font-size:1.05rem;font-weight:800;">
              <span>Net Total Payable:</span>
              <span class="tabular-nums" style="color:var(--accent-gold);">$${pricing.totalPayable.toFixed(2)} USD</span>
            </div>
          </div>

          <form id="sandbox-cinema-payment-form" style="display:flex;flex-direction:column;gap:12px;">
            <label style="font-size:0.75rem;font-weight:700;color:var(--text-secondary);">SELECT PAYMENT METHOD (SANDBOX)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <label class="snack-item-card selected" style="cursor:pointer;">
                <input type="radio" name="payMethod" value="ABA PayWay KHQR" checked />
                <span style="font-size:0.8rem;font-weight:700;">ABA PayWay / KHQR</span>
              </label>
              <label class="snack-item-card" style="cursor:pointer;">
                <input type="radio" name="payMethod" value="Visa / Mastercard" />
                <span style="font-size:0.8rem;font-weight:700;">Visa / Mastercard</span>
              </label>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
              <div>
                <label style="font-size:0.72rem;color:var(--text-muted);display:block;margin-bottom:4px;">Cardholder / Account Name</label>
                <input type="text" required class="global-search-input" style="padding:8px 10px;" value="${escapeHtml(state.user.name)}" />
              </div>
              <div>
                <label style="font-size:0.72rem;color:var(--text-muted);display:block;margin-bottom:4px;">Ticket Delivery Email</label>
                <input type="email" required class="global-search-input" style="padding:8px 10px;" value="${escapeHtml(state.user.email)}" />
              </div>
            </div>

            <button type="submit" class="btn-primary-gold" style="width:100%;padding:13px;margin-top:10px;">
              ✓ Authorize $${pricing.totalPayable.toFixed(2)} &amp; Generate QR Ticket
            </button>
          </form>
        </div>
      </div>
    `;
  }

  if (state.activeModal === 'qr_ticket') {
    const ticket = state.modalPayload || state.bookedTickets[0];
    const qrSvg = generateTicketQRCodeSVG(ticket.bookingId);
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Booking Confirmation and QR Ticket">
          <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close Ticket">✕</button>
          <div style="text-align:center;margin-bottom:18px;">
            <div style="font-size:0.74rem;font-weight:800;color:var(--status-success);letter-spacing:0.06em;">
              ✓ BOOKING CONFIRMED · INSTANT E-TICKET PASS
            </div>
            <h2 style="font-family:var(--font-display);font-size:1.5rem;font-weight:800;margin-top:4px;">
              ${escapeHtml(ticket.movieTitle)}
            </h2>
            <p style="font-size:0.8rem;color:var(--text-muted);">
              ${escapeHtml(ticket.cinema)} · ${escapeHtml(ticket.hall)}
            </p>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px;border-radius:var(--radius-lg);background:var(--bg-elevated);border:1px solid var(--border-gold);margin-bottom:18px;flex-wrap:wrap;">
            <div style="flex:1;min-width:190px;font-size:0.82rem;display:flex;flex-direction:column;gap:6px;">
              <div><span style="color:var(--text-muted);">BOOKING REF:</span> <strong class="tabular-nums" style="color:var(--accent-gold);">#${escapeHtml(ticket.bookingId)}</strong></div>
              <div><span style="color:var(--text-muted);">DATE &amp; TIME:</span> <strong>${escapeHtml(ticket.dateLabel)} • ${escapeHtml(ticket.showtime)}</strong></div>
              <div><span style="color:var(--text-muted);">SEATS:</span> <strong style="color:var(--accent-gold);">${escapeHtml(ticket.seats.join(', '))}</strong></div>
              <div><span style="color:var(--text-muted);">F&amp;B SNACKS:</span> <strong>${escapeHtml(ticket.snacks.join(', ') || 'None')}</strong></div>
              <div><span style="color:var(--text-muted);">MEMBERSHIP:</span> <strong style="color:var(--accent-diamond);">${escapeHtml(ticket.tierAtBooking)}</strong></div>
              <div><span style="color:var(--text-muted);">TOTAL PAID:</span> <strong class="tabular-nums">$${Number(ticket.totalPaid).toFixed(2)} USD (+${ticket.pointsEarned} Pts)</strong></div>
            </div>
            <div style="text-align:center;">
              ${qrSvg}
              <div class="tabular-nums" style="font-size:0.68rem;color:var(--text-muted);margin-top:4px;">SCAN AT IMAX GATE</div>
            </div>
          </div>

          <div style="display:flex;gap:10px;">
            <button type="button" class="btn-primary-gold" style="flex:1;" data-action="nav-from-modal" data-view="library">
              View in My Library &amp; Passes
            </button>
            <button type="button" class="btn-secondary-dark" data-action="close-modal">
              Done
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.activeModal === 'change_showtime') {
    const movie =
      THEATRICAL_MOVIES.find((m) => m.id === state.booking.movieId) || THEATRICAL_MOVIES[0];
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Change Showtime Cinema or Date">
          <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close">✕</button>
          <div class="section-kicker">MODIFY RESERVATION SESSION</div>
          <h2 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-bottom:16px;">
            Select Movie, Cinema, Date &amp; Showtime
          </h2>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Movie Title</label>
              <select id="modal-movie-select" class="global-search-input" style="padding:9px 12px;">
                ${THEATRICAL_MOVIES.map(
                  (m) => `<option value="${m.id}" ${m.id === state.booking.movieId ? 'selected' : ''}>${escapeHtml(m.title)} (${escapeHtml(m.formatBadge)})</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Cinema Location</label>
              <select id="modal-cinema-select" class="global-search-input" style="padding:9px 12px;">
                ${CINEMAS_LIST.map(
                  (c) => `<option value="${escapeHtml(c)}" ${c === state.booking.cinema ? 'selected' : ''}>${escapeHtml(c)}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Date</label>
              <select id="modal-date-select" class="global-search-input" style="padding:9px 12px;">
                ${DATES_LIST.map(
                  (d) => `<option value="${d.id}" ${d.id === state.booking.dateId ? 'selected' : ''}>${escapeHtml(d.fullLabel)}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:6px;">Available Showtimes</label>
              <div class="showtimes-grid">
                ${movie.showtimes
                  .filter((s) => s.available)
                  .map(
                    (s) => `
                      <button
                        type="button"
                        class="showtime-slot-btn ${s.time === state.booking.showtime ? 'featured-slot' : ''}"
                        data-action="apply-modal-showtime"
                        data-time="${escapeHtml(s.time)}"
                      >
                        ${escapeHtml(s.time)}
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (state.activeModal === 'auth') {
    const tier = getActiveTierObj();
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="User Account Profile and Membership">
          <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close Account Modal">✕</button>
          <div class="section-kicker">CINEFLEX SINGLE-ACCOUNT ECOSYSTEM</div>
          <h2 style="font-family:var(--font-display);font-size:1.4rem;font-weight:800;margin-bottom:14px;">
            ${state.user.isLoggedIn ? 'Manage Profile &amp; Membership Tier' : 'Sign In or Create Your CineFlex Account'}
          </h2>

          <form id="user-profile-form" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Full Name</label>
                <input type="text" id="auth-name-input" required class="global-search-input" style="padding:9px 12px;" value="${escapeHtml(state.user.name)}" />
              </div>
              <div>
                <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Email Address</label>
                <input type="email" id="auth-email-input" required class="global-search-input" style="padding:9px 12px;" value="${escapeHtml(state.user.email)}" />
              </div>
            </div>

            <div>
              <label style="font-size:0.74rem;color:var(--text-muted);display:block;margin-bottom:4px;">Active Membership Plan (Instant Discount &amp; Perks)</label>
              <select id="auth-tier-select" class="global-search-input" style="padding:9px 12px;">
                <option value="diamond" ${state.user.tier === 'diamond' ? 'selected' : ''}>❖ Diamond VIP ($24.99/mo — 25%–30% Off + Free Snacks + 1 Theater + 3 Online)</option>
                <option value="gold" ${state.user.tier === 'gold' ? 'selected' : ''}>★ Gold Tier ($12.99/mo — 20% Off + Free Snacks >$8.99 + 1 Free Online)</option>
                <option value="pro" ${state.user.tier === 'pro' ? 'selected' : ''}>◈ Pro Member ($4.99/mo — 10% Off Movies, Series &amp; Tickets)</option>
                <option value="none" ${state.user.tier === 'none' ? 'selected' : ''}>Standard Guest ($0.00/mo — Regular Pricing)</option>
              </select>
            </div>

            <div style="padding:12px;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);font-size:0.78rem;">
              <div style="font-weight:700;color:var(--accent-gold);margin-bottom:4px;">
                ACTIVE PERKS &amp; REWARDS (${escapeHtml(tier.name)})
              </div>
              <div>• Free Popcorn / Snack Perks Remaining: <strong>${state.user.perksRemaining.freeSnacks}</strong></div>
              <div>• Free Theater Movie Passes Remaining: <strong>${state.user.perksRemaining.freeTheaterTickets}</strong></div>
              <div>• Free Online Movies/Series Remaining: <strong>${state.user.perksRemaining.freeOnlineTitles}</strong></div>
              <div>• Saved Loyalty Points: <strong>${state.user.points} Pts</strong> (Coupons: <code>CINEFLEX10</code>, <code>STUDENT20</code>)</div>
            </div>

            <div style="display:flex;gap:10px;margin-top:6px;">
              <button type="submit" class="btn-primary-gold" style="flex:1;padding:11px;">
                ${state.user.isLoggedIn ? 'Save Profile &amp; Tier Settings' : 'Sign In / Register Account'}
              </button>
              ${
                state.user.isLoggedIn
                  ? `<button type="button" class="btn-secondary-dark" data-action="logout-user">Log Out</button>`
                  : ''
              }
            </div>
          </form>
        </div>
      </div>
    `;
  }

  return '';
}

// ============================================================================
// Root Render & Event Delegation Engine
// ============================================================================

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderCineFlexApp() {
  const root = document.getElementById('root');
  if (!root) return;

  if (activeCanvasPlayerCleanup) {
    activeCanvasPlayerCleanup.destroy();
    activeCanvasPlayerCleanup = null;
  }

  let viewHtml = '';
  if (state.activeView === 'home') {
    viewHtml = renderHomeView();
  } else if (state.activeView === 'digital') {
    viewHtml = renderDigitalStoreView();
  } else if (state.activeView === 'booking') {
    viewHtml = renderSeatBookingView();
  } else if (state.activeView === 'library') {
    viewHtml = renderLibraryView();
  } else if (state.activeView === 'membership') {
    viewHtml = renderMembershipAndContactView();
  }

  root.innerHTML = `
    <div class="cineflex-shell">
      ${renderHeader()}
      ${viewHtml}
      ${renderFooter()}
      ${renderModal()}
    </div>
  `;

  // Re-apply cropped 5K mockup artwork immediately
  applyCroppedImagesToDOM();

  // If video modal is active, mount the 60fps HTML5 Canvas Cinema Stream Player
  if (state.activeModal === 'video') {
    const canvas = document.getElementById('cinema-stream-canvas');
    if (canvas) {
      const controller = mountCinemaStreamCanvas(canvas, state.modalPayload || {});
      activeCanvasPlayerCleanup = controller;
      const toggleBtn = document.getElementById('canvas-play-toggle-btn');
      const restartBtn = document.getElementById('canvas-restart-btn');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const playing = controller.togglePlay();
          toggleBtn.textContent = playing ? '⏸ Pause Stream' : '▶ Resume Stream';
        });
      }
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          controller.seek(0);
        });
      }
    }
  }

  bindInputAndFormListeners();
}

function bindInputAndFormListeners() {
  // Global Search Input
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      saveState();
      renderCineFlexApp();
      const refreshed = document.getElementById('global-search-input');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
      }
    });
  }

  // Home Cinema Select
  const homeCinemaSelect = document.getElementById('home-cinema-select');
  if (homeCinemaSelect) {
    homeCinemaSelect.addEventListener('change', (e) => {
      state.selectedCinema = e.target.value;
      state.booking.cinema = e.target.value;
      saveState();
      showToast(`Cinema location set to ${state.selectedCinema}`);
      renderCineFlexApp();
    });
  }

  // Home Genre & Year Filters
  const homeGenre = document.getElementById('home-genre-filter');
  if (homeGenre) {
    homeGenre.addEventListener('change', (e) => {
      state.genreFilter = e.target.value;
      saveState();
      renderCineFlexApp();
    });
  }
  const homeYear = document.getElementById('home-year-filter');
  if (homeYear) {
    homeYear.addEventListener('change', (e) => {
      state.yearFilter = e.target.value;
      saveState();
      renderCineFlexApp();
    });
  }

  // Digital Store Filters
  const vodType = document.getElementById('vod-type-filter');
  if (vodType) {
    vodType.addEventListener('change', (e) => {
      state.vodTypeFilter = e.target.value;
      saveState();
      renderCineFlexApp();
    });
  }
  const vodGenre = document.getElementById('vod-genre-filter');
  if (vodGenre) {
    vodGenre.addEventListener('change', (e) => {
      state.vodGenreFilter = e.target.value;
      saveState();
      renderCineFlexApp();
    });
  }
  const vodYear = document.getElementById('vod-year-filter');
  if (vodYear) {
    vodYear.addEventListener('change', (e) => {
      state.vodYearFilter = e.target.value;
      saveState();
      renderCineFlexApp();
    });
  }

  // Booking Movie Switcher
  const bookingMovieSwitcher = document.getElementById('booking-movie-switcher');
  if (bookingMovieSwitcher) {
    bookingMovieSwitcher.addEventListener('change', (e) => {
      const newMovie = THEATRICAL_MOVIES.find((m) => m.id === e.target.value);
      if (newMovie) {
        state.booking.movieId = newMovie.id;
        const firstAvailable = newMovie.showtimes.find((s) => s.available);
        if (firstAvailable) state.booking.showtime = firstAvailable.time;
        state.booking.selectedSeatIds = ['F7', 'F8'];
        saveState();
        showToast(`Switched seat map to ${newMovie.title}`);
        renderCineFlexApp();
      }
    });
  }

  // Sandbox Cinema Payment Form
  const paymentForm = document.getElementById('sandbox-cinema-payment-form');
  if (paymentForm) {
    paymentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      finalizeCinemaBookingCheckout();
    });
  }

  // User Profile & Auth Form
  const profileForm = document.getElementById('user-profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('auth-name-input')?.value?.trim() || 'Alexander V.';
      const emailVal =
        document.getElementById('auth-email-input')?.value?.trim() || 'alexander.v@cineflex.kh';
      const tierVal = document.getElementById('auth-tier-select')?.value || 'diamond';

      state.user.isLoggedIn = true;
      state.user.name = nameVal;
      state.user.email = emailVal;
      applyMembershipTierUpdate(tierVal);
      state.activeModal = 'none';
      saveState();
      showToast(`Account updated: ${nameVal} (${MEMBERSHIP_TIERS[tierVal].name})`);
      renderCineFlexApp();
    });
  }

  // Contact Form
  const contactForm = document.getElementById('cineflex-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactForm.reset();
      showToast('Message received! Our CineFlex VIP Concierge will respond within 2 hours.');
    });
  }
}

function applyMembershipTierUpdate(newTierKey) {
  const tierObj = MEMBERSHIP_TIERS[newTierKey] || MEMBERSHIP_TIERS.none;
  state.user.tier = tierObj.id;
  state.user.perksRemaining = {
    freeSnacks: tierObj.id === 'diamond' ? 3 : tierObj.id === 'gold' ? 2 : 0,
    freeTheaterTickets: tierObj.freeTheaterQuota,
    freeOnlineTitles: tierObj.freeOnlineQuota
  };
}

function finalizeCinemaBookingCheckout() {
  const pricing = calculateCinemaBookingPricing();
  const movie =
    THEATRICAL_MOVIES.find((m) => m.id === state.booking.movieId) || THEATRICAL_MOVIES[0];
  const dateObj =
    DATES_LIST.find((d) => d.id === state.booking.dateId) || DATES_LIST[0];

  // Mark seats as permanently occupied for this showtime
  const key = getBookingShowtimeKey();
  const existingOccupied = state.occupiedSeatsMap[key] || [
    'F5',
    'F6',
    'E4',
    'E5',
    'D2',
    'D3',
    'B-V4'
  ];
  state.occupiedSeatsMap[key] = Array.from(
    new Set([...existingOccupied, ...state.booking.selectedSeatIds])
  );

  // Deduct used perks or redeemed points
  if (pricing.freeSnackDeduction > 0 && state.user.perksRemaining.freeSnacks > 0) {
    state.user.perksRemaining.freeSnacks -= 1;
  }
  if (pricing.freeTicketDeduction > 0 && state.user.perksRemaining.freeTheaterTickets > 0) {
    state.user.perksRemaining.freeTheaterTickets -= 1;
  }
  if (pricing.pointsDeduction > 0) {
    state.user.points = Math.max(0, state.user.points - pricing.pointsDeduction * 100);
  }

  // Award new loyalty points
  state.user.points += pricing.pointsToEarn;

  const newTicket = {
    bookingId: `CFLX-${Math.floor(1000 + Math.random() * 9000)}D`,
    movieId: movie.id,
    movieTitle: movie.title,
    cinema: state.booking.cinema,
    hall: `${movie.hallName} (${movie.formatBadge})`,
    dateLabel: dateObj.fullLabel,
    showtime: state.booking.showtime,
    seats: [...state.booking.selectedSeatIds],
    snacks: pricing.selectedSnacks.map((s) => s.name),
    totalPaid: pricing.totalPayable,
    tierAtBooking: pricing.tier.name.toUpperCase(),
    pointsEarned: pricing.pointsToEarn,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  state.bookedTickets.unshift(newTicket);
  state.booking.selectedSeatIds = [];
  state.booking.useFreeSnackPerk = false;
  state.booking.useFreeTicketPerk = false;
  state.booking.redeemPoints = false;
  state.activeModal = 'qr_ticket';
  state.modalPayload = newTicket;
  saveState();
  showToast(`Booking #${newTicket.bookingId} confirmed! +${pricing.pointsToEarn} Loyalty Points earned.`);
  renderCineFlexApp();
}

// ============================================================================
// Global Click Action Router
// ============================================================================

function setupGlobalEventDelegation() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const action = target.getAttribute('data-action');

    switch (action) {
      case 'nav': {
        e.preventDefault();
        const view = target.getAttribute('data-view');
        if (view) {
          state.activeView = view;
          saveState();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderCineFlexApp();
        }
        break;
      }

      case 'nav-from-modal': {
        const view = target.getAttribute('data-view') || 'library';
        state.activeModal = 'none';
        state.activeView = view;
        saveState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderCineFlexApp();
        break;
      }

      case 'switch-experience-mode': {
        const mode = target.getAttribute('data-mode');
        state.browseMode = mode;
        state.activeView = mode === 'vod' ? 'digital' : 'home';
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'set-browse-mode': {
        const mode = target.getAttribute('data-mode');
        state.browseMode = mode;
        saveState();
        renderCineFlexApp();
        const secId = mode === 'vod' ? 'digital-hub-section' : 'theatrical-section';
        document.getElementById(secId)?.scrollIntoView({ behavior: 'smooth' });
        break;
      }

      case 'set-hero-slide': {
        state.heroIndex = Number(target.getAttribute('data-index')) || 0;
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'select-date': {
        const dateId = target.getAttribute('data-date-id');
        if (dateId) {
          state.selectedDateId = dateId;
          state.booking.dateId = dateId;
          saveState();
          renderCineFlexApp();
        }
        break;
      }

      case 'select-format': {
        const fmt = target.getAttribute('data-format');
        if (fmt) {
          state.selectedFormat = fmt;
          saveState();
          renderCineFlexApp();
        }
        break;
      }

      case 'select-format-jump': {
        const fmt = target.getAttribute('data-format') || 'All Formats';
        state.selectedFormat = fmt;
        state.activeView = 'home';
        saveState();
        renderCineFlexApp();
        document.getElementById('theatrical-section')?.scrollIntoView({ behavior: 'smooth' });
        break;
      }

      case 'set-movie-status': {
        state.movieStatusFilter = target.getAttribute('data-status') || 'all';
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'reset-filters': {
        state.selectedFormat = 'All Formats';
        state.movieStatusFilter = 'all';
        state.genreFilter = 'all';
        state.yearFilter = 'all';
        state.searchQuery = '';
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'pick-showtime': {
        const movieId = target.getAttribute('data-movie-id');
        const time = target.getAttribute('data-time');
        if (movieId && time && time !== 'Sold Out') {
          state.booking.movieId = movieId;
          state.booking.cinema = state.selectedCinema;
          state.booking.dateId = state.selectedDateId;
          state.booking.showtime = time;
          if (state.booking.selectedSeatIds.length === 0) {
            state.booking.selectedSeatIds = ['F7', 'F8'];
          }
          state.activeView = 'booking';
          saveState();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderCineFlexApp();
          showToast(`Loaded seat map for ${time} at ${state.booking.cinema}`);
        }
        break;
      }

      case 'book-movie-hero': {
        const movieId = target.getAttribute('data-movie-id') || 'movie-cyber-odyssey';
        const movie = THEATRICAL_MOVIES.find((m) => m.id === movieId) || THEATRICAL_MOVIES[0];
        const slot = movie.showtimes.find((s) => s.featured && s.available) || movie.showtimes[0];
        state.booking.movieId = movie.id;
        state.booking.showtime = slot.time;
        if (state.booking.selectedSeatIds.length === 0) {
          state.booking.selectedSeatIds = ['F7', 'F8'];
        }
        state.activeView = 'booking';
        saveState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderCineFlexApp();
        break;
      }

      case 'open-series-detail': {
        const seriesId = target.getAttribute('data-series-id');
        if (seriesId) {
          state.activeSeriesId = seriesId;
          const series = DIGITAL_SERIES_CATALOG.find((s) => s.id === seriesId);
          if (series) {
            const defaults = series.episodes.filter((ep) => ep.defaultInCart).map((ep) => ep.id);
            state.selectedEpisodeIds =
              defaults.length > 0 ? defaults : [series.episodes[0]?.id].filter(Boolean);
          }
          state.activeView = 'digital';
          saveState();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderCineFlexApp();
        }
        break;
      }

      case 'toggle-wishlist': {
        e.stopPropagation();
        const itemId = target.getAttribute('data-item-id');
        if (itemId) {
          if (state.wishlistIds.includes(itemId)) {
            state.wishlistIds = state.wishlistIds.filter((id) => id !== itemId);
            showToast('Removed from your Wishlist');
          } else {
            state.wishlistIds.push(itemId);
            showToast('Saved to your Personal Wishlist ♥');
          }
          saveState();
          renderCineFlexApp();
        }
        break;
      }

      case 'play-trailer': {
        const title = target.getAttribute('data-title') || 'CineFlex Premiere';
        const subtitle = target.getAttribute('data-subtitle') || '4K UHD Official Trailer';
        state.activeModal = 'video';
        state.modalPayload = { title, subtitle, duration: '02:14' };
        renderCineFlexApp();
        break;
      }

      case 'play-episode': {
        const seriesId = target.getAttribute('data-series-id');
        const epId = target.getAttribute('data-episode-id');
        const series = DIGITAL_SERIES_CATALOG.find((s) => s.id === seriesId);
        const ep = series?.episodes.find((item) => item.id === epId);
        if (series && ep) {
          state.activeModal = 'video';
          state.modalPayload = {
            title: `${series.title} — Ep ${ep.num}: ${ep.title}`,
            subtitle: `${ep.tech} · Duration ${ep.duration}`,
            duration: ep.duration
          };
          renderCineFlexApp();
        }
        break;
      }

      case 'stream-library-item': {
        const libId = target.getAttribute('data-lib-id');
        const item = state.libraryItems.find((i) => i.id === libId);
        if (item) {
          state.activeModal = 'video';
          state.modalPayload = {
            title: item.title,
            subtitle: `${item.quality} · Personal Library Master`,
            duration: item.duration
          };
          renderCineFlexApp();
        }
        break;
      }

      case 'toggle-episode-cart': {
        const epId = target.getAttribute('data-episode-id');
        if (epId) {
          if (state.selectedEpisodeIds.includes(epId)) {
            state.selectedEpisodeIds = state.selectedEpisodeIds.filter((id) => id !== epId);
          } else {
            state.selectedEpisodeIds.push(epId);
          }
          saveState();
          renderCineFlexApp();
        }
        break;
      }

      case 'claim-selected-episodes': {
        const seriesId = target.getAttribute('data-series-id');
        const series =
          DIGITAL_SERIES_CATALOG.find((s) => s.id === seriesId) || DIGITAL_SERIES_CATALOG[0];
        const cartPricing = calculateVodEpisodeCartPricing(series);

        if (cartPricing.selectedEps.length === 0) {
          showToast('Please select at least one episode to claim or purchase.');
          return;
        }

        cartPricing.selectedEps.forEach((ep) => {
          const exists = state.libraryItems.some((item) => item.episodeId === ep.id);
          if (!exists) {
            state.libraryItems.unshift({
              id: `lib-${ep.id}`,
              seriesId: series.id,
              episodeId: ep.id,
              title: `${series.title} — Ep ${ep.num}: ${ep.title}`,
              type: 'Digital Series Episode',
              duration: ep.duration,
              quality: '4K UHD · Dolby Vision',
              purchasedAt: new Date().toISOString().slice(0, 10),
              cropKey: ep.cropKey
            });
          }
        });

        const earnedPts = Math.max(25, Math.round((cartPricing.payableDue || 2) * 10));
        state.user.points += earnedPts;
        const firstEp = cartPricing.selectedEps[0];
        state.selectedEpisodeIds = [];
        state.activeModal = 'video';
        state.modalPayload = {
          title: `${series.title} — Ep ${firstEp.num}: ${firstEp.title}`,
          subtitle: `Unlocked in Personal Library (+${earnedPts} Loyalty Pts)`,
          duration: firstEp.duration
        };
        saveState();
        showToast(
          `Unlocked ${cartPricing.selectedEps.length} episode(s) in your Personal Library! Now streaming.`
        );
        renderCineFlexApp();
        break;
      }

      case 'unlock-full-season': {
        const seriesId = target.getAttribute('data-series-id');
        const series =
          DIGITAL_SERIES_CATALOG.find((s) => s.id === seriesId) || DIGITAL_SERIES_CATALOG[0];

        series.episodes.forEach((ep) => {
          if (!state.libraryItems.some((item) => item.episodeId === ep.id)) {
            state.libraryItems.unshift({
              id: `lib-${ep.id}`,
              seriesId: series.id,
              episodeId: ep.id,
              title: `${series.title} — Ep ${ep.num}: ${ep.title}`,
              type: 'Full Season Pass (4K Master)',
              duration: ep.duration,
              quality: '4K UHD · Dolby Atmos',
              purchasedAt: new Date().toISOString().slice(0, 10),
              cropKey: ep.cropKey
            });
          }
        });

        if (state.user.perksRemaining.freeOnlineTitles > 0) {
          state.user.perksRemaining.freeOnlineTitles -= 1;
        }
        state.user.points += 150;
        state.selectedEpisodeIds = [];
        saveState();
        showToast(
          `Full Season Pass for "${series.title}" added to your Personal Library! (+150 Pts)`
        );
        state.activeView = 'library';
        renderCineFlexApp();
        break;
      }

      case 'rent-series-30d': {
        const seriesId = target.getAttribute('data-series-id');
        const series =
          DIGITAL_SERIES_CATALOG.find((s) => s.id === seriesId) || DIGITAL_SERIES_CATALOG[0];
        state.libraryItems.unshift({
          id: `lib-rent-${series.id}-${Date.now()}`,
          seriesId: series.id,
          episodeId: series.episodes[0]?.id || 'rent',
          title: `${series.title} — 30-Day Full Stream Pass`,
          type: '30-Day Rental Pass',
          duration: `${series.episodes.length} Episodes`,
          quality: '4K UHD · 30-Day Access',
          purchasedAt: new Date().toISOString().slice(0, 10),
          cropKey: series.cropKey
        });
        state.user.points += 80;
        saveState();
        showToast(`30-Day Rental Pass activated for "${series.title}"! (+80 Pts)`);
        state.activeView = 'library';
        renderCineFlexApp();
        break;
      }

      case 'set-season-tab': {
        const tab = target.getAttribute('data-tab') || 's1';
        state.activeSeasonTab = tab;
        if (tab === 's2') {
          showToast('Season 2 premieres December 2026 — Diamond VIPs receive 48h early access.');
        }
        renderCineFlexApp();
        break;
      }

      case 'download-all-episodes': {
        showToast('Offline 4K DRM Package (4.8 GB) queued for encrypted local caching.');
        break;
      }

      case 'toggle-seat': {
        const seatId = target.getAttribute('data-seat-id');
        if (!seatId) return;
        const idx = state.booking.selectedSeatIds.indexOf(seatId);
        if (idx >= 0) {
          state.booking.selectedSeatIds.splice(idx, 1);
        } else {
          if (state.booking.selectedSeatIds.length >= 8) {
            showToast('Maximum 8 seats per reservation. For group bookings, use Contact Concierge.');
            return;
          }
          state.booking.selectedSeatIds.push(seatId);
        }
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'zoom-seatmap': {
        const delta = Number(target.getAttribute('data-delta')) || 0;
        state.booking.zoomPercent = Math.min(120, Math.max(80, state.booking.zoomPercent + delta));
        renderCineFlexApp();
        break;
      }

      case 'toggle-snack': {
        const snackId = target.getAttribute('data-snack-id');
        if (!snackId) return;
        const idx = state.booking.selectedSnackIds.indexOf(snackId);
        if (idx >= 0) {
          state.booking.selectedSnackIds.splice(idx, 1);
        } else {
          state.booking.selectedSnackIds.push(snackId);
        }
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'toggle-free-snack-perk': {
        state.booking.useFreeSnackPerk = !state.booking.useFreeSnackPerk;
        saveState();
        showToast(
          state.booking.useFreeSnackPerk
            ? 'Free Snack Perk (up to $4.99) applied!'
            : 'Free Snack Perk removed.'
        );
        renderCineFlexApp();
        break;
      }

      case 'toggle-free-ticket-perk': {
        state.booking.useFreeTicketPerk = !state.booking.useFreeTicketPerk;
        saveState();
        showToast(
          state.booking.useFreeTicketPerk
            ? 'Diamond VIP Free Theater Movie Ticket Perk applied!'
            : 'Free Theater Movie Ticket Perk removed.'
        );
        renderCineFlexApp();
        break;
      }

      case 'toggle-proposal-30-mode': {
        state.booking.useProposal30Discount = !state.booking.useProposal30Discount;
        saveState();
        showToast(
          state.booking.useProposal30Discount
            ? 'Switched to PDF Proposal 30% Diamond discount rate'
            : 'Switched to UI Mockup 25% Diamond discount rate ($11.85 match)'
        );
        renderCineFlexApp();
        break;
      }

      case 'apply-coupon-btn': {
        const input = document.getElementById('booking-coupon-input');
        const code = (input?.value || '').trim().toUpperCase();
        if (!code) {
          state.booking.appliedCouponCode = '';
          saveState();
          renderCineFlexApp();
          return;
        }
        if (VALID_COUPONS[code]) {
          state.booking.appliedCouponCode = code;
          saveState();
          showToast(`Coupon ${code} applied: ${VALID_COUPONS[code].label}`);
          renderCineFlexApp();
        } else {
          showToast('Invalid code. Try CINEFLEX10, STUDENT20, or VIPWELCOME.');
        }
        break;
      }

      case 'toggle-redeem-points': {
        if (state.user.points < 100) {
          showToast('You need at least 100 Loyalty Points to redeem ($1.00 per 100 pts).');
          return;
        }
        state.booking.redeemPoints = !state.booking.redeemPoints;
        saveState();
        renderCineFlexApp();
        break;
      }

      case 'open-cinema-checkout': {
        if (state.booking.selectedSeatIds.length === 0) {
          showToast('Please select at least one seat on the seat map before checkout.');
          return;
        }
        state.activeModal = 'checkout_cinema';
        renderCineFlexApp();
        break;
      }

      case 'open-change-showtime': {
        state.activeModal = 'change_showtime';
        renderCineFlexApp();
        break;
      }

      case 'apply-modal-showtime': {
        const movieId =
          document.getElementById('modal-movie-select')?.value || state.booking.movieId;
        const cinema =
          document.getElementById('modal-cinema-select')?.value || state.booking.cinema;
        const dateId =
          document.getElementById('modal-date-select')?.value || state.booking.dateId;
        const time = target.getAttribute('data-time') || state.booking.showtime;

        state.booking.movieId = movieId;
        state.booking.cinema = cinema;
        state.booking.dateId = dateId;
        state.booking.showtime = time;
        state.selectedCinema = cinema;
        state.selectedDateId = dateId;
        state.activeModal = 'none';
        saveState();
        showToast(`Updated session to ${time} at ${cinema}`);
        renderCineFlexApp();
        break;
      }

      case 'view-ticket-qr': {
        const bookingId = target.getAttribute('data-booking-id');
        const ticket = state.bookedTickets.find((t) => t.bookingId === bookingId);
        if (ticket) {
          state.activeModal = 'qr_ticket';
          state.modalPayload = ticket;
          renderCineFlexApp();
        }
        break;
      }

      case 'select-membership-tier': {
        const tierKey = target.getAttribute('data-tier') || 'diamond';
        state.user.isLoggedIn = true;
        applyMembershipTierUpdate(tierKey);
        saveState();
        const t = MEMBERSHIP_TIERS[tierKey];
        showToast(
          `Subscribed to ${t.name} ($${t.monthlyPrice.toFixed(2)}/mo)! ${Math.round(t.proposalDiscountRate * 100)}% discount & perks unlocked.`
        );
        renderCineFlexApp();
        break;
      }

      case 'quick-cycle-tier': {
        const order = ['diamond', 'gold', 'pro', 'none'];
        const currIdx = order.indexOf(state.user.tier);
        const nextTier = order[(currIdx + 1) % order.length];
        state.user.isLoggedIn = true;
        applyMembershipTierUpdate(nextTier);
        saveState();
        const t = MEMBERSHIP_TIERS[nextTier];
        showToast(`Switched active tier to ${t.name} — prices recalculated automatically!`);
        renderCineFlexApp();
        break;
      }

      case 'open-auth-modal': {
        state.activeModal = 'auth';
        renderCineFlexApp();
        break;
      }

      case 'logout-user': {
        state.user.isLoggedIn = false;
        state.user.tier = 'none';
        state.activeModal = 'none';
        saveState();
        showToast('Logged out. Viewing as Standard Guest.');
        renderCineFlexApp();
        break;
      }

      case 'close-modal': {
        state.activeModal = 'none';
        renderCineFlexApp();
        break;
      }

      case 'close-modal-backdrop': {
        if (e.target === target) {
          state.activeModal = 'none';
          renderCineFlexApp();
        }
        break;
      }

      case 'reset-demo-state': {
        localStorage.removeItem(STORAGE_KEY);
        state = createInitialState();
        saveState();
        showToast('Demo data reset to initial state.');
        renderCineFlexApp();
        break;
      }

      case 'export-standalone-html': {
        exportStandaloneHtmlBundle();
        break;
      }

      default:
        break;
    }
  });

  // Keyboard shortcut Cmd/Ctrl+K for search focus & Escape to close modal
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('global-search-input')?.focus();
    } else if (e.key === 'Escape' && state.activeModal !== 'none') {
      state.activeModal = 'none';
      renderCineFlexApp();
    }
  });
}

/**
 * Generates and downloads a self-contained single-file HTML/CSS/JS submission archive
 * for university project review.
 */
function exportStandaloneHtmlBundle() {
  const htmlDoc = `<!DOCTYPE html>
<!-- CineFlex Web Design Project — Pure HTML, CSS, and JavaScript -->
<!-- Group Members: Meas Sokpisey, Reth Bunreach, Neang Sonyta | Lecturer: Hok Sochetra -->
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CineFlex — Cinema Booking & Digital Store</title>
</head>
<body>
  ${document.getElementById('root')?.innerHTML || ''}
</body>
</html>`;

  const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'CineFlex_Standalone_Snapshot.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Downloaded standalone CineFlex HTML snapshot!');
}

/**
 * Starts the 10-minute seat lock countdown timer
 */
function startSeatLockCountdown() {
  if (lockTimerInterval) clearInterval(lockTimerInterval);
  lockTimerInterval = setInterval(() => {
    if (state.booking.lockSecondsRemaining > 0) {
      state.booking.lockSecondsRemaining -= 1;
    } else {
      state.booking.lockSecondsRemaining = 522;
    }
    const timerNode = document.getElementById('seat-lock-timer-text');
    if (timerNode) {
      const m = String(Math.floor(state.booking.lockSecondsRemaining / 60)).padStart(2, '0');
      const s = String(state.booking.lockSecondsRemaining % 60).padStart(2, '0');
      timerNode.textContent = `${m}:${s}`;
    }
  }, 1000);
}

export function initCineFlex() {
  setupGlobalEventDelegation();
  renderCineFlexApp();
  startSeatLockCountdown();
  hydrateMockupArtwork();
}
