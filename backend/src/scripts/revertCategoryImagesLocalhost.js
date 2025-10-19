/**
 * Revert Handbook Category Image URLs back to localhost
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const { HandbookCategory } = require('../models');

const OLD_BASE_URL = 'http://192.168.1.65:5001';
const NEW_BASE_URL = 'http://localhost:5001';

async function revertImageURLs() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log(`🔧 Reverting image URLs from ${OLD_BASE_URL} to ${NEW_BASE_URL}...\n`);
    
    const categories = await HandbookCategory.find();
    
    let updateCount = 0;
    for (const category of categories) {
      if (category.image && category.image.includes(OLD_BASE_URL)) {
        const newImage = category.image.replace(OLD_BASE_URL, NEW_BASE_URL);
        await HandbookCategory.updateOne(
          { _id: category._id },
          { image: newImage }
        );
        console.log(`✅ Reverted: ${category.title}`);
        updateCount++;
      }
    }

    console.log(`\n✨ Reverted ${updateCount} categories to localhost`);

    // Verify
    console.log('\n📋 VERIFICATION:');
    console.log('=' .repeat(80));
    const verifyCategories = await HandbookCategory.find().sort({ order: 1 });
    verifyCategories.forEach(cat => {
      console.log(`${cat.categoryId}. ${cat.title}`);
      console.log(`   🖼️  ${cat.image}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

revertImageURLs();
