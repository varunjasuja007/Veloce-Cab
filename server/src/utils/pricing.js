export const CITY_HUBS = [
  { id: 'igi-airport-t3', name: 'Indira Gandhi International Airport · T3', zone: 'New Delhi', coords: { x: 14, y: 24 } },
  { id: 'connaught-place', name: 'Connaught Place', zone: 'Central Delhi', coords: { x: 46, y: 46 } },
  { id: 'india-gate', name: 'India Gate', zone: 'New Delhi', coords: { x: 78, y: 26 } },
  { id: 'cyber-hub', name: 'Cyber Hub', zone: 'Gurugram', coords: { x: 30, y: 74 } },
  { id: 'qutub-minar', name: 'Qutub Minar', zone: 'South Delhi', coords: { x: 64, y: 58 } },
  { id: 'new-delhi-station', name: 'New Delhi Railway Station', zone: 'Paharganj', coords: { x: 52, y: 18 } },
  { id: 'akshardham', name: 'Swaminarayan Akshardham', zone: 'East Delhi', coords: { x: 84, y: 76 } },
];

export const VEHICLE_TIERS = [
  {
    tierId: 'veloce-go',
    name: 'Veloce Go EV',
    tagline: 'Silent electric compact · Smart everyday luxury',
    category: 'compact',
    shareEligible: true,
    baseFare: 90,
    perKmRate: 15,
    etaMinutes: 3,
    features: ['Zero-Emission EV', 'Fast USB-C', 'Climate Control'],
    accentColor: '#10B981',
  },
  {
    tierId: 'executive-sedan',
    name: 'Executive Sedan',
    tagline: 'Nappa leather cabin · Curated for smooth city hops',
    category: 'sedan',
    shareEligible: true,
    baseFare: 140,
    perKmRate: 20,
    etaMinutes: 4,
    features: ['Leather Lounge', 'Acoustic Glass', 'Complimentary Water'],
    accentColor: '#D4AF37',
  },
  {
    tierId: 'luxe-suv',
    name: 'Luxe Flagship SUV',
    tagline: 'Commanding presence · Extra legroom & luggage bay',
    category: 'suv',
    shareEligible: true,
    baseFare: 220,
    perKmRate: 27,
    etaMinutes: 6,
    features: ['Spacious Cabin', '2x Cabin Luggage', 'Wi-Fi 6 Hotspot'],
    accentColor: '#F59E0B',
  },
  {
    tierId: 'veloce-pool-van',
    name: 'Veloce Lounge Van',
    tagline: 'Built for premium shared commutes · Spacious captain cabin',
    category: 'ev-van',
    shareEligible: true,
    baseFare: 180,
    perKmRate: 23,
    etaMinutes: 5,
    features: ['Captain Chairs', 'Up to 58% Split Savings', 'Privacy Screens'],
    accentColor: '#38BDF8',
  },
];

export const DRIVER_ROSTER = [
  {
    name: 'Aarav Sharma',
    rating: 4.97,
    trips: 2480,
    carModel: 'Maruti Suzuki Dzire',
    carColor: 'Pearl White',
    avatarInitials: 'MV',
    plateNumber: 'DL 8C AB 8042',
    phone: '+91 98765 10001',
  },
  {
    name: 'Priya Verma',
    rating: 4.95,
    trips: 1930,
    carModel: 'Hyundai Aura',
    carColor: 'Titan Grey',
    avatarInitials: 'ER',
    plateNumber: 'HR 26 DK 3190',
    phone: '+91 98765 10002',
  },
  {
    name: 'Rohan Mehta',
    rating: 4.99,
    trips: 3150,
    carModel: 'Kia Carens',
    carColor: 'Aurora Black',
    avatarInitials: 'JS',
    plateNumber: 'DL 1C AA 5501',
    phone: '+91 98765 10003',
  },
  {
    name: 'Kabir Singh',
    rating: 4.94,
    trips: 1640,
    carModel: 'Toyota Innova Crysta',
    carColor: 'Aurora Black',
    avatarInitials: 'AM',
    plateNumber: 'HR 55 AX 7724',
    phone: '+91 98765 10004',
  },
];

export function getHubById(hubId) {
  return CITY_HUBS.find((h) => h.id === hubId) || CITY_HUBS[0];
}

export function calculateRouteMetrics(pickupHub, dropoffHub) {
  const dx = (dropoffHub.coords.x - pickupHub.coords.x) * 0.28;
  const dy = (dropoffHub.coords.y - pickupHub.coords.y) * 0.28;
  const rawDistance = Math.sqrt(dx * dx + dy * dy);
  const distanceKm = Math.max(3.2, Number((rawDistance * 1.25).toFixed(1)));
  const durationMin = Math.max(9, Math.round(distanceKm * 2.4 + 4));
  return { distanceKm, durationMin };
}

/** Calculates the full fare for one booked cab. Fare sharing is calculated when riders are confirmed. */
export function calculateFareQuote({ tier, distanceKm }) {
  const soloTotal = Number((tier.baseFare + distanceKm * tier.perKmRate).toFixed(2));
  return {
    soloEquivalentFare: soloTotal,
    totalPayable: soloTotal,
    savingsAmount: 0,
    discountPercent: 0,
  };
}

export function generateCode(prefix = 'VLC') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}
