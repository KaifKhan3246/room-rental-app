const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Room = require('./models/Room');

dotenv.config();

const demoRooms = [
    {
        title: 'Luxury Apartment in Mumbai',
        description: 'A beautiful luxury apartment with all modern amenities.',
        propertyType: 'apartment',
        rentPrice: 5000,
        location: {
            address: 'Marine Drive',
            city: 'Mumbai'
        },
        roomCapacity: 4,
        amenities: ['WiFi', 'AC', 'Kitchen', 'TV', 'Parking'],
        images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688'],
        availabilityStatus: true,
        isActive: true
    },
    {
        title: 'Cozy PG in Bangalore',
        description: 'Perfect for students and professionals. Homely food included.',
        propertyType: 'pg',
        rentPrice: 1500,
        location: {
            address: 'Koramangala',
            city: 'Bangalore'
        },
        roomCapacity: 2,
        amenities: ['WiFi', 'AC', 'Single Bed'],
        images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af'],
        availabilityStatus: true,
        isActive: true
    },
    {
        title: 'Modern Flat in Delhi',
        description: 'Spacious flat near the metro station.',
        propertyType: 'flat',
        rentPrice: 3000,
        location: {
            address: 'Hauz Khas',
            city: 'Delhi'
        },
        roomCapacity: 3,
        amenities: ['WiFi', 'Kitchen', 'Parking', 'Elevator'],
        images: ['https://images.unsplash.com/photo-1484154218962-a197022b5858'],
        availabilityStatus: true,
        isActive: true
    },
    {
        title: 'Budget Hostel in Pune',
        description: 'Affordable stay for backpackers.',
        propertyType: 'hostel',
        rentPrice: 800,
        location: {
            address: 'Viman Nagar',
            city: 'Pune'
        },
        roomCapacity: 1,
        amenities: ['WiFi', 'Shared Bath'],
        images: ['https://images.unsplash.com/photo-1555854816-80972859a27b'],
        availabilityStatus: true,
        isActive: true
    },
    {
        title: 'Beachside Apartment in Goa',
        description: 'Wake up to the sound of waves. Near Calangute beach.',
        propertyType: 'apartment',
        rentPrice: 4000,
        location: {
            address: 'Calangute',
            city: 'Goa'
        },
        roomCapacity: 2,
        amenities: ['WiFi', 'AC', 'Smoking Allowed', 'Pool'],
        images: ['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2'],
        availabilityStatus: true,
        isActive: true
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Find or create a vendor user
        let vendor = await User.findOne({ email: 'testvendor@stayease.com' });
        if (!vendor) {
            vendor = await User.create({
                name: 'Test Vendor',
                email: 'testvendor@stayease.com',
                password: 'password123',
                phone: '1234567890',
                role: 'vendor',
                isApproved: true,
                businessName: 'StayEase Demo Rentals',
                address: '123 Demo St, Mumbai'
            });
            console.log('Created test vendor:', vendor.email);
        } else {
            console.log('Using existing test vendor:', vendor.email);
        }

        // 2. Clear existing demo rooms (optional, but good for repeatability)
        // await Room.deleteMany({ vendorId: vendor._id });
        // console.log('Cleared existing demo rooms');

        // 3. Add demo rooms
        const roomsWithVendor = demoRooms.map(room => ({
            ...room,
            vendorId: vendor._id
        }));

        const createdRooms = await Room.insertMany(roomsWithVendor);
        console.log(`Successfully added ${createdRooms.length} demo rooms`);

        // 4. Update vendor with room IDs
        await User.findByIdAndUpdate(vendor._id, {
            $addToSet: { rooms: { $each: createdRooms.map(r => r._id) } }
        });

        console.log('Demo data seeded successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
