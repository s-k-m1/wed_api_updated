const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  await prisma.seatingAssignment.deleteMany();
  await prisma.seatingTable.deleteMany();
  await prisma.rSVP.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.invitationTemplate.deleteMany();
  await prisma.vendorReview.deleteMany();
  await prisma.clientPortal.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.task.deleteMany();
  await prisma.weddingVendor.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.couple.deleteMany();
  await prisma.wedding.deleteMany();
  await prisma.bookingRequest.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('admin@123', 12);

  // ── USERS ───────────────────────────────────────────────────────
  const admin = await prisma.user.create({ data: { fullName: 'System Admin', email: 'admin@wedplan.local', phone: '9800000000', password, role: 'ADMIN' } });
  const planner = await prisma.user.create({ data: { fullName: 'Senior Planner', email: 'planner@wedplan.local', phone: '9800000001', password, role: 'PLANNER' } });
  const user1 = await prisma.user.create({ data: { fullName: 'User One', email: 'user1@wedplan.local', phone: '9800000002', password, role: 'CLIENT', plannerId: planner.id } });
  const user2 = await prisma.user.create({ data: { fullName: 'User Two', email: 'user2@wedplan.local', phone: '9800000003', password, role: 'CLIENT', plannerId: planner.id } });
  const user3 = await prisma.user.create({ data: { fullName: 'User Three', email: 'user3@wedplan.local', phone: '9800000004', password, role: 'CLIENT', plannerId: planner.id } });
  const user4 = await prisma.user.create({ data: { fullName: 'User Four', email: 'user4@wedplan.local', phone: '9800000005', password, role: 'CLIENT', plannerId: planner.id } });
  const user5 = await prisma.user.create({ data: { fullName: 'User Five', email: 'user5@wedplan.local', phone: '9800000006', password, role: 'CLIENT', plannerId: planner.id } });
  const allUsers = [admin, planner, user1, user2, user3, user4, user5];
  const allClients = [user1, user2, user3, user4, user5];
  const allPlanners = [planner];

  // ── VENUES ──────────────────────────────────────────────────────
  // 17 venues (first 7 preserved for existing wedding references).
  // `location` is a clean city name so venue-wise service matching works.
  // `priceRange` holds a numeric fixed rate (parsed by the frontend).
  // `approvalStatus: APPROVED` is required for listPublic to return them.
  const venues = await Promise.all([
    prisma.venue.create({ data: { venueName: 'Royal Garden Banquet', address: 'Lalitpur', location: 'Kathmandu', capacity: 500, priceRange: '300000', contactPerson: 'Rajendra Shrestha', contactPhone: '9811111111', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80', notes: 'Premium banquet hall with garden views' } }),
    prisma.venue.create({ data: { venueName: 'Himalayan Palace', address: 'Pokhara-6', location: 'Pokhara', capacity: 300, priceRange: '250000', contactPerson: 'Gita Thapa', contactPhone: '9811111112', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80', notes: 'Palace-style venue with mountain backdrop' } }),
    prisma.venue.create({ data: { venueName: 'Garden of Dreams', address: 'Kathmandu', location: 'Kathmandu', capacity: 200, priceRange: '200000', contactPerson: 'Suman Rai', contactPhone: '9811111113', availabilityStatus: 'BOOKED', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80', notes: 'Intimate garden venue with neo-classical architecture' } }),
    prisma.venue.create({ data: { venueName: 'Mountain View Resort', address: 'Nagarkot', location: 'Bhaktapur', capacity: 400, priceRange: '500000', contactPerson: 'Kiran Basnet', contactPhone: '9811111114', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=1200&q=80', notes: 'Resort with panoramic Himalayan views' } }),
    prisma.venue.create({ data: { venueName: 'Temple Garden Hall', address: 'Patan Durbar Square', location: 'Lalitpur', capacity: 350, priceRange: '300000', contactPerson: 'Deepak Joshi', contactPhone: '9811111115', availabilityStatus: 'BUSY', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80', notes: 'Heritage venue near Durbar Square' } }),
    prisma.venue.create({ data: { venueName: 'Snowland Banquet', address: 'Thamel, Kathmandu', location: 'Kathmandu', capacity: 600, priceRange: '600000', contactPerson: 'Sagar Shrestha', contactPhone: '9811111116', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80', notes: 'Large banquet hall in central Kathmandu' } }),
    prisma.venue.create({ data: { venueName: 'Lakeside Resort', address: 'Phewa Lake, Pokhara', location: 'Pokhara', capacity: 250, priceRange: '300000', contactPerson: 'Manisha Gurung', contactPhone: '9811111117', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?auto=format&fit=crop&w=1200&q=80', notes: 'Beautiful lakeside venue' } }),
    prisma.venue.create({ data: { venueName: 'Heritage Durbar Pavilion', address: 'Bhaktapur Durbar Square', location: 'Bhaktapur', capacity: 300, priceRange: '350000', contactPerson: 'Nabin Maharjan', contactPhone: '9811111121', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80', notes: 'Heritage courtyard venue' } }),
    prisma.venue.create({ data: { venueName: 'City Center Banquet', address: 'New Road, Kathmandu', location: 'Kathmandu', capacity: 450, priceRange: '450000', contactPerson: 'Amit Shrestha', contactPhone: '9811111122', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80', notes: 'Modern banquet in the city center' } }),
    prisma.venue.create({ data: { venueName: 'Green Valley Manor', address: 'Baneshwor, Kathmandu', location: 'Kathmandu', capacity: 350, priceRange: '400000', contactPerson: 'Sarita Gurung', contactPhone: '9811111123', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80', notes: 'Elegant manor with lawn' } }),
    prisma.venue.create({ data: { venueName: 'Lalitpur Grand', address: 'Jawalakhel, Lalitpur', location: 'Lalitpur', capacity: 400, priceRange: '425000', contactPerson: 'Bikash Shrestha', contactPhone: '9811111124', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80', notes: 'Grand hall with spacious parking' } }),
    prisma.venue.create({ data: { venueName: 'Patan Lawn & Hall', address: 'Kupondole, Lalitpur', location: 'Lalitpur', capacity: 275, priceRange: '325000', contactPerson: 'Menuka Tamang', contactPhone: '9811111125', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80', notes: 'Lawn plus indoor hall' } }),
    prisma.venue.create({ data: { venueName: 'Fewa Lake Palace', address: 'Lakeside, Pokhara', location: 'Pokhara', capacity: 320, priceRange: '475000', contactPerson: 'Bishal Thapa', contactPhone: '9811111126', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=1200&q=80', notes: 'Lakeside palace venue' } }),
    prisma.venue.create({ data: { venueName: 'Pokhara Heights', address: 'Sarangkot, Pokhara', location: 'Pokhara', capacity: 220, priceRange: '375000', contactPerson: 'Kamala Gurung', contactPhone: '9811111127', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80', notes: 'Hilltop venue with lake views' } }),
    prisma.venue.create({ data: { venueName: 'Bhaktapur Cultural House', address: 'Suryabinayak, Bhaktapur', location: 'Bhaktapur', capacity: 260, priceRange: '300000', contactPerson: 'Gopal Prajapati', contactPhone: '9811111128', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80', notes: 'Cultural themed venue' } }),
    prisma.venue.create({ data: { venueName: 'Chitwan Jungle Resort', address: 'Sauraha, Chitwan', location: 'Chitwan', capacity: 300, priceRange: '350000', contactPerson: 'Ramesh Chaudhary', contactPhone: '9811111129', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=1200&q=80', notes: 'Resort venue near the jungle' } }),
    prisma.venue.create({ data: { venueName: 'Capital Rooftop', address: 'Lazimpat, Kathmandu', location: 'Kathmandu', capacity: 180, priceRange: '275000', contactPerson: 'Nisha Shah', contactPhone: '9811111130', availabilityStatus: 'AVAILABLE', approvalStatus: 'APPROVED', gallery: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80', notes: 'Intimate rooftop venue' } }),
  ]);

  // ── VENDORS ─────────────────────────────────────────────────────
  // approvalStatus: APPROVED is required for listPublic to return them.
  const vendors = await Promise.all([
    prisma.vendor.create({ data: { vendorName: 'Himalayan Photography', category: 'Photography', phone: '9844444441', email: 'himalayan.photo@example.com', website: 'https://himalayanphoto.com', address: 'Kathmandu', startingPrice: 75000, averageRating: 4.7, responseTime: 'Within 4 hours', approvalStatus: 'APPROVED', notes: 'Award-winning wedding photographers' } }),
    prisma.vendor.create({ data: { vendorName: 'Nepal Event Decor', category: 'Decoration', phone: '9844444442', email: 'decor@example.com', website: 'https://nepaleventdecor.com', address: 'Lalitpur', startingPrice: 100000, averageRating: 4.5, responseTime: 'Within 6 hours', approvalStatus: 'APPROVED', notes: 'Specializes in floral and themed decor' } }),
    prisma.vendor.create({ data: { vendorName: 'Kathmandu Catering', category: 'Catering', phone: '9844444443', email: 'catering@example.com', website: 'https://ktmcatering.com', address: 'Kathmandu', startingPrice: 150000, averageRating: 4.8, responseTime: 'Within 3 hours', approvalStatus: 'APPROVED', notes: 'Multi-cuisine catering service' } }),
    prisma.vendor.create({ data: { vendorName: 'Melody Band Nepal', category: 'Music & Entertainment', phone: '9844444444', email: 'melody@example.com', website: 'https://melodyband.com', address: 'Pokhara', startingPrice: 50000, averageRating: 4.3, responseTime: 'Within 1 day', approvalStatus: 'APPROVED', notes: 'Live band and DJ services' } }),
    prisma.vendor.create({ data: { vendorName: 'Radiance Makeup & Hair', category: 'Beauty & Spa', phone: '9844444445', email: 'radiance@example.com', website: 'https://radiancebeauty.com', address: 'Kathmandu', startingPrice: 25000, averageRating: 4.9, responseTime: 'Within 2 hours', approvalStatus: 'APPROVED', notes: 'Bridal makeup specialists' } }),
    prisma.vendor.create({ data: { vendorName: 'Patan Jewelers', category: 'Jewelry', phone: '9844444446', email: 'jewel@example.com', website: 'https://patanjewelers.com', address: 'Lalitpur', startingPrice: 50000, averageRating: 4.6, responseTime: 'Within 1 day', approvalStatus: 'APPROVED', notes: 'Custom wedding jewelry designs' } }),
    prisma.vendor.create({ data: { vendorName: 'Everest Transport', category: 'Transportation', phone: '9844444447', email: 'transport@example.com', website: 'https://everesttrans.com', address: 'Kathmandu', startingPrice: 30000, averageRating: 4.2, responseTime: 'Within 6 hours', approvalStatus: 'APPROVED', notes: 'Wedding fleet and shuttle services' } }),
    prisma.vendor.create({ data: { vendorName: 'Bridal Couture Nepal', category: 'Wedding Attire', phone: '9844444448', email: 'attire@example.com', website: 'https://bridalcouture.com', address: 'Kathmandu', startingPrice: 80000, averageRating: 4.4, responseTime: 'Within 1 day', approvalStatus: 'APPROVED', notes: 'Designer wedding dresses and sherwanis' } }),
    prisma.vendor.create({ data: { vendorName: 'Festival Lights', category: 'Lighting & Sound', phone: '9844444449', email: 'lights@example.com', address: 'Kathmandu', startingPrice: 40000, averageRating: 4.1, responseTime: 'Within 1 day', approvalStatus: 'APPROVED' } }),
    prisma.vendor.create({ data: { vendorName: 'Nepal Sweets & Confectionery', category: 'Catering', phone: '9844444450', email: 'sweets@example.com', address: 'Kathmandu', startingPrice: 30000, averageRating: 4.5, responseTime: 'Within 4 hours', approvalStatus: 'APPROVED' } }),
    prisma.vendor.create({ data: { vendorName: 'Panoramic Drone Services', category: 'Photography', phone: '9844444451', email: 'drone@example.com', address: 'Kathmandu', startingPrice: 35000, averageRating: 4.8, responseTime: 'Within 2 hours', approvalStatus: 'APPROVED' } }),
    prisma.vendor.create({ data: { vendorName: 'Sacred Mantra Pandits', category: 'Priest & Rituals', phone: '9844444452', email: 'pandit@example.com', address: 'Kathmandu', startingPrice: 15000, averageRating: 4.9, responseTime: 'Within 1 day', approvalStatus: 'APPROVED' } }),
  ]);

  // Extra vendors per city so every venue has services to bundle
  // (venue-wise suggestions match on the shared city name).
  const CITY_SERVICES = {
    Kathmandu: [
      ['Royal Kathmandu Catering', 'Catering', 160000, 4.8],
      ['Capital Photography', 'Photography', 80000, 4.7],
      ['Metro Makeup Artist', 'Beauty & Spa', 26000, 4.9],
      ['Urban Decor Nepal', 'Decoration', 110000, 4.5],
      ['Valley Beats DJ', 'Music & Entertainment', 55000, 4.3],
      ['Capital Wedding Attire', 'Wedding Attire', 85000, 4.4],
      ['Heritage Jewels', 'Jewelry', 52000, 4.6],
      ['City Fleet Transport', 'Transportation', 32000, 4.2],
      ['Celebration Cakes', 'Cakes & Sweets', 32000, 4.5],
      ['Stage Lights Nepal', 'Lighting & Sound', 42000, 4.1],
      ['Traditional Pandit Sewa', 'Priest & Rituals', 16000, 4.9],
    ],
    Lalitpur: [
      ['Patan Catering Co.', 'Catering', 155000, 4.7],
      ['Lalitpur Lens', 'Photography', 78000, 4.6],
      ['Garden Beauty Studio', 'Beauty & Spa', 24000, 4.8],
      ['Patan Decor', 'Decoration', 105000, 4.4],
      ['Lalitpur Live Band', 'Music & Entertainment', 52000, 4.2],
      ['Lalitpur Couture', 'Wedding Attire', 82000, 4.3],
      ['Patan Gold House', 'Jewelry', 50000, 4.5],
      ['Lalitpur Rides', 'Transportation', 0, 4.1],
      ['Sweet Bites Lalitpur', 'Cakes & Sweets', 30000, 4.4],
      ['Sound & Light Pro', 'Lighting & Sound', 40000, 4.0],
      ['Ritual Priests Lalitpur', 'Priest & Rituals', 15000, 4.8],
    ],
    Bhaktapur: [
      ['Bhaktapur Feast', 'Catering', 150000, 4.6],
      ['Bhaktapur Frames', 'Photography', 72000, 4.5],
      ['Bhaktapur Beauty', 'Beauty & Spa', 23000, 4.7],
      ['Heritage Decor', 'Decoration', 100000, 4.3],
      ['Newari Beats', 'Music & Entertainment', 48000, 4.1],
      ['Bhaktapur Jewelers', 'Jewelry', 48000, 4.4],
      ['Bhaktapur Travels', 'Transportation', 28000, 4.0],
      ['Bhaktapur Sweets', 'Cakes & Sweets', 28000, 4.3],
      ['Cultural Lights', 'Lighting & Sound', 38000, 4.0],
      ['Bhaktapur Pandit', 'Priest & Rituals', 14000, 4.7],
    ],
    Pokhara: [
      ['Fewa Catering', 'Catering', 165000, 4.8],
      ['Pokhara Photography', 'Photography', 82000, 4.7],
      ['Lakeside Makeup', 'Beauty & Spa', 27000, 4.8],
      ['Lakeside Decor', 'Decoration', 108000, 4.5],
      ['Pokhara Sound', 'Music & Entertainment', 56000, 4.3],
      ['Pokhara Attire', 'Wedding Attire', 80000, 4.4],
      ['Pokhara Jewels', 'Jewelry', 51000, 4.5],
      ['Pokhara Rides', 'Transportation', 31000, 4.2],
      ['Pokhara Cakes', 'Cakes & Sweets', 31000, 4.4],
      ['Pokhara Lights', 'Lighting & Sound', 41000, 4.1],
      ['Pokhara Priests', 'Priest & Rituals', 15500, 4.8],
    ],
    Chitwan: [
      ['Chitwan Catering', 'Catering', 140000, 4.6],
      ['Chitwan Studio', 'Photography', 70000, 4.5],
      ['Chitwan Beauty', 'Beauty & Spa', 22000, 4.6],
      ['Jungle Decor', 'Decoration', 95000, 4.2],
      ['Chitwan Beats', 'Music & Entertainment', 45000, 4.0],
      ['Chitwan Couture', 'Wedding Attire', 78000, 4.3],
      ['Chitwan Jewels', 'Jewelry', 47000, 4.3],
      ['Chitwan Travels', 'Transportation', 27000, 3.9],
      ['Chitwan Sweets', 'Cakes & Sweets', 27000, 4.2],
      ['Chitwan Lights', 'Lighting & Sound', 37000, 3.9],
      ['Chitwan Priests', 'Priest & Rituals', 13500, 4.6],
    ],
  };
  let svcCounter = 0;
  for (const [city, list] of Object.entries(CITY_SERVICES)) {
    for (const [name, category, price, rating] of list) {
      svcCounter += 1;
      const v = await prisma.vendor.create({
        data: {
          vendorName: name,
          category,
          phone: `980000${String(1000 + svcCounter).slice(-4)}`,
          email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}${svcCounter}@example.com`,
          address: city,
          startingPrice: price,
          averageRating: rating,
          responseTime: 'Within 1 day',
          approvalStatus: 'APPROVED',
          notes: `${category} service in ${city}`,
        },
      });
      vendors.push(v);
    }
  }

  // ── WEDDINGS with Couples & Budgets ─────────────────────────────
  const now = new Date();
  const day = (n) => new Date(now.getTime() + n * 86400000);

  const wedding1 = await prisma.wedding.create({ data: { title: 'Aarav & Anjana Wedding', weddingDate: day(60), theme: 'Classic Nepali Floral', expectedGuest: 250, plannerId: planner.id, clientId: user1.id, venueId: venues[0].id, progressPercentage: 45, status: 'CONFIRMED', notes: 'Traditional ceremony followed by grand reception' } });
  await prisma.couple.create({ data: { weddingId: wedding1.id, groomName: 'Aarav Sharma', groomPhone: '9822222221', groomEmail: 'aarav@example.com', brideName: 'Anjana Shrestha', bridePhone: '9822222222', brideEmail: 'anjana@example.com', weddingPreference: 'Traditional ceremony with modern reception, red and gold theme' } });
  await prisma.budget.create({ data: { weddingId: wedding1.id, totalBudget: 2500000, spentAmount: 850000, remainingBudget: 1650000 } });

  const wedding2 = await prisma.wedding.create({ data: { title: 'Prabin & Anisha Wedding', weddingDate: day(90), theme: 'Modern Minimalist', expectedGuest: 180, plannerId: planner.id, clientId: user2.id, venueId: venues[1].id, progressPercentage: 20, status: 'PLANNING', notes: 'Intimate wedding with close family and friends' } });
  await prisma.couple.create({ data: { weddingId: wedding2.id, groomName: 'Prabin Maharjan', groomPhone: '9822222223', groomEmail: 'prabin@example.com', brideName: 'Anisha Shrestha', bridePhone: '9822222224', brideEmail: 'anisha@example.com', weddingPreference: 'Simple elegant white-themed wedding' } });
  await prisma.budget.create({ data: { weddingId: wedding2.id, totalBudget: 1200000, spentAmount: 200000, remainingBudget: 1000000 } });

  const wedding3 = await prisma.wedding.create({ data: { title: 'Roshan & Nisha Wedding', weddingDate: day(30), theme: 'Rustic Garden', expectedGuest: 300, plannerId: planner.id, clientId: user3.id, venueId: venues[2].id, progressPercentage: 70, status: 'CONFIRMED', notes: 'Outdoor garden wedding with evening reception' } });
  await prisma.couple.create({ data: { weddingId: wedding3.id, groomName: 'Roshan Karki', groomPhone: '9822222225', groomEmail: 'roshan@example.com', brideName: 'Nisha Gurung', bridePhone: '9822222226', brideEmail: 'nisha@example.com', weddingPreference: 'Garden ceremony with fairy lights, pastel colors' } });
  await prisma.budget.create({ data: { weddingId: wedding3.id, totalBudget: 3500000, spentAmount: 2100000, remainingBudget: 1400000 } });

  const wedding4 = await prisma.wedding.create({ data: { title: 'Deepak & Sunita Wedding', weddingDate: day(120), theme: 'Royal Heritage', expectedGuest: 400, plannerId: planner.id, clientId: user4.id, venueId: venues[4].id, progressPercentage: 10, status: 'PLANNING', notes: 'Grand royal themed wedding with traditional rituals' } });
  await prisma.couple.create({ data: { weddingId: wedding4.id, groomName: 'Deepak Joshi', groomPhone: '9822222227', groomEmail: 'deepak@example.com', brideName: 'Sunita Adhikari', bridePhone: '9822222228', brideEmail: 'sunita@example.com', weddingPreference: 'Grand royal themed wedding with traditional rituals' } });
  await prisma.budget.create({ data: { weddingId: wedding4.id, totalBudget: 5000000, spentAmount: 0, remainingBudget: 5000000 } });

  const wedding5 = await prisma.wedding.create({ data: { title: 'Bikram & Pooja Wedding', weddingDate: day(-30), theme: 'Classic Nepali', expectedGuest: 350, plannerId: planner.id, clientId: user4.id, venueId: venues[3].id, progressPercentage: 100, status: 'COMPLETED', notes: 'Successfully completed wedding' } });
  await prisma.couple.create({ data: { weddingId: wedding5.id, groomName: 'Bikram Rai', groomPhone: '9822222229', groomEmail: 'bikram@example.com', brideName: 'Pooja Lama', bridePhone: '9822222230', brideEmail: 'pooja@example.com', weddingPreference: 'Traditional Rai community wedding' } });
  await prisma.budget.create({ data: { weddingId: wedding5.id, totalBudget: 1800000, spentAmount: 1750000, remainingBudget: 50000 } });

  const wedding6 = await prisma.wedding.create({ data: { title: 'Sita & Rajan Wedding', weddingDate: day(150), theme: 'Elegant Floral', expectedGuest: 200, plannerId: planner.id, clientId: user5.id, venueId: venues[2].id, progressPercentage: 5, status: 'PLANNING', notes: 'Elegant floral-themed wedding' } });
  await prisma.couple.create({ data: { weddingId: wedding6.id, groomName: 'Rajan Poudel', groomPhone: '9822222231', groomEmail: 'rajan@example.com', brideName: 'Sita Thapa', bridePhone: '9822222232', brideEmail: 'sita@example.com', weddingPreference: 'Elegant floral-themed wedding with purple and white decor' } });
  await prisma.budget.create({ data: { weddingId: wedding6.id, totalBudget: 2000000, spentAmount: 50000, remainingBudget: 1950000 } });

  const wedding7 = await prisma.wedding.create({ data: { title: 'Anil & Diya Wedding', weddingDate: day(200), theme: 'Contemporary Chic', expectedGuest: 150, plannerId: planner.id, clientId: user1.id, venueId: venues[1].id, progressPercentage: 0, status: 'PLANNING', notes: 'Contemporary urban wedding' } });
  await prisma.couple.create({ data: { weddingId: wedding7.id, groomName: 'Anil Gurung', groomPhone: '9822222233', groomEmail: 'anil@example.com', brideName: 'Diya Sharma', bridePhone: '9822222234', brideEmail: 'diya@example.com', weddingPreference: 'Contemporary chic urban wedding with gold accents' } });
  await prisma.budget.create({ data: { weddingId: wedding7.id, totalBudget: 3000000, spentAmount: 0, remainingBudget: 3000000 } });

  // ── COMPLETED HISTORY WEDDINGS (each client gets a past wedding) ──
  const historyWedding1 = await prisma.wedding.create({ data: { title: 'Krishna & Sarita Wedding', weddingDate: day(-45), theme: 'Classic Nepali Floral', expectedGuest: 220, plannerId: planner.id, clientId: user1.id, venueId: venues[5].id, progressPercentage: 100, status: 'COMPLETED', notes: 'Successfully completed wedding' } });
  await prisma.couple.create({ data: { weddingId: historyWedding1.id, groomName: 'Krishna Thapa', groomPhone: '9822222241', groomEmail: 'krishna@example.com', brideName: 'Sarita Poudel', bridePhone: '9822222242', brideEmail: 'sarita@example.com', weddingPreference: 'Classic Nepali ceremony with family gathering' } });
  await prisma.budget.create({ data: { weddingId: historyWedding1.id, totalBudget: 1600000, spentAmount: 1580000, remainingBudget: 20000 } });

  const historyWedding2 = await prisma.wedding.create({ data: { title: 'Dipesh & Rubina Wedding', weddingDate: day(-20), theme: 'Modern Minimalist', expectedGuest: 140, plannerId: planner.id, clientId: user2.id, venueId: venues[6].id, progressPercentage: 100, status: 'COMPLETED', notes: 'Successfully completed wedding' } });
  await prisma.couple.create({ data: { weddingId: historyWedding2.id, groomName: 'Dipesh Gurung', groomPhone: '9822222243', groomEmail: 'dipesh@example.com', brideName: 'Rubina Maharjan', bridePhone: '9822222244', brideEmail: 'rubina@example.com', weddingPreference: 'Simple elegant white-themed wedding' } });
  await prisma.budget.create({ data: { weddingId: historyWedding2.id, totalBudget: 1400000, spentAmount: 1390000, remainingBudget: 10000 } });

  const weddings = [wedding1, wedding2, wedding3, wedding4, wedding5, wedding6, wedding7];

  // ── GUESTS (70 guests evenly across 7 weddings) ──────────────
  const guestNames = [
    'Ram Prasad Dahal', 'Sita Devi Neupane', 'Krishna Bahadur Thapa', 'Gita Kumari Shrestha',
    'Hari Prasad Acharya', 'Radha Devi Sharma', 'Shiva Ram Poudel', 'Laxmi Devi Karki',
    'Ganesh Man Singh', 'Devi Maya Tamang', 'Surya Bahadur Gurung', 'Nirmala Kumari Rai',
    'Mahesh Prasad Mishra', 'Chandra Kala Adhikari', 'Rajiv Shankar Joshi', 'Shanti Devi Bhattarai',
    'Prakash Chandra Regmi', 'Usha Kiran Ghimire', 'Bishnu Prasad Khanal', 'Kopila Devi BK',
    'Narayan Prasad Subedi', 'Anita Thapa Magar', 'Rameshwor Shah', 'Sabina Shrestha',
    'Dipak Kumar Limbu', 'Maya Devi Sharma', 'Pradeep Raj Bhandari', 'Sunita Kumari Yadav',
    'Tek Bahadur Rai', 'Rita Devi Shrestha', 'Madhav Prasad Nepal', 'Rekha Thapa Kshetri',
    'Yogeshwar Mahato', 'Pabitra Devi Chaudhary', 'Sagar Humagain', 'Kalpana Shrestha',
    'Binod Kumar Lama', 'Sarita Devi Pokharel', 'Sanjay Thakur', 'Anju Koirala',
    'Pooja Maharjan', 'Mohan BK', 'Sneha Adhikari', 'Kiran Tamang',
    'Urmila Dhakal', 'Rajesh Hamal', 'Nisha Adhikari', 'Binay Shrestha',
    'Sunita Rana', 'Kumar Thapa', 'Anita Basnet', 'Rabi Lamichhane',
    'Gopal Kandel', 'Kamala Devi Sharma', 'Dinesh Shrestha', 'Pabitra Thapa',
    'Ramesh Poudel', 'Sushila Karki', 'Himal Acharya', 'Indira Rai',
    'Bharat Maharjan', 'Sabnam Gurung', 'Milan Shrestha', 'Deepa Tamang',
    'Sagar Neupane', 'Roshani Thapa', 'Kedar Basnet', 'Srijana Poudel',
    'Ashok BK', 'Muna Shrestha',
  ];
  const sides = ['BRIDE_FAMILY', 'GROOM_FAMILY', 'FRIENDS', 'OFFICE', 'VIP', 'OTHERS'];
  const meals = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Dairy-Free', 'Jain'];
  const guests = [];
  const guestCounts = [12, 10, 12, 10, 10, 8, 8];
  let guestIdx = 0;
  for (let wi = 0; wi < weddings.length; wi++) {
    const count = guestCounts[wi];
    for (let i = 0; i < count; i++) {
      guests.push(await prisma.guest.create({
        data: {
          weddingId: weddings[wi].id,
          fullName: guestNames[guestIdx],
          phone: `9844${String(100000 + guestIdx).slice(1)}`,
          email: `guest${guestIdx}@example.com`,
          guestSide: sides[guestIdx % sides.length],
          guestGroup: null,
          mealPreference: meals[guestIdx % meals.length],
          vip: guestIdx % 6 === 0,
        },
      }));
      guestIdx++;
    }
  }

  // ── INVITATION TEMPLATES ────────────────────────────────────────
  const templates = await Promise.all([
    prisma.invitationTemplate.create({ data: { templateName: 'Golden Elegance', category: 'Classic Luxury', isActive: true } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Rustic Garden', category: 'Outdoor Nature', isActive: true } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Modern Minimal', category: 'Contemporary', isActive: true } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Royal Heritage', category: 'Traditional Nepali', isActive: true } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Enchanted Floral', category: 'Romantic Garden', isActive: true } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Vintage Charm', category: 'Classic Luxury', isActive: false } }),
    prisma.invitationTemplate.create({ data: { templateName: 'Bohemian Dream', category: 'Contemporary', isActive: true } }),
  ]);

  // ── INVITATIONS & RSVPs (70% RESPONDED rate) ──────────────────
  const rsvpStatuses = ['ACCEPTED', 'ACCEPTED', 'ACCEPTED', 'DECLINED', 'MAYBE'];
  for (const g of guests) {
    const template = templates[Math.floor(Math.random() * templates.length)];
    const invType = g.vip || Math.random() > 0.8 ? 'PRINTED' : 'DIGITAL';
    const invStatus = g.vip ? 'RESPONDED' : ['SENT', 'OPENED', 'CLICKED', 'RESPONDED', 'RESPONDED', 'RESPONDED'][Math.floor(Math.random() * 6)];
    const invitation = await prisma.invitation.create({
      data: { weddingId: g.weddingId, guestId: g.id, templateId: template.id, invitationType: invType, sentDate: day(-15 + Math.floor(Math.random() * 10)), status: invStatus, openedDate: invStatus !== 'SENT' ? day(-10 + Math.floor(Math.random() * 8)) : null, respondedAt: invStatus === 'RESPONDED' ? day(-5 + Math.floor(Math.random() * 5)) : null },
    });
    if (invStatus === 'RESPONDED') {
      const rsvpStatus = rsvpStatuses[Math.floor(Math.random() * rsvpStatuses.length)];
      await prisma.rSVP.create({
        data: { guestId: g.id, weddingId: g.weddingId, invitationId: invitation.id, responseStatus: rsvpStatus, numberOfGuest: rsvpStatus === 'ACCEPTED' ? Math.floor(Math.random() * 3) + 1 : 1, remarks: rsvpStatus === 'DECLINED' ? 'Sorry, cannot attend.' : rsvpStatus === 'MAYBE' ? 'Will confirm later.' : null, respondedAt: day(-5 + Math.floor(Math.random() * 5)) },
      });
    }
  }

  // ── EXPENSES (6-10 per wedding, all 7 weddings) ────────────────
  const expenseCategories = ['Venue', 'Catering', 'Decoration', 'Photography', 'Music', 'Attire', 'Transport', 'Jewelry', 'Makeup', 'Miscellaneous'];
  const expenseDescriptions = [
    'Venue booking deposit', 'Catering advance payment', 'Decoration materials', 'Photographer booking',
    'Band performance fee', 'Wedding dress tailoring', 'Car rental for procession', 'Gold necklace set',
    'Bridal makeup trial', 'Puja materials', 'Return gift items', 'Tent and lighting',
    'Wedding card printing', 'Floral arrangements', 'DJ equipment rental', 'Mehendi artist fee',
    'Wedding cake', 'Hotel block booking', 'Welcome dinner', 'Honeymoon package deposit',
  ];
  const paidStatuses = ['PAID', 'PAID', 'PAID', 'PARTIAL', 'PENDING'];
  for (const w of weddings) {
    const budget = await prisma.budget.findUnique({ where: { weddingId: w.id } });
    const count = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const amount = Math.floor(Math.random() * 150000) + 15000;
      await prisma.expense.create({
        data: { weddingId: w.id, budgetId: budget.id, category: expenseCategories[i % expenseCategories.length], description: expenseDescriptions[i % expenseDescriptions.length], amount, expenseDate: day(-(Math.floor(Math.random() * 120))), paymentStatus: paidStatuses[i % paidStatuses.length] },
      });
    }
  }

  // ── PAYMENTS (4-6 per wedding + booking deposits) ───────────────
  const payMethods = ['CASH', 'BANK_TRANSFER', 'CARD', 'CHEQUE', 'ESEWA', 'KHALTI'];
  for (const w of weddings) {
    const count = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const v = vendors[Math.floor(Math.random() * vendors.length)];
      const amount = Math.floor(Math.random() * 200000) + 25000;
      await prisma.payment.create({
        data: { weddingId: w.id, vendorId: v.id, amount, paymentMethod: payMethods[i % payMethods.length], paymentStatus: paidStatuses[i % paidStatuses.length], paymentDate: day(-(Math.floor(Math.random() * 90))), notes: `Payment to ${v.vendorName} - ${expenseCategories[i % expenseCategories.length]} services` },
      });
    }
  }

  await prisma.payment.create({
    data: { weddingId: wedding1.id, amount: 250000, paymentMethod: 'ESEWA', paidById: user1.id, paymentStatus: 'PAID', paymentType: 'BOOKING_DEPOSIT', transactionId: 'ESEWA-7F3K9Q', notes: 'Booking deposit for Aarav & Anjana Wedding' },
  });

  // ── WEDDING VENDORS (3-6 per wedding) ──────────────────────────
  const wvStatuses = ['REQUESTED', 'CONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];
  const serviceTypes = ['Full coverage', 'Basic package', 'Premium service', 'Standard package', 'Custom plan'];
  for (const w of weddings) {
    const count = 3 + Math.floor(Math.random() * 4);
    const usedVendorIds = new Set();
    for (let i = 0; i < count; i++) {
      let v;
      do { v = vendors[Math.floor(Math.random() * vendors.length)]; } while (usedVendorIds.has(v.id));
      usedVendorIds.add(v.id);
      const price = Math.floor(Math.random() * 300000) + 50000;
      const advance = Math.floor(price * 0.3);
      await prisma.weddingVendor.create({
        data: { weddingId: w.id, vendorId: v.id, serviceType: serviceTypes[Math.floor(Math.random() * serviceTypes.length)], contractPrice: price, advancePaid: advance, remainingAmount: price - advance, bookingDate: day(-(Math.floor(Math.random() * 60))), status: wvStatuses[Math.floor(Math.random() * wvStatuses.length)], notes: `Booked via WedPlan portal for ${w.title}` },
      });
    }
  }

  // ── TASKS (7-10 per wedding with descriptions & reminders) ─────
  const taskSamples = [
    { name: 'Confirm decoration concept', priority: 'HIGH', desc: 'Meet with decorator to finalize theme and color scheme' },
    { name: 'Finalize guest list', priority: 'HIGH', desc: 'Review RSVPs and confirm final headcount with venue' },
    { name: 'Book catering tasting', priority: 'MEDIUM', desc: 'Schedule tasting session with shortlisted caterers' },
    { name: 'Order wedding invitations', priority: 'MEDIUM', desc: 'Place order for printed and digital invitations' },
    { name: 'Schedule rehearsal dinner', priority: 'LOW', desc: 'Coordinate with venue and family for rehearsal timing' },
    { name: 'Arrange transportation for family', priority: 'MEDIUM', desc: 'Book vehicles for out-of-town guests and family' },
    { name: 'Confirm honeymoon bookings', priority: 'LOW', desc: 'Finalize flight and hotel bookings for honeymoon' },
    { name: 'Finalize menu with caterer', priority: 'HIGH', desc: 'Decide on starter, main course, and dessert selections' },
    { name: 'Select wedding party attire', priority: 'MEDIUM', desc: 'Coordinate with bridesmaids and groomsmen for outfits' },
    { name: 'Plan seating arrangements', priority: 'MEDIUM', desc: 'Create seating chart based on guest relationships' },
    { name: 'Book makeup trial', priority: 'MEDIUM', desc: 'Schedule trial session with makeup artist' },
    { name: 'Confirm photographer timeline', priority: 'HIGH', desc: 'Share event schedule with photography team' },
    { name: 'Order wedding cake', priority: 'LOW', desc: 'Visit bakery and place order for wedding cake' },
    { name: 'Arrange marriage registration', priority: 'HIGH', desc: 'Prepare documents and schedule court registration' },
  ];
  const tStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
  for (const w of weddings) {
    const count = 7 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const t = taskSamples[Math.floor(Math.random() * taskSamples.length)];
      await prisma.task.create({
        data: { weddingId: w.id, assignedToId: allPlanners[Math.floor(Math.random() * allPlanners.length)].id, taskName: `${t.name} - ${w.title}`, description: t.desc, priority: t.priority, status: tStatuses[Math.floor(Math.random() * tStatuses.length)], dueDate: day(Math.floor(Math.random() * 45) + 1), reminderDate: day(Math.floor(Math.random() * 15)), isReminderSent: Math.random() > 0.7 },
      });
    }
  }

  // ── CALENDAR EVENTS (5-7 per wedding) ──────────────────────────
  const events = [
    { title: 'Venue walkthrough', type: 'MEETING' },
    { title: 'Catering tasting session', type: 'MEETING' },
    { title: 'Wedding rehearsal', type: 'WEDDING' },
    { title: 'Final dress fitting', type: 'OTHER' },
    { title: 'Payment to photographer', type: 'PAYMENT' },
    { title: 'Guest welcome dinner', type: 'WEDDING' },
    { title: 'Haldi ceremony', type: 'WEDDING' },
    { title: 'Mehendi night', type: 'WEDDING' },
    { title: 'Sangeet evening', type: 'WEDDING' },
    { title: 'Bridal shower', type: 'OTHER' },
    { title: 'Bachelor party', type: 'OTHER' },
    { title: 'Wedding day ceremony', type: 'WEDDING' },
    { title: 'Reception party', type: 'WEDDING' },
  ];
  for (const w of weddings) {
    const count = 5 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const e = events[Math.floor(Math.random() * events.length)];
      const startDay = Math.floor(Math.random() * 90) - 10;
      await prisma.calendarEvent.create({
        data: { weddingId: w.id, createdById: allPlanners[Math.floor(Math.random() * allPlanners.length)].id, title: `${e.title} - ${w.title}`, description: `Scheduled event for ${w.title}`, eventType: e.type, startDateTime: day(startDay), endDateTime: day(startDay + 1 + Math.floor(Math.random() * 3)), location: `Nepal` },
      });
    }
  }

  // ── MAIN WEDDING DAY EVENT (exact date from wedding) ─────────
  for (const w of weddings) {
    const couple = await prisma.couple.findUnique({ where: { weddingId: w.id } });
    const title = couple ? `${couple.groomName} & ${couple.brideName} Wedding` : w.title;
    await prisma.calendarEvent.create({
      data: { weddingId: w.id, createdById: admin.id, title, description: `Wedding day for ${w.title}`, eventType: 'WEDDING', startDateTime: w.weddingDate, endDateTime: new Date(w.weddingDate.getTime() + 8 * 3600000), location: 'Nepal' },
    });
  }

  // ── REPORTS (all 6 types per wedding + extra) ─────────────────
  const rTypes = ['WEDDING_SUMMARY', 'BUDGET_SUMMARY', 'GUEST_SUMMARY', 'RSVP_SUMMARY', 'VENDOR_SUMMARY', 'EXPENSE_SUMMARY'];
  for (const w of weddings) {
    for (let t = 0; t < rTypes.length; t++) {
      await prisma.report.create({ data: { weddingId: w.id, generatedById: allPlanners[t % allPlanners.length].id, reportType: rTypes[t], dateRangeStart: day(-90 + t * 15), dateRangeEnd: day(90 - t * 10) } });
    }
  }
  for (let i = 0; i < 15; i++) {
    const w = weddings[i % weddings.length];
    await prisma.report.create({ data: { weddingId: w.id, generatedById: admin.id, reportType: rTypes[i % rTypes.length], dateRangeStart: day(-30 - i * 5), dateRangeEnd: day(30 + i * 7) } });
  }

  // ── NOTIFICATIONS (5+ per user, varied types) ──────────────────
  const notifTypes = ['SYSTEM', 'WEDDING', 'PAYMENT', 'RSVP', 'TASK', 'VENDOR', 'INVITATION'];
  const notifMessages = [
    { title: 'Welcome to WedPlan', msg: 'Your wedding planning workspace is ready.' },
    { title: 'Task Assigned', msg: 'A new task has been assigned to you.' },
    { title: 'Vendor Confirmed', msg: 'Your vendor booking has been confirmed.' },
    { title: 'RSVP Received', msg: 'A guest has responded to the invitation.' },
    { title: 'Payment Due', msg: 'An upcoming payment is due soon.' },
    { title: 'Wedding Update', msg: 'Your wedding progress has been updated.' },
    { title: 'Guest Added', msg: 'New guests have been added to your wedding.' },
    { title: 'Reminder', msg: 'Don\'t forget the venue walkthrough tomorrow.' },
    { title: 'Budget Alert', msg: 'You have exceeded your budget in catering.' },
    { title: 'Invitation Sent', msg: 'Invitations have been sent to your guests.' },
    { title: 'New Message', msg: 'You have received a new message from your planner.' },
    { title: 'Photo Gallery', msg: 'New wedding photos have been uploaded.' },
    { title: 'Review Reminder', msg: 'Please review your vendor services.' },
  ];
  for (const u of allUsers) {
    const count = 4 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const n = notifMessages[Math.floor(Math.random() * notifMessages.length)];
      await prisma.notification.create({
        data: { recipientId: u.id, senderId: allPlanners[Math.floor(Math.random() * allPlanners.length)].id, type: notifTypes[Math.floor(Math.random() * notifTypes.length)], title: n.title, message: n.msg, isRead: Math.random() > 0.5, priority: i % 3 === 0 ? 'HIGH' : 'MEDIUM', readAt: Math.random() > 0.5 ? day(-Math.floor(Math.random() * 10)) : null },
      });
    }
  }

  // ── SEATING TABLES & ASSIGNMENTS (seat all guests) ────────────
  for (const w of weddings) {
    const weddingGuests = guests.filter((g) => g.weddingId === w.id);
    const guestCount = weddingGuests.length;
    const tableCount = Math.max(3, Math.ceil(guestCount / 4));
    for (let t = 0; t < tableCount; t++) {
      const table = await prisma.seatingTable.create({
        data: { weddingId: w.id, tableName: `Table ${t + 1}`, tableType: t === 0 ? 'VIP' : t % 3 === 0 ? 'FAMILY' : 'ROUND', capacity: t === 0 ? 10 : 8, location: t < Math.ceil(tableCount / 3) ? 'Stage Front' : t < Math.ceil(tableCount * 2 / 3) ? 'Hall Center' : 'Hall Rear' },
      });
      const assigned = weddingGuests.slice(t * 4, t * 4 + 4);
      for (const g of assigned) {
        await prisma.seatingAssignment.create({
          data: { tableId: table.id, guestId: g.id, seatNo: `S-${t + 1}-${assigned.indexOf(g) + 1}` },
        });
      }
    }
  }

  // ── VENDOR REVIEWS (5-8 per vendor, all clients) ──────────────
  const reviewTexts = [
    'Excellent service! Highly recommend for any wedding.',
    'Very professional and punctual throughout the event.',
    'Decent quality, could be better on timing.',
    'Amazing work, loved the results! Will book again.',
    'Good value for money. Satisfied with the service.',
    'Outstanding attention to detail. Truly impressed.',
    'Average experience. Room for improvement.',
    'Exceptional quality! Made our wedding extra special.',
    'Reliable and trustworthy. Highly professional team.',
    'Beautiful work! Received many compliments from guests.',
  ];
  for (const v of vendors) {
    const count = Math.min(3 + Math.floor(Math.random() * 4), allClients.length);
    const usedReviewers = new Set();
    for (let i = 0; i < count; i++) {
      let c;
      do { c = allClients[Math.floor(Math.random() * allClients.length)]; } while (usedReviewers.has(c.id));
      usedReviewers.add(c.id);
      await prisma.vendorReview.create({
        data: { vendorId: v.id, userId: c.id, rating: Math.floor(Math.random() * 3) + 3, review: reviewTexts[Math.floor(Math.random() * reviewTexts.length)] },
      });
    }
  }

  // ── BOOKING REQUESTS (linked to some weddings) ────────────────
  const bStatuses = ['PENDING', 'APPROVED', 'REJECTED'];
  const bookingData = [
    { clientName: 'Sagar Thapa', email: 'sagar@example.com', phone: '9851000000', weddingDate: day(60), expectedGuest: 150, budget: 1000000, location: 'Kathmandu', msg: 'Planning a small traditional wedding.', status: 'APPROVED', weddingId: null, clientId: null, paymentMethod: 'ESEWA', paymentNumber: 'ESEWA-7F3K9Q', depositAmount: 100000 },
    { clientName: 'Anita Gurung', email: 'anita@example.com', phone: '9851000001', weddingDate: day(90), expectedGuest: 200, budget: 1500000, location: 'Pokhara', msg: 'Looking for a venue in Pokhara.', status: 'APPROVED', weddingId: wedding7.id, clientId: user1.id, paymentMethod: 'BANK_TRANSFER', paymentNumber: 'NIB-88932017', depositAmount: 150000 },
    { clientName: 'Prakash Pandey', email: 'prakash@example.com', phone: '9851000002', weddingDate: day(45), expectedGuest: 300, budget: 2500000, location: 'Kathmandu', msg: 'Need full wedding planning services.', status: 'PENDING', weddingId: null, clientId: null, paymentMethod: 'KHALTI', paymentNumber: 'KHALTI-TXN-5521', depositAmount: 250000 },
    { clientName: 'Roshni K.C.', email: 'roshni@example.com', phone: '9851000003', weddingDate: day(120), expectedGuest: 250, budget: 2000000, location: 'Lalitpur', msg: 'Heritage venue preferred.', status: 'REJECTED', weddingId: null, clientId: null, paymentMethod: null, paymentNumber: null, depositAmount: null },
    { clientName: 'Manish Shrestha', email: 'manish@example.com', phone: '9851000004', weddingDate: day(75), expectedGuest: 180, budget: 1200000, location: 'Bhaktapur', msg: 'Intimate wedding with close family.', status: 'PENDING', weddingId: null, clientId: null, paymentMethod: 'CASH', paymentNumber: null, depositAmount: null },
    { clientName: 'Kabita Sharma', email: 'kabita@example.com', phone: '9851000005', weddingDate: day(180), expectedGuest: 400, budget: 4000000, location: 'Chitwan', msg: 'Grand wedding celebration.', status: 'PENDING', weddingId: null, clientId: null, paymentMethod: 'BANK_TRANSFER', paymentNumber: 'NMB-44710293', depositAmount: 400000 },
    { clientName: 'Rajan Neupane', email: 'rajan.n@example.com', phone: '9851000006', weddingDate: day(30), expectedGuest: 100, budget: 800000, location: 'Kathmandu', msg: 'Simple court marriage with dinner.', status: 'APPROVED', weddingId: null, clientId: null, paymentMethod: 'CARD', paymentNumber: 'CARD-9021', depositAmount: 80000 },
  ];
  for (const b of bookingData) {
    const request = await prisma.bookingRequest.create({
      data: { clientName: b.clientName, email: b.email, phone: b.phone, weddingDate: b.weddingDate, expectedGuest: b.expectedGuest, budget: b.budget, preferredLocation: b.location, message: b.msg, status: b.status, clientId: b.clientId, paymentMethod: b.paymentMethod, paymentNumber: b.paymentNumber, depositAmount: b.depositAmount },
    });
    if (b.weddingId) {
      await prisma.wedding.update({ where: { id: b.weddingId }, data: { bookingRequestId: request.id } });
    }
  }

  // ── NOTICES (admin + planner created, varied targets) ────────
  await prisma.notice.createMany({
    data: [
      { title: 'System Maintenance', content: 'The system will be down for maintenance on Sunday 2 AM to 4 AM.', clientMessage: 'Your wedding data is safe during maintenance.', plannerMessage: 'Please inform your clients about the downtime.', targetType: 'ALL', priority: 'HIGH', createdById: admin.id },
      { title: 'New Vendor Partnership', content: 'We have partnered with 5 new premium vendors for this season.', clientMessage: 'Check out our new premium vendors for your wedding!', plannerMessage: 'New vendors available for assignment to client weddings.', targetType: 'ALL', priority: 'MEDIUM', createdById: admin.id },
      { title: 'Planner Meeting', content: 'Monthly planner meeting on Friday.', clientMessage: null, plannerMessage: 'Monthly coordination meeting this Friday at 10 AM. Attendance required.', targetType: 'PLANNERS_ONLY', priority: 'HIGH', createdById: admin.id },
      { title: 'Client Appreciation', content: 'Thank you for choosing us!', clientMessage: 'Thank you for trusting us with your special day! Use code WED10 for 10% off add-ons.', plannerMessage: null, targetType: 'CLIENTS_ONLY', priority: 'LOW', createdById: admin.id },
      { title: 'Budget Review Reminder', content: 'Please review your wedding budgets.', plannerMessage: 'Review client budgets this week and send reports.', clientMessage: 'Your planner is reviewing your budget for optimization.', targetType: 'ALL', priority: 'MEDIUM', createdById: planner.id },
      { title: 'Photography Package Discount', content: 'Limited time offer on premium photography.', clientMessage: 'Get 20% off on our premium photography package this month!', plannerMessage: null, targetType: 'CLIENTS_ONLY', priority: 'LOW', createdById: planner.id },
      { title: 'End of Season Party', content: 'Annual team celebration event.', plannerMessage: 'Join us for the end-of-season party on Saturday at Himalayan Palace.', clientMessage: null, targetType: 'PLANNERS_ONLY', priority: 'MEDIUM', createdById: planner.id },
    ],
  });

  // ── CLIENT PORTALS ───────────────────────────────────────────
  const portalStatuses = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE'];
  for (let i = 0; i < allClients.length; i++) {
    await prisma.clientPortal.create({ data: { clientId: allClients[i].id, portalStatus: portalStatuses[i] } });
  }

  // ═══════════════════════════════════════════════════════════════
  // FINAL REPORT
  // ═══════════════════════════════════════════════════════════════
  const counts = {
    users: await prisma.user.count(),
    venues: await prisma.venue.count(),
    vendors: await prisma.vendor.count(),
    weddings: await prisma.wedding.count(),
    couples: await prisma.couple.count(),
    guests: await prisma.guest.count(),
    budgets: await prisma.budget.count(),
    expenses: await prisma.expense.count(),
    payments: await prisma.payment.count(),
    weddingVendors: await prisma.weddingVendor.count(),
    tasks: await prisma.task.count(),
    calendarEvents: await prisma.calendarEvent.count(),
    invitations: await prisma.invitation.count(),
    rsvps: await prisma.rSVP.count(),
    invitationsTemplates: await prisma.invitationTemplate.count(),
    seatingTables: await prisma.seatingTable.count(),
    seatingAssignments: await prisma.seatingAssignment.count(),
    reports: await prisma.report.count(),
    notifications: await prisma.notification.count(),
    vendorReviews: await prisma.vendorReview.count(),
    bookingRequests: await prisma.bookingRequest.count(),
    notices: await prisma.notice.count(),
    clientPortals: await prisma.clientPortal.count(),
  };

  console.log('╔══════════════════════════════════════════════╗');
  console.log('║        SEED COMPLETED SUCCESSFULLY          ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
  console.log('── USERS ──────────────────────────────────────');
  console.table([
    { email: 'admin@wedplan.local', password: 'admin@123', role: 'ADMIN' },
    { email: 'planner@wedplan.local', password: 'admin@123', role: 'PLANNER' },
    { email: 'user1@wedplan.local', password: 'admin@123', role: 'CLIENT' },
    { email: 'user2@wedplan.local', password: 'admin@123', role: 'CLIENT' },
    { email: 'user3@wedplan.local', password: 'admin@123', role: 'CLIENT' },
    { email: 'user4@wedplan.local', password: 'admin@123', role: 'CLIENT' },
    { email: 'user5@wedplan.local', password: 'admin@123', role: 'CLIENT' },
  ]);
  console.log('');
  console.log('── ENTITY COUNTS ──────────────────────────────');
  console.table(counts);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
