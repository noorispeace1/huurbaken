import "dotenv/config";
import crypto from "node:crypto";
import { PrismaClient, type Prisma } from "@prisma/client";

const prisma = new PrismaClient();
const adminEmail = process.env.ADMIN_EMAIL || "admin@gmail.com";
const adminPassword = process.env.ADMIN_PASSWORD || "admin@123";

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto
    .scryptSync(password, salt, 64, {
      N: 16384,
      r: 16,
      p: 1,
      maxmem: 128 * 16384 * 16 * 2,
    })
    .toString("hex");
  return `${salt}:${key}`;
};

const users: Prisma.UserCreateInput[] = [
  {
    id: "user_admin_huurbaken",
    name: "Huurbaken Admin",
    email: adminEmail,
    role: "Admin",
    phone: "+49 30 9018200",
    emailVerified: true,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop",
  },
  {
    id: "user_owner_lukas",
    name: "Lukas Weber",
    email: "lukas.weber@huurbaken.de",
    role: "Owner",
    phone: "+49 89 4120980",
    emailVerified: true,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop",
  },
  {
    id: "user_owner_anna",
    name: "Anna Mueller",
    email: "anna.mueller@huurbaken.de",
    role: "Owner",
    phone: "+49 40 3098120",
    emailVerified: true,
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop",
  },
  {
    id: "user_tenant_sophia",
    name: "Sophia van Dijk",
    email: "sophia.vandijk@huurbaken.de",
    role: "Tenant",
    phone: "+49 69 7890123",
    emailVerified: true,
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&auto=format&fit=crop",
  },
  {
    id: "user_tenant_jonas",
    name: "Jonas Schmidt",
    email: "jonas.schmidt@huurbaken.de",
    role: "Tenant",
    phone: "+49 221 6543210",
    emailVerified: true,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop",
  },
];

const properties: Prisma.PropertyUncheckedCreateInput[] = [
  {
    id: "prop_de_berlin_mitte",
    title: "Berlin Mitte Rented Altbau Apartment Block",
    location: "Mitte, Berlin, Germany",
    propertyType: "apartment",
    rentType: "monthly",
    monthlyRent: 4850,
    propertySize: 3200,
    bedroom: 6,
    bathroom: 4,
    extraFeatures: "4 Rented Units, Long-Term Leases, Courtyard, Energy Class B",
    description:
      "Fully rented historic Altbau residential property in central Berlin Mitte acquired directly from the private landlord with stable multi-year tenant contracts.",
    amenities: ["WiFi", "Security", "Parking", "Lift", "Central Heating"],
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "lukas.weber@huurbaken.de",
    ownerName: "Lukas Weber",
    ownerId: "user_owner_lukas",
    status: "APPROVED",
  },
  {
    id: "prop_de_munich_schwabing",
    title: "Schwabing Multi-Family Residential Building",
    location: "Schwabing, Munich, Germany",
    propertyType: "house",
    rentType: "monthly",
    monthlyRent: 6200,
    propertySize: 3900,
    bedroom: 8,
    bathroom: 5,
    extraFeatures: "6 Leased Flats, Underground Garage, Solar Roof",
    description:
      "Prime residential investment house in Munich Schwabing with 100% occupancy and index-linked rental agreements.",
    amenities: ["Security", "Parking", "Lift", "Air Conditioning"],
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "lukas.weber@huurbaken.de",
    ownerName: "Lukas Weber",
    ownerId: "user_owner_lukas",
    status: "APPROVED",
  },
  {
    id: "prop_de_hamburg_eppendorf",
    title: "Eppendorf Canal-Side Rented Residence",
    location: "Eppendorf, Hamburg, Germany",
    propertyType: "apartment",
    rentType: "monthly",
    monthlyRent: 3400,
    propertySize: 1950,
    bedroom: 4,
    bathroom: 3,
    extraFeatures: "Brick Facade, Renovated 2024, Balcony, Bike Cellar",
    description:
      "Well-maintained rented apartment building near the Alster canal in Hamburg Eppendorf, purchased seamlessly with existing tenants.",
    amenities: ["WiFi", "Security", "Parking", "Lift"],
    imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "anna.mueller@huurbaken.de",
    ownerName: "Anna Mueller",
    ownerId: "user_owner_anna",
    status: "APPROVED",
  },
  {
    id: "prop_de_frankfurt_sachsenhausen",
    title: "Sachsenhausen Executive Corner Building",
    location: "Sachsenhausen, Frankfurt, Germany",
    propertyType: "commercial",
    rentType: "monthly",
    monthlyRent: 7500,
    propertySize: 4400,
    bedroom: 6,
    bathroom: 4,
    extraFeatures: "Mixed-Use Ground Floor, 5 Rented Apartments Above",
    description:
      "Mixed-use residential and retail corner building in Frankfurt Sachsenhausen generating steady monthly rental yield.",
    amenities: ["WiFi", "Security", "Parking", "Air Conditioning", "Lift"],
    imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "anna.mueller@huurbaken.de",
    ownerName: "Anna Mueller",
    ownerId: "user_owner_anna",
    status: "APPROVED",
  },
  {
    id: "prop_de_cologne_ehrenfeld",
    title: "Ehrenfeld Rented Urban Loft House",
    location: "Ehrenfeld, Cologne, Germany",
    propertyType: "studio",
    rentType: "monthly",
    monthlyRent: 2650,
    propertySize: 1450,
    bedroom: 3,
    bathroom: 2,
    extraFeatures: "3 Studio Units, High Ceiling, Courtyard Garden",
    description:
      "Converted urban townhouse divided into three fully leased studio apartments in Cologne Ehrenfeld.",
    amenities: ["WiFi", "Security", "Parking"],
    imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "lukas.weber@huurbaken.de",
    ownerName: "Lukas Weber",
    ownerId: "user_owner_lukas",
    status: "APPROVED",
  },
  {
    id: "prop_de_dusseldorf_oberkassel",
    title: "Oberkassel Rhine-View Rented Townhouse",
    location: "Oberkassel, Dusseldorf, Germany",
    propertyType: "house",
    rentType: "monthly",
    monthlyRent: 4100,
    propertySize: 2450,
    bedroom: 4,
    bathroom: 3,
    extraFeatures: "Private Garden, Heat Pump, Double Garage",
    description:
      "Elegant semi-detached rented family house in Dusseldorf Oberkassel with a verified long-term corporate tenant.",
    amenities: ["Security", "Parking", "Air Conditioning", "Gym"],
    imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "anna.mueller@huurbaken.de",
    ownerName: "Anna Mueller",
    ownerId: "user_owner_anna",
    status: "APPROVED",
  },
  {
    id: "prop_de_stuttgart_west",
    title: "Stuttgart West 5-Unit Apartment Building",
    location: "Stuttgart West, Germany",
    propertyType: "apartment",
    rentType: "monthly",
    monthlyRent: 5100,
    propertySize: 3600,
    bedroom: 7,
    bathroom: 5,
    extraFeatures: "5 Rented Units, Balconies, Modern Boiler",
    description:
      "Solid multi-unit apartment property in Stuttgart West acquired directly without broker commission.",
    amenities: ["WiFi", "Security", "Parking", "Lift"],
    imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "lukas.weber@huurbaken.de",
    ownerName: "Lukas Weber",
    ownerId: "user_owner_lukas",
    status: "APPROVED",
  },
  {
    id: "prop_de_leipzig_zentrum",
    title: "Leipzig Zentrum Restored Heritage Flats",
    location: "Zentrum, Leipzig, Germany",
    propertyType: "apartment",
    rentType: "monthly",
    monthlyRent: 2950,
    propertySize: 2150,
    bedroom: 4,
    bathroom: 3,
    extraFeatures: "Stucco Ceilings, Oak Parquet, 100% Rented",
    description:
      "Restored Gründerzeit residential building in Leipzig Zentrum offering predictable rental income and zero vacancy.",
    amenities: ["WiFi", "Security", "Lift"],
    imageUrl: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "anna.mueller@huurbaken.de",
    ownerName: "Anna Mueller",
    ownerId: "user_owner_anna",
    status: "APPROVED",
  },
  {
    id: "prop_de_heidelberg_altstadt",
    title: "Heidelberg Altstadt Rented Courtyard House",
    location: "Altstadt, Heidelberg, Germany",
    propertyType: "house",
    rentType: "monthly",
    monthlyRent: 3750,
    propertySize: 2200,
    bedroom: 4,
    bathroom: 3,
    extraFeatures: "Historic Facade, Quiet Courtyard, University Quarter",
    description:
      "Charming rented residential building in Heidelberg Altstadt purchased off-market directly from retiring owners.",
    amenities: ["WiFi", "Security", "Parking"],
    imageUrl: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "lukas.weber@huurbaken.de",
    ownerName: "Lukas Weber",
    ownerId: "user_owner_lukas",
    status: "APPROVED",
  },
  {
    id: "prop_de_bremen_schwachhausen",
    title: "Bremen Schwachhausen Twin Residential Villa",
    location: "Schwachhausen, Bremen, Germany",
    propertyType: "house",
    rentType: "monthly",
    monthlyRent: 3100,
    propertySize: 2400,
    bedroom: 5,
    bathroom: 3,
    extraFeatures: "2 Rented Units, Garden Terrace, Carport",
    description:
      "Well-kept rented two-family residential property in Bremen Schwachhausen currently under acquisition review.",
    amenities: ["Security", "Parking"],
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
    ownerEmail: "anna.mueller@huurbaken.de",
    ownerName: "Anna Mueller",
    ownerId: "user_owner_anna",
    status: "PENDING",
  },
];

const bookings: Prisma.BookingUncheckedCreateInput[] = [
  {
    id: "book_de_01",
    propertyId: "prop_de_berlin_mitte",
    propertyTitle: "Berlin Mitte Rented Altbau Apartment Block",
    location: "Mitte, Berlin, Germany",
    monthlyRent: 4850,
    userId: "user_tenant_sophia",
    userName: "Sophia van Dijk",
    email: "sophia.vandijk@huurbaken.de",
    phone: "+49 69 7890123",
    bookingDate: "2026-11-01",
    additionalNotes: "Portfolio unit reservation & due diligence review.",
    transactionId: "cs_test_huurbaken_berlin_01",
    paymentStatus: "PAID",
    status: "APPROVED",
  },
  {
    id: "book_de_02",
    propertyId: "prop_de_hamburg_eppendorf",
    propertyTitle: "Eppendorf Canal-Side Rented Residence",
    location: "Eppendorf, Hamburg, Germany",
    monthlyRent: 3400,
    userId: "user_tenant_jonas",
    userName: "Jonas Schmidt",
    email: "jonas.schmidt@huurbaken.de",
    phone: "+49 221 6543210",
    bookingDate: "2026-11-15",
    additionalNotes: "Long-term corporate tenancy arrangement.",
    transactionId: "cs_test_huurbaken_hamburg_02",
    paymentStatus: "PAID",
    status: "APPROVED",
  },
  {
    id: "book_de_03",
    propertyId: "prop_de_munich_schwabing",
    propertyTitle: "Schwabing Multi-Family Residential Building",
    location: "Schwabing, Munich, Germany",
    monthlyRent: 6200,
    userId: "user_tenant_sophia",
    userName: "Sophia van Dijk",
    email: "sophia.vandijk@huurbaken.de",
    phone: "+49 69 7890123",
    bookingDate: "2026-12-01",
    additionalNotes: "Requesting inspection of rental schedule.",
    transactionId: null,
    paymentStatus: "PENDING",
    status: "PENDING",
  },
  {
    id: "book_de_04",
    propertyId: "prop_de_cologne_ehrenfeld",
    propertyTitle: "Ehrenfeld Rented Urban Loft House",
    location: "Ehrenfeld, Cologne, Germany",
    monthlyRent: 2650,
    userId: "user_tenant_jonas",
    userName: "Jonas Schmidt",
    email: "jonas.schmidt@huurbaken.de",
    phone: "+49 221 6543210",
    bookingDate: "2026-12-04",
    additionalNotes: "Deposit completed online.",
    transactionId: "cs_test_huurbaken_cologne_04",
    paymentStatus: "PAID",
    status: "PENDING",
  },
];

const reviews: Prisma.ReviewUncheckedCreateInput[] = [
  {
    id: "rev_de_01",
    propertyId: "prop_de_berlin_mitte",
    propertyTitle: "Berlin Mitte Rented Altbau Apartment Block",
    userId: "user_owner_lukas",
    userName: "Henrik Becker",
    email: "henrik.becker@example.de",
    rating: 5,
    reviewText:
      "We sold our rented 6-unit building in Berlin Mitte directly to Huurbaken without disturbing our tenants. Transparent valuation and fast notary closing.",
  },
  {
    id: "rev_de_02",
    propertyId: "prop_de_hamburg_eppendorf",
    propertyTitle: "Eppendorf Canal-Side Rented Residence",
    userId: "user_owner_anna",
    userName: "Marleen de Vries",
    email: "marleen.devries@example.nl",
    rating: 5,
    reviewText:
      "Submitted our property details online and received a serious offer within 48 hours. Zero brokerage fees and clear bilingual communication.",
  },
  {
    id: "rev_de_03",
    propertyId: "prop_de_munich_schwabing",
    propertyTitle: "Schwabing Multi-Family Residential Building",
    userId: "user_tenant_sophia",
    userName: "Thomas Wagner",
    email: "thomas.wagner@example.de",
    rating: 5,
    reviewText:
      "Selling an occupied apartment house felt overwhelming until Huurbaken handled every legal and tenant handover detail smoothly.",
  },
  {
    id: "rev_de_04",
    propertyId: "prop_de_frankfurt_sachsenhausen",
    propertyTitle: "Sachsenhausen Executive Corner Building",
    userId: "user_tenant_jonas",
    userName: "Lotte Jansen",
    email: "lotte.jansen@example.nl",
    rating: 4,
    reviewText:
      "Professional team in Frankfurt. They honoured every existing lease agreement and closed on the exact date we agreed upon.",
  },
];

const sellerLeads: Prisma.SellerLeadUncheckedCreateInput[] = [
  {
    id: "lead_de_01",
    ownerName: "Klaus Hoffmann",
    email: "k.hoffmann@example.de",
    phone: "+49 170 4455661",
    propertyType: "apartment_building",
    location: "Kreuzberg, Berlin, Germany",
    unitsCount: 8,
    monthlyRental: 7200,
    askingPrice: 1650000,
    notes: "8 fully rented apartments, built 1912, well maintained. Looking for discreet direct sale.",
    status: "NEW",
  },
  {
    id: "lead_de_02",
    ownerName: "Petra Lindner",
    email: "p.lindner@example.de",
    phone: "+49 171 8899002",
    propertyType: "rented_house",
    location: "Bogenhausen, Munich, Germany",
    unitsCount: 2,
    monthlyRental: 3800,
    askingPrice: 980000,
    notes: "Two-family house with active tenants since 2021. Prefer handover in Q1.",
    status: "CONTACTED",
  },
  {
    id: "lead_de_03",
    ownerName: "Hendrik Bakker",
    email: "h.bakker@example.nl",
    phone: "+49 152 3344558",
    propertyType: "mixed_use",
    location: "Altona, Hamburg, Germany",
    unitsCount: 5,
    monthlyRental: 5400,
    askingPrice: 1240000,
    notes: "4 rented flats + ground floor bakery leased until 2031.",
    status: "OFFER_SENT",
  },
];

const favorites = [
  { userId: "user_tenant_sophia", propertyId: "prop_de_berlin_mitte" },
  { userId: "user_tenant_sophia", propertyId: "prop_de_munich_schwabing" },
  { userId: "user_tenant_jonas", propertyId: "prop_de_hamburg_eppendorf" },
];

const notifications = [
  {
    id: "notif_de_lead_01",
    type: "PROPERTY_ADDED",
    title: "New Owner Sale Inquiry",
    message: 'Klaus Hoffmann (Kreuzberg, Berlin) submitted an apartment building with 8 unit(s) for acquisition review.',
    targetRole: "Admin",
    actorEmail: "k.hoffmann@example.de",
    link: "/dashboard/admin",
    isRead: false,
  },
  {
    id: "notif_de_booking_01",
    type: "BOOKING_CREATED",
    title: "New Tenant Booking",
    message: 'Sophia van Dijk booked "Schwabing Multi-Family Residential Building" (€6200)',
    targetRole: "Admin",
    actorEmail: "sophia.vandijk@huurbaken.de",
    link: "/dashboard/admin/bookings",
    isRead: false,
  },
  {
    id: "notif_de_property_01",
    type: "PROPERTY_ADDED",
    title: "New Home Listed by Owner",
    message: 'Anna Mueller added "Bremen Schwachhausen Twin Residential Villa" in Bremen (€3100/mo)',
    targetRole: "Admin",
    actorEmail: "anna.mueller@huurbaken.de",
    link: "/dashboard/admin/properties",
    isRead: false,
  },
];

async function main() {
  console.log("Seeding Huurbaken PostgreSQL database with German test data...");

  // Remove any legacy non-Huurbaken sample records if present
  await prisma.notification.deleteMany({
    where: {
      id: { in: ["notif_booking_01", "notif_property_01", "notif_property_02"] },
    },
  });
  await prisma.property.deleteMany({
    where: {
      OR: [
        { location: { contains: "Dhaka", mode: "insensitive" } },
        { location: { contains: "Sylhet", mode: "insensitive" } },
        { location: { contains: "Chattogram", mode: "insensitive" } },
        { location: { contains: "Khulna", mode: "insensitive" } },
        { location: { contains: "Bangladesh", mode: "insensitive" } },
      ],
    },
  });
  await prisma.user.deleteMany({
    where: {
      email: {
        in: [
          "admin@rentdesh.com",
          "rafiq.owner@rentdesh.com",
          "nusrat.owner@rentdesh.com",
          "sadia.tenant@rentdesh.com",
          "ariful.tenant@rentdesh.com",
        ],
      },
    },
  });

  const defaultPasswordHash = hashPassword("Huurbaken123!");
  const adminPasswordHash = hashPassword(adminPassword);

  for (const user of users) {
    const isAdmin = user.email === adminEmail;
    const existingByEmail = await prisma.user.findUnique({
      where: { email: user.email },
    });

    const savedUser = existingByEmail
      ? await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            name: user.name,
            role: user.role,
            phone: user.phone,
            image: user.image,
          },
        })
      : await prisma.user.upsert({
          where: { id: user.id as string },
          update: {
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            image: user.image,
          },
          create: user,
        });

    const passwordHash = isAdmin ? adminPasswordHash : defaultPasswordHash;

    await prisma.account.upsert({
      where: {
        providerId_accountId: {
          providerId: "credential",
          accountId: savedUser.id,
        },
      },
      update: isAdmin ? { password: passwordHash } : {},
      create: {
        accountId: savedUser.id,
        providerId: "credential",
        userId: savedUser.id,
        password: passwordHash,
      },
    });
  }

  for (const property of properties) {
    await prisma.property.upsert({
      where: { id: property.id },
      update: property,
      create: property,
    });
  }

  for (const booking of bookings) {
    await prisma.booking.upsert({
      where: { id: booking.id },
      update: booking,
      create: booking,
    });
  }

  for (const review of reviews) {
    await prisma.review.upsert({
      where: { id: review.id },
      update: review,
      create: review,
    });
  }

  for (const lead of sellerLeads) {
    await prisma.sellerLead.upsert({
      where: { id: lead.id },
      update: lead,
      create: lead,
    });
  }

  for (const fav of favorites) {
    await prisma.favorite.upsert({
      where: {
        userId_propertyId: {
          userId: fav.userId,
          propertyId: fav.propertyId,
        },
      },
      update: {},
      create: fav,
    });
  }

  for (const notif of notifications) {
    await prisma.notification.upsert({
      where: { id: notif.id },
      update: notif,
      create: notif,
    });
  }

  console.log(
    `Seeded ${users.length} users, ${properties.length} German properties, ${bookings.length} bookings, ${reviews.length} reviews, ${sellerLeads.length} seller leads, ${favorites.length} favorites, and ${notifications.length} notifications.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
