/**
 * Fix Handbook Category Image URLs for Network Access
 * Change localhost to actual IP address
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const { HandbookCategory } = require('../models');

// Configuration
const OLD_BASE_URL = 'http://localhost:5001';
const NEW_BASE_URL = 'http://192.168.1.65:5001'; // Your actual network IP

async function fixImageURLs() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log(`🔧 Updating image URLs from ${OLD_BASE_URL} to ${NEW_BASE_URL}...\n`);
    
    // Get all categories
    const categories = await HandbookCategory.find();
    
    let updateCount = 0;
    for (const category of categories) {
      if (category.image && category.image.includes(OLD_BASE_URL)) {
        const newImage = category.image.replace(OLD_BASE_URL, NEW_BASE_URL);
        await HandbookCategory.updateOne(
          { _id: category._id },
          { image: newImage }
        );
        console.log(`✅ Updated: ${category.title}`);
        console.log(`   Old: ${category.image}`);
        console.log(`   New: ${newImage}\n`);
        updateCount++;
      }
    }

    if (updateCount === 0) {
      console.log('ℹ️  No categories needed updating');
    } else {
      console.log(`\n✨ Updated ${updateCount} categories`);
    }

    // Verify
    console.log('\n📋 VERIFICATION:');
    console.log('=' .repeat(80));
    const verifyCategories = await HandbookCategory.find().sort({ order: 1 });
    verifyCategories.forEach(cat => {
      console.log(`${cat.categoryId}. ${cat.title}`);
      console.log(`   🖼️  ${cat.image}`);
    });

    console.log('\n✅ Fix completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixImageURLs();
