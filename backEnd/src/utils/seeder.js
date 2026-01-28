require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');
const Skill = require('../models/Skill.model');
const connectDB = require('../config/db');

const users = [
  {
    name: 'John Developer',
    email: 'john@demo.com',
    password: 'password123',
    bio: 'Full-stack developer with 5 years of experience',
    skillsWanted: ['Guitar', 'Spanish'],
    credits: 150,
    badges: [{ name: 'Newcomer', icon: '🌟' }],
  },
  {
    name: 'Sarah Designer',
    email: 'sarah@demo.com',
    password: 'password123',
    bio: 'UI/UX designer passionate about beautiful interfaces',
    skillsWanted: ['JavaScript', 'React'],
    credits: 200,
    badges: [{ name: 'Newcomer', icon: '🌟' }, { name: 'First Session', icon: '🎯' }],
  },
  {
    name: 'Mike Musician',
    email: 'mike@demo.com',
    password: 'password123',
    bio: 'Professional guitarist and music teacher',
    skillsWanted: ['Web Development', 'Python'],
    credits: 175,
    badges: [{ name: 'Newcomer', icon: '🌟' }],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await Skill.deleteMany({});
    
    console.log('🗑️  Cleared existing data');

    // Hash passwords and create users
    const createdUsers = [];
    for (const userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = await User.create({
        ...userData,
        password: hashedPassword,
      });
      createdUsers.push(user);
    }
    
    console.log('👥 Created demo users');

    // Create skills for each user
    const skills = [
      {
        title: 'React Development',
        category: 'programming',
        level: 'advanced',
        description: 'Learn React.js from basics to advanced concepts including hooks, context, and Redux.',
        creditCost: 50,
        ownerId: createdUsers[0]._id,
        tags: ['react', 'javascript', 'frontend'],
      },
      {
        title: 'Node.js Backend',
        category: 'programming',
        level: 'intermediate',
        description: 'Build scalable backend APIs with Node.js, Express, and MongoDB.',
        creditCost: 45,
        ownerId: createdUsers[0]._id,
        tags: ['nodejs', 'backend', 'api'],
      },
      {
        title: 'UI/UX Design Fundamentals',
        category: 'design',
        level: 'beginner',
        description: 'Master the principles of user interface and experience design.',
        creditCost: 40,
        ownerId: createdUsers[1]._id,
        tags: ['design', 'ui', 'ux', 'figma'],
      },
      {
        title: 'Figma Mastery',
        category: 'design',
        level: 'intermediate',
        description: 'Become proficient in Figma for design and prototyping.',
        creditCost: 35,
        ownerId: createdUsers[1]._id,
        tags: ['figma', 'design', 'prototyping'],
      },
      {
        title: 'Acoustic Guitar',
        category: 'music',
        level: 'beginner',
        description: 'Learn acoustic guitar from scratch - chords, strumming, and songs.',
        creditCost: 30,
        ownerId: createdUsers[2]._id,
        tags: ['guitar', 'music', 'acoustic'],
      },
      {
        title: 'Music Theory',
        category: 'music',
        level: 'intermediate',
        description: 'Understanding scales, chords, and composition fundamentals.',
        creditCost: 35,
        ownerId: createdUsers[2]._id,
        tags: ['music', 'theory', 'composition'],
      },
    ];

    const createdSkills = await Skill.insertMany(skills);
    console.log('🧠 Created demo skills');

    // Update users with their skills
    for (let i = 0; i < createdUsers.length; i++) {
      const userSkills = createdSkills
        .filter(s => s.ownerId.toString() === createdUsers[i]._id.toString())
        .map(s => s._id);
      
      await User.findByIdAndUpdate(createdUsers[i]._id, {
        skillsOffered: userSkills,
      });
    }

    console.log(`
╔════════════════════════════════════════════╗
║  ✅ Database seeded successfully!          ║
╠════════════════════════════════════════════╣
║                                            ║
║  Demo Credentials:                         ║
║  📧 john@demo.com / password123            ║
║  📧 sarah@demo.com / password123           ║
║  📧 mike@demo.com / password123            ║
║                                            ║
╚════════════════════════════════════════════╝
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();