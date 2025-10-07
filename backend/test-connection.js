/**
 * Test MongoDB Connection
 * Script để test kết nối MongoDB Atlas và tạo database
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { User, Post, Comment } = require('./src/models');

const testConnection = async () => {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log(`📍 URI: ${process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@')}`);

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 10,
      minPoolSize: 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}`);

    // Test: Create a test user
    console.log('\n🧪 Testing User Model...');
    const testUser = new User({
      phone: '0988123456',
      name: 'Test User',
      password: 'password123',
      role: 'pregnant',
      pregnancyInfo: {
        dueDate: new Date('2025-12-31'),
        conceptionDate: new Date('2025-04-01'),
      },
    });

    // Validate without saving
    await testUser.validate();
    console.log('✅ User model validation passed');

    // Test: Create a test post
    console.log('\n🧪 Testing Post Model...');
    const testPost = new Post({
      authorId: testUser._id,
      content: 'This is a test post',
      visibility: 'public',
    });

    await testPost.validate();
    console.log('✅ Post model validation passed');

    // Test: Create a test comment
    console.log('\n🧪 Testing Comment Model...');
    const testComment = new Comment({
      postId: testPost._id,
      authorId: testUser._id,
      content: 'This is a test comment',
    });

    await testComment.validate();
    console.log('✅ Comment model validation passed');

    // List all collections
    console.log('\n📋 Collections in database:');
    const collections = await mongoose.connection.db.listCollections().toArray();
    if (collections.length === 0) {
      console.log('   (No collections yet - will be created when first document is saved)');
    } else {
      collections.forEach(col => {
        console.log(`   - ${col.name}`);
      });
    }

    // Show indexes
    console.log('\n🔍 Indexes will be created for:');
    console.log('   - users: phone, socialId, role, isActive');
    console.log('   - posts: authorId+createdAt, visibility+createdAt, category, tags');
    console.log('   - comments: postId+createdAt, authorId, parentCommentId');
    console.log('   - likes: userId+targetType+targetId (unique)');
    console.log('   - postviews: postId+userId (unique)');
    console.log('   - ... and more');

    console.log('\n✅ All tests passed!');
    console.log('\n📝 Next steps:');
    console.log('   1. Run: npm install');
    console.log('   2. Copy .env.example to .env');
    console.log('   3. Update .env with your credentials');
    console.log('   4. Run: npm run dev');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
    }
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('\n👋 Connection closed');
    process.exit(0);
  }
};

// Run test
testConnection();

