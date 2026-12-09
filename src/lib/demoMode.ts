import { DEFAULT_ROLE_TEMPLATES } from './rbac';
import type {
  Customer,
  DashboardSummary,
  Hotel,
  HotelReservation,
  PortalBooking,
  PortalCatalogResponse,
  PortalCustomerUser,
  PortalHotelSummary,
  PortalTourPackage,
  StaffSessionUser,
  TourPackage,
} from '../types/erp';

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const DEMO_CUSTOMER: PortalCustomerUser = {
  id: 'demo-customer-001',
  fullName: 'Demo Traveler',
  email: 'traveler@example.test',
  phone: '+251 900 000 000',
  nationality: 'Demo',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const demoTours: PortalTourPackage[] = [
  {
    id: 'demo-tour-lalibela',
    code: 'DEMO-TOUR-001',
    name: 'DEMO — Lalibela Heritage Discovery',
    category: 'Domestic',
    tourType: 'Group',
    durationDays: 4,
    destinations: ['Lalibela', 'Bete Giyorgis'],
    priceUsd: 850,
    priceEtb: 110500,
    groupDiscountPct: 0,
    maxGroupSize: 12,
    active: true,
    highlights: 'DEMO TOUR — synthetic sample itinerary; no real bookings.',
    itinerary: [
      { day: 1, title: 'Arrival', destination: 'Lalibela', activities: 'Demo arrival and orientation', meals: 'Dinner' },
      { day: 2, title: 'Rock-hewn Churches', destination: 'Lalibela', activities: 'Guided heritage visit', meals: 'Breakfast, lunch' },
    ],
  },
  {
    id: 'demo-tour-simien',
    code: 'DEMO-TOUR-002',
    name: 'DEMO — Simien Mountains Preview',
    category: 'Domestic',
    tourType: 'Individual',
    durationDays: 3,
    destinations: ['Simien Mountains', 'Gondar'],
    priceUsd: 720,
    priceEtb: 93600,
    groupDiscountPct: 0,
    maxGroupSize: 8,
    active: true,
    highlights: 'DEMO TOUR — synthetic sample itinerary; no real bookings.',
    itinerary: [
      { day: 1, title: 'Gondar Welcome', destination: 'Gondar', activities: 'Demo city orientation', meals: 'Dinner' },
      { day: 2, title: 'Mountain Viewpoints', destination: 'Simien Mountains', activities: 'Guided scenic drive', meals: 'Breakfast, lunch' },
    ],
  },
];

const demoHotels: PortalHotelSummary[] = [
  {
    id: 'demo-hotel-addis',
    name: 'Demo Addis Garden Hotel',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    stars: 4,
    availableRooms: 12,
    standardRateEtb: 14500,
  },
  {
    id: 'demo-hotel-lalibela',
    name: 'Demo Lalibela View Lodge',
    city: 'Lalibela',
    country: 'Ethiopia',
    stars: 3,
    availableRooms: 6,
    standardRateEtb: 9200,
  },
];

export const DEMO_PORTAL_CATALOG: PortalCatalogResponse = {
  usdToEtbRate: 130,
  packages: demoTours,
  hotels: demoHotels,
  vehicles: [
    {
      id: 'demo-vehicle-001',
      model: 'Demo Land Cruiser',
      vehicleType: '4x4 Land Cruiser',
      capacity: 6,
      status: 'Available',
      dailyRateEtb: 7800,
      transmission: 'Automatic',
      withDriver: true,
    },
  ],
  flightsCatalog: [
    {
      id: 'demo-flight-001',
      airline: 'Demo Ethiopian Airlines',
      flightNumber: 'DEMO 101',
      origin: 'Addis Ababa',
      destination: 'Lalibela',
      departureTime: '09:00',
      arrivalTime: '10:15',
      duration: '1h 15m',
      economyEtb: 12500,
      businessEtb: 21000,
      frequency: 'Daily',
    },
  ],
};

export const DEMO_BOOKINGS: PortalBooking[] = [
  {
    id: 'demo-booking-001',
    bookingCode: 'DEMO-BOOK-001',
    customerAccountId: DEMO_CUSTOMER.id,
    customerName: DEMO_CUSTOMER.fullName,
    customerEmail: DEMO_CUSTOMER.email,
    customerPhone: DEMO_CUSTOMER.phone,
    serviceType: 'tour',
    itemId: demoTours[0].id,
    title: demoTours[0].name,
    subtitle: 'DEMO BOOKING — sample data only',
    startDate: '2026-12-18',
    endDate: '2026-12-21',
    quantity: 2,
    unitLabel: 'travelers',
    totalEtb: 221000,
    notes: 'Synthetic demonstration booking.',
    status: 'Confirmed',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEMO_ERP_CUSTOMERS: Customer[] = [
  {
    id: DEMO_CUSTOMER.id,
    fullName: DEMO_CUSTOMER.fullName,
    email: DEMO_CUSTOMER.email,
    phone: DEMO_CUSTOMER.phone,
    nationality: DEMO_CUSTOMER.nationality,
    passportNumber: 'DEMO-PASSPORT-001',
    customerType: 'Individual',
    leadSource: 'Website',
    leadStatus: 'Qualified',
    opportunityTitle: 'DEMO — Lalibela Heritage Discovery',
    opportunityValue: 1700,
    probability: 60,
    followUpDate: '2026-12-01',
    assignedAgent: 'Demo Agent',
    notes: 'DEMO DATA — synthetic customer record.',
    communications: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEMO_ERP_PACKAGES: TourPackage[] = demoTours.map(({ priceEtb: _priceEtb, ...pkg }) => pkg);

export const DEMO_ERP_HOTELS: Hotel[] = demoHotels.map((hotel) => ({
  id: hotel.id,
  name: hotel.name,
  city: hotel.city,
  country: hotel.country,
  stars: hotel.stars,
  totalRooms: hotel.availableRooms + 8,
  availableRooms: hotel.availableRooms,
  standardRateUsd: Math.round(hotel.standardRateEtb / 130),
  contactPhone: '+251 900 000 000',
  contactEmail: 'demo-hotel@example.test',
}));

export const DEMO_HOTEL_RESERVATIONS: HotelReservation[] = [
  {
    id: 'demo-hotel-reservation-001',
    reservationCode: 'DEMO-HOTEL-001',
    hotelId: demoHotels[0].id,
    hotelName: demoHotels[0].name,
    guestName: DEMO_CUSTOMER.fullName,
    roomType: 'Standard',
    roomsCount: 1,
    checkInDate: '2026-12-18',
    checkOutDate: '2026-12-20',
    nights: 2,
    nightlyRateUsd: 112,
    totalUsd: 224,
    paidUsd: 0,
    checkStatus: 'Confirmed',
    paymentStatus: 'Unpaid',
  },
];

export const DEMO_STAFF_USER: StaffSessionUser = {
  id: 'demo-admin-001',
  employeeCode: 'DEMO-ADMIN',
  fullName: 'Demo Administrator',
  role: 'System Admin',
  branch: 'Demo Addis Ababa',
  email: 'admin@example.test',
  accessStatus: 'Active',
  permissions: DEFAULT_ROLE_TEMPLATES[0].permissions,
};

export const DEMO_DASHBOARD: DashboardSummary = {
  totalBookings: 1,
  totalRevenueUsd: 850,
  totalExpensesUsd: 420,
  netProfitUsd: 430,
  outstandingPaymentsUsd: 224,
  taxLiabilityUsd: 0,
  activeToursCount: 1,
  customersStats: { total: 1, qualifiedLeads: 1, individual: 1, corporate: 0, group: 0 },
  flightStats: { total: 0, ticketed: 0, reserved: 0, cancelledOrRefunded: 0, totalFareUsd: 0 },
  hotelStats: { totalReservations: 1, checkedIn: 0, availableRooms: 18, totalRooms: 34, outstandingHotelUsd: 224 },
  expenseBreakdown: { supplierBillsUsd: 180, fleetUsd: 90, payrollUsd: 100, operatingUsd: 50 },
  tourProfitability: [
    {
      packageName: 'DEMO — Lalibela Heritage Discovery',
      category: 'DEMO',
      bookings: 1,
      revenueUsd: 850,
      estimatedCostUsd: 420,
      profitUsd: 430,
      marginPct: 50.6,
    },
  ],
  groupInformations: [],
};

export function createDemoBooking(data: Partial<PortalBooking>): PortalBooking {
  const booking: PortalBooking = {
    id: `demo-booking-${Date.now()}`,
    bookingCode: `DEMO-${Date.now()}`,
    customerAccountId: DEMO_CUSTOMER.id,
    customerName: DEMO_CUSTOMER.fullName,
    customerEmail: DEMO_CUSTOMER.email,
    customerPhone: DEMO_CUSTOMER.phone,
    serviceType: 'tour',
    itemId: '',
    title: 'Demo travel booking',
    subtitle: 'DEMO BOOKING — sample data only',
    startDate: new Date().toISOString().slice(0, 10),
    quantity: 1,
    unitLabel: 'travelers',
    totalEtb: 0,
    status: 'Pending Confirmation',
    createdAt: new Date().toISOString(),
    ...data,
  };
  return booking;
}
