const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const Order = require('./models/Order');

// Load environment variables
dotenv.config();

// Sample products data
const sampleProducts = [
  {
    name: 'iPhone 15 Pro',
    description: 'Latest Apple smartphone with A17 Pro chip and titanium design',
    price: 289999,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1696446702183-cbd0674e80e8?w=300',
    stock: 25,
    rating: 4.8
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Premium Android phone with S Pen and 200MP camera',
    price: 269999,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=300',
    stock: 30,
    rating: 4.7
  },
  {
    name: 'MacBook Pro 16"',
    description: 'Powerful laptop with M3 Max chip for professionals',
    price: 549999,
    category: 'Computers',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300',
    stock: 15,
    rating: 4.9
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise cancelling headphones',
    price: 34999,
    category: 'Audio',
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=300',
    stock: 50,
    rating: 4.6
  },
  {
    name: 'iPad Air M2',
    description: 'Versatile tablet perfect for work and creativity',
    price: 119999,
    category: 'Tablets',
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300',
    stock: 40,
    rating: 4.5
  },
  {
    name: 'Dell XPS 13',
    description: 'Ultra-portable laptop with stunning InfinityEdge display',
    price: 189999,
    category: 'Computers',
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=300',
    stock: 20,
    rating: 4.4
  },
  {
    name: 'Apple Watch Series 9',
    description: 'Advanced health and fitness tracking smartwatch',
    price: 84999,
    category: 'Wearables',
    imageUrl: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=300',
    stock: 35,
    rating: 4.7
  },
  {
    name: 'Canon EOS R6 Mark II',
    description: 'Professional mirrorless camera with 24MP sensor',
    price: 449999,
    category: 'Cameras',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300',
    stock: 10,
    rating: 4.8
  },
  {
    name: 'Nintendo Switch OLED',
    description: 'Gaming console with vibrant OLED screen',
    price: 64999,
    category: 'Gaming',
    imageUrl: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=300',
    stock: 45,
    rating: 4.6
  },
  {
    name: 'Bose SoundLink Revolve+',
    description: 'Portable Bluetooth speaker with 360-degree sound',
    price: 24999,
    category: 'Audio',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300',
    stock: 60,
    rating: 4.5
  },
  {
    name: 'Kindle Paperwhite',
    description: 'Waterproof e-reader with glare-free display',
    price: 14999,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?w=300',
    stock: 70,
    rating: 4.7
  },
  {
    name: 'Logitech MX Master 3S',
    description: 'Ergonomic wireless mouse for professionals',
    price: 10999,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=300',
    stock: 80,
    rating: 4.8
  }
];

// Sample users data
const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin'
  }
];

// Connect to MongoDB and seed data
const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Insert sample products
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Added ${sampleProducts.length} sample products`);

    // Insert sample users (with hashed passwords)
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        return {
          ...user,
          password: hashedPassword
        };
      })
    );
    const users = await User.insertMany(hashedUsers);
    console.log(`✅ Added ${sampleUsers.length} sample users`);

    // Create sample orders using the seeded products and users
    const sampleOrders = [
      {
        user: users[0]._id,
        items: [
          {
            product: products[0]._id,
            quantity: 1,
            price: products[0].price
          },
          {
            product: products[3]._id,
            quantity: 2,
            price: products[3].price
          }
        ],
        total: products[0].price + (products[3].price * 2),
        status: 'delivered'
      },
      {
        user: users[1]._id,
        items: [
          {
            product: products[2]._id,
            quantity: 1,
            price: products[2].price
          }
        ],
        total: products[2].price,
        status: 'shipped'
      },
      {
        user: users[0]._id,
        items: [
          {
            product: products[5]._id,
            quantity: 1,
            price: products[5].price
          },
          {
            product: products[6]._id,
            quantity: 1,
            price: products[6].price
          }
        ],
        total: products[5].price + products[6].price,
        status: 'pending'
      }
    ];

    await Order.insertMany(sampleOrders);
    console.log(`✅ Added ${sampleOrders.length} sample orders`);

    // Close connection
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();