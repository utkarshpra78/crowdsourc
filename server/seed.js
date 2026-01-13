const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Business = require('./models/Business');
const User = require('./models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowdsource';

const dummyBusinesses = [
  {
    name: "The Golden Spoon Restaurant",
    category: "restaurant",
    description: "A cozy family restaurant serving authentic Italian cuisine with a warm atmosphere. Known for our homemade pasta and wood-fired pizzas.",
    address: {
      street: "123 Main Street",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA"
    },
    location: {
      latitude: 40.7128,
      longitude: -74.0060
    },
    phone: "+1-212-555-0101",
    website: "https://goldenspoon.com",
    email: "info@goldenspoon.com"
  },
  {
    name: "TechHub Electronics",
    category: "shop",
    description: "Your one-stop shop for the latest electronics, gadgets, and tech accessories. Expert staff ready to help you find the perfect device.",
    address: {
      street: "456 Tech Avenue",
      city: "San Francisco",
      state: "CA",
      zipCode: "94102",
      country: "USA"
    },
    location: {
      latitude: 37.7749,
      longitude: -122.4194
    },
    phone: "+1-415-555-0202",
    website: "https://techhub.com",
    email: "sales@techhub.com"
  },
  {
    name: "GreenLeaf Spa & Wellness",
    category: "service",
    description: "Relax and rejuvenate at our luxurious spa. We offer massages, facials, and wellness treatments in a serene environment.",
    address: {
      street: "789 Wellness Boulevard",
      city: "Los Angeles",
      state: "CA",
      zipCode: "90001",
      country: "USA"
    },
    location: {
      latitude: 34.0522,
      longitude: -118.2437
    },
    phone: "+1-323-555-0303",
    website: "https://greenleafspa.com",
    email: "bookings@greenleafspa.com"
  },
  {
    name: "Grand Plaza Hotel",
    category: "hotel",
    description: "Luxury hotel in the heart of downtown. Features elegant rooms, fine dining, and exceptional service for business and leisure travelers.",
    address: {
      street: "321 Grand Avenue",
      city: "Chicago",
      state: "IL",
      zipCode: "60601",
      country: "USA"
    },
    location: {
      latitude: 41.8781,
      longitude: -87.6298
    },
    phone: "+1-312-555-0404",
    website: "https://grandplazahotel.com",
    email: "reservations@grandplazahotel.com"
  },
  {
    name: "Brew & Bean Coffee House",
    category: "restaurant",
    description: "Artisan coffee shop serving specialty brews and fresh pastries. Perfect spot for remote work or catching up with friends.",
    address: {
      street: "567 Coffee Street",
      city: "Seattle",
      state: "WA",
      zipCode: "98101",
      country: "USA"
    },
    location: {
      latitude: 47.6062,
      longitude: -122.3321
    },
    phone: "+1-206-555-0505",
    website: "https://brewandbean.com",
    email: "hello@brewandbean.com"
  },
  {
    name: "Fashion Forward Boutique",
    category: "shop",
    description: "Trendy clothing store featuring the latest fashion from local and international designers. Personal styling services available.",
    address: {
      street: "890 Style Lane",
      city: "Miami",
      state: "FL",
      zipCode: "33101",
      country: "USA"
    },
    location: {
      latitude: 25.7617,
      longitude: -80.1918
    },
    phone: "+1-305-555-0606",
    website: "https://fashionforward.com",
    email: "info@fashionforward.com"
  },
  {
    name: "FitZone Gym",
    category: "service",
    description: "State-of-the-art fitness facility with modern equipment, group classes, and personal training. Open 24/7 for your convenience.",
    address: {
      street: "234 Fitness Drive",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      country: "USA"
    },
    location: {
      latitude: 30.2672,
      longitude: -97.7431
    },
    phone: "+1-512-555-0707",
    website: "https://fitzonegym.com",
    email: "membership@fitzonegym.com"
  },
  {
    name: "CinemaMax Theater",
    category: "entertainment",
    description: "Premium movie theater with IMAX screens, comfortable reclining seats, and gourmet snacks. The ultimate movie-going experience.",
    address: {
      street: "678 Entertainment Way",
      city: "Boston",
      state: "MA",
      zipCode: "02101",
      country: "USA"
    },
    location: {
      latitude: 42.3601,
      longitude: -71.0589
    },
    phone: "+1-617-555-0808",
    website: "https://cinemamax.com",
    email: "info@cinemamax.com"
  },
  {
    name: "Sakura Sushi Bar",
    category: "restaurant",
    description: "Authentic Japanese sushi restaurant with fresh fish flown in daily. Experience traditional omakase dining in an elegant setting.",
    address: {
      street: "345 Sushi Street",
      city: "Portland",
      state: "OR",
      zipCode: "97201",
      country: "USA"
    },
    location: {
      latitude: 45.5152,
      longitude: -122.6784
    },
    phone: "+1-503-555-0909",
    website: "https://sakurasushi.com",
    email: "reservations@sakurasushi.com"
  },
  {
    name: "Bookworm's Paradise",
    category: "shop",
    description: "Independent bookstore with curated selection of new and used books. Cozy reading nooks and regular author events.",
    address: {
      street: "456 Library Lane",
      city: "Denver",
      state: "CO",
      zipCode: "80201",
      country: "USA"
    },
    location: {
      latitude: 39.7392,
      longitude: -104.9903
    },
    phone: "+1-303-555-1010",
    website: "https://bookwormsparadise.com",
    email: "info@bookwormsparadise.com"
  },
  {
    name: "AutoCare Service Center",
    category: "service",
    description: "Full-service auto repair shop specializing in maintenance, repairs, and diagnostics. ASE certified technicians with years of experience.",
    address: {
      street: "789 Mechanic Road",
      city: "Phoenix",
      state: "AZ",
      zipCode: "85001",
      country: "USA"
    },
    location: {
      latitude: 33.4484,
      longitude: -112.0740
    },
    phone: "+1-602-555-1111",
    website: "https://autocareservice.com",
    email: "service@autocareservice.com"
  },
  {
    name: "Oceanview Resort",
    category: "hotel",
    description: "Beachfront resort with stunning ocean views, private beach access, and world-class amenities. Perfect for a relaxing getaway.",
    address: {
      street: "123 Beach Boulevard",
      city: "San Diego",
      state: "CA",
      zipCode: "92101",
      country: "USA"
    },
    location: {
      latitude: 32.7157,
      longitude: -117.1611
    },
    phone: "+1-619-555-1212",
    website: "https://oceanviewresort.com",
    email: "bookings@oceanviewresort.com"
  },
  {
    name: "The Burger Joint",
    category: "restaurant",
    description: "Gourmet burgers made with locally sourced ingredients. Customize your burger with our extensive selection of toppings and sauces.",
    address: {
      street: "234 Burger Avenue",
      city: "Nashville",
      state: "TN",
      zipCode: "37201",
      country: "USA"
    },
    location: {
      latitude: 36.1627,
      longitude: -86.7816
    },
    phone: "+1-615-555-1313",
    website: "https://theburgerjoint.com",
    email: "hello@theburgerjoint.com"
  },
  {
    name: "Adventure Tours",
    category: "entertainment",
    description: "Outdoor adventure company offering hiking, kayaking, and rock climbing tours. Experienced guides and all equipment provided.",
    address: {
      street: "567 Adventure Trail",
      city: "Boulder",
      state: "CO",
      zipCode: "80301",
      country: "USA"
    },
    location: {
      latitude: 40.0150,
      longitude: -105.2705
    },
    phone: "+1-303-555-1414",
    website: "https://adventuretours.com",
    email: "book@adventuretours.com"
  },
  {
    name: "Home Decor Plus",
    category: "shop",
    description: "Furniture and home decor store featuring modern and vintage pieces. Interior design consultation services available.",
    address: {
      street: "890 Decor Drive",
      city: "Minneapolis",
      state: "MN",
      zipCode: "55401",
      country: "USA"
    },
    location: {
      latitude: 44.9778,
      longitude: -93.2650
    },
    phone: "+1-612-555-1515",
    website: "https://homedecorplus.com",
    email: "info@homedecorplus.com"
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing businesses (optional - comment out if you want to keep existing data)
    await Business.deleteMany({});
    console.log('Cleared existing businesses');

    // Get or create a default user for createdBy field
    let defaultUser = await User.findOne();
    if (!defaultUser) {
      // Create a default user if none exists
      defaultUser = new User({
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });
      await defaultUser.save();
      console.log('Created default admin user (admin@example.com / admin123)');
    }

    // Insert dummy businesses
    const businessesWithUser = dummyBusinesses.map(business => ({
      ...business,
      createdBy: defaultUser._id
    }));

    const insertedBusinesses = await Business.insertMany(businessesWithUser);
    console.log(`Successfully seeded ${insertedBusinesses.length} businesses`);

    // Display summary
    console.log('\n=== Seeded Businesses ===');
    insertedBusinesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.name} (${business.category}) - ${business.address.city}`);
    });

    console.log('\n✅ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
