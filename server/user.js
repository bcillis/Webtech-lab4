const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define the schema for the User model
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true, // to ensure email is saved in lowercase
  },
  username: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  disabled: { 
    type: Boolean, 
    default: false 
},
verified: {
    type: Boolean,
    default: false, // Default is not verified
  },
  verificationToken: {
    type: String,
  },
  isAdmin: { // New field to track if a user is an admin
    type: Boolean,
    default: false, // Default is false (not an admin)
  },
});
// Before saving the user, hash the password
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10); // Generate a salt for the password
    this.password = await bcrypt.hash(this.password, salt); // Hash the password
  }
  next();
});
// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Check if the model has already been defined, if not, define it
let User;
try {
  User = mongoose.model('User'); // Try to get the existing model
} catch (error) {
  User = mongoose.model('User', userSchema); // If not defined, create a new one
}

module.exports = User;
