/**
 * Setting Model
 * Store system configuration key-value pairs
 */

const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    value: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    isEncrypted: {
      type: Boolean,
      default: false,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Static method to get setting value
settingSchema.statics.getValue = async function(key, defaultValue = null) {
  const setting = await this.findOne({ key });
  return setting ? setting.value : defaultValue;
};

// Static method to set setting value
settingSchema.statics.setValue = async function(key, value, userId = null, description = '') {
  const setting = await this.findOneAndUpdate(
    { key },
    { 
      value, 
      description,
      updatedBy: userId,
    },
    { 
      upsert: true, 
      new: true,
      runValidators: true,
    }
  );
  return setting;
};

const Setting = mongoose.model('Setting', settingSchema);

module.exports = Setting;
