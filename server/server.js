require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;
const cors = require('cors');
const userRoutes = require('./user');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');

app.use(cors({
    "origin": "*",
    "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
    "preflightContinue": false,
    "optionsSuccessStatus": 204,
    "credentials": true
}));

app.use(express.json());

app.use(bodyParser.json({ limit: '1mb' })); // Limit body size

 const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/yourDatabaseName', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('Error connecting to MongoDB', err));

//User Schema Stuff
const { Schema } = mongoose;

const userSchema = new Schema({
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    password: { type: String, required: true }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

app.post('/auth/register', async (req, res) => {
    const { email, password, username } = req.body;

    // Ensure all fields are provided
    if (!email || !password || !username) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        // Check if the email is already taken
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'account-exists' });
        }

        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'invalid-email' });
        }

        // Generate a verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');

        // Create a new user
        const user = new User({
            email,
            username,
            password,
            verificationToken,
            verified: false, // Initially, the user is not verified
        });

        // Save the user to the database
        await user.save();

        // Set up Nodemailer to send the verification email
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD,
            },
        });

        const verificationUrl = `http://localhost:3001/auth/verify-email?token=${verificationToken}`;
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Verify Your Email',
            html: `<p>Click <a href="${verificationUrl}">here</a> to verify your email.</p>`,
        };

        // Send verification email
        await transporter.sendMail(mailOptions);

        // Respond with a success message
        res.status(201).json({ message: 'User registered. Please verify your email.' });

    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ error: 'Error registering user' });
    }
});
// Login Route
app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;

    // Validate that both email and password are provided
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: 'Invalid email or password' });
        }

        // Check if the user's email is verified
        if (!user.verified) {
            return res.status(400).json({ error: 'Your email address is not verified. Please verify your email before logging in.' });
        }
        if (user.disabled) {
            return res.status(400).json({ error: 'account-disabled' });
        }

        // Compare the provided password with the stored password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        // Generate a token and send a successful response
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ message: 'Login successful', token });

    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ error: 'Error logging in. Please try again later.' });
    }
});
//verify email
app.get('/auth/verify-email', async (req, res) => {
    const { token } = req.query;

    try {
        // Find the user by the verification token
        const user = await User.findOne({ verificationToken: token });
        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }

        // Mark the user as verified
        user.verified = true;
        user.verificationToken = null; // Remove the verification token after successful verification
        await user.save();

        res.status(200).json({ message: 'Your email has been successfully verified. You can now log in.' });
    } catch (error) {
        console.error('Error verifying email:', error);
        res.status(500).json({ error: 'Error verifying email' });
    }
});
// Update Password
app.put('/auth/update-password', async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;

    // Check if all fields are provided
    if (!email || !oldPassword || !newPassword) {
        console.error('Missing fields:', { email, oldPassword, newPassword });
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        console.log('Finding user with email:', email);

        // Find the user by email
        const user = await User.findOne({ email });
        if (!user) {
            console.error('User not found with email:', email);
            return res.status(404).json({ error: 'User not found' });
        }

        console.log('User found:', user);

        // Check if the old password matches
        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) {
            console.error('Invalid old password for user:', email);
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Check if the new password is the same as the old one
        if (oldPassword === newPassword) {
            console.error('New password cannot be the same as the old password');
            return res.status(400).json({ error: 'New password must be different than the old password' });
        }

        console.log('Old password matched. Updating password...');

        // Update the password
        user.password = newPassword;
        await user.save();

        console.log('Password updated successfully for user:', email);
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        // Log the error for debugging
        console.error('Error updating password:', error);
        res.status(500).json({ error: 'Error updating password', details: error.message });
    }
});

app.use('/api/users', userRoutes);

app.listen(3001, () => console.log('Server running on http://localhost:3001'));

 app.use(limiter);

// Array for storing the data from the CSV file by ID number
let destinationsData = [];
const destinationLists = {};

// Load and parse the CSV file
function loadDestinationsData() { //                                                                     Function for loading the CSV file, parsing it, and storing it in the destinationsData array
    const csvFilePath = path.join(__dirname, 'europe-destinations.csv');
    fs.readFile(csvFilePath, 'utf-8', (err, data) => {
        if (err) {
            console.error('Error reading CSV file:', err);
            return;
        }
        const lines = data.trim().split('\n');
        const headers = lines[0].split(',').map(header => header.trim());

        // Map each line of data to an object using the headers
        destinationsData = lines.slice(1).map((line, index) => {
            let values = [];
            let currentField = '';
            let insideQuotes = false;

            // Loop through each character in the line
            for (let char of line) {
                if (char === '"') {
                    // Toggle the insideQuotes flag when encountering a quote
                    insideQuotes = !insideQuotes;
                } else if (char === ',' && !insideQuotes) {
                    // If the character is a comma and we're not inside quotes, it separates fields
                    values.push(currentField.trim());
                    currentField = '';
                } else {
                    // Otherwise, add the character to the current field
                    currentField += char;
                }
            }
            // Push the last field
            values.push(currentField.trim());

            // Map the values to headers to create an object
            return headers.reduce((obj, header, idx) => {
                obj[header] = values[idx] || null; // Assign null if value is missing
                return obj;
            }, { id: index + 1 }); // Add an id property based on line number
        });

        console.log('CSV file loaded successfully:', destinationsData);
    });
}
// Load CSV data when the server starts
loadDestinationsData(); // Call with the default file name

app.get('/destination/:id', (req, res) => { // API route to get destination by ID
    const destinationId = parseInt(req.params.id, 10);

    // Validate the destination ID
    if (isNaN(destinationId) || destinationId < 1 || destinationId > destinationsData.length) {
        return res.status(404).json({ error: 'Destination not found' });
    }

    // Retrieve the destination data
    const destination = destinationsData[destinationId - 1];

    if (destination) {
        // Construct the response object with all requested fields
        res.json({
            id: destinationId,
            Destination: destination.Destination,             // Access 'Destination' field
            Region: destination.Region,                       // Access 'Region' field
            Country: destination.Country,                     // Access 'Country' field
            Category: destination.Category,                   // Access 'Category' field
            Latitude: destination.Latitude,                   // Access 'Latitude' field
            Longitude: destination.Longitude,                 // Access 'Longitude' field
            ApproximateAnnualTourists: destination['Approximate Annual Tourists'], // Access 'Approximate Annual Tourists' field
            Currency: destination.Currency,                   // Access 'Currency' field
            MajorityReligion: destination['Majority Religion'], // Access 'Majority Religion' field
            FamousFoods: destination['Famous Foods'],         // Access 'Famous Foods' field
            Language: destination.Language,                   // Access 'Language' field
            BestTimeToVisit: destination['Best Time to Visit'], // Access 'Best Time to Visit' field
            CostOfLiving: destination['Cost of Living'],      // Access 'Cost of Living' field
            Safety: destination.Safety,                       // Access 'Safety' field
            CulturalSignificance: destination['Cultural Significance'], // Access 'Cultural Significance' field
            Description: destination.Description              // Access 'Description' field
        });
    } else {
        res.status(404).json({ error: 'Destination not found' });
    }
});

app.get('/destination/coordinates/:id', (req, res) => { // API route to get coordinates by ID
    const destinationId = parseInt(req.params.id, 10);

    // Validate the destination ID
    if (isNaN(destinationId) || destinationId < 1 || destinationId > destinationsData.length) {
        return res.status(404).json({ error: 'Destination not found' });
    }

    // Retrieve the destination data
    const destination = destinationsData[destinationId - 1];

    if (destination) {
        // Construct the response object with all requested fields
        res.json({
            Latitude: destination.Latitude,                   // Access 'Latitude' field
            Longitude: destination.Longitude,                 // Access 'Longitude' field
            
        });
    } else {
        res.status(404).json({ error: 'Destination not found' });
    }
});



app.get('/countries', (res) => { //                                                                          app.get to get all available country names from the CSV file
    // Extract all unique country names from the destinationsData array
    const countries = [...new Set(destinationsData.map(destination => destination.Country))];

    // Return the list of unique country names as a JSON array
    res.json(countries);
});


app.listen(PORT, () => { //                                                                                     Start the server (currently using port 3000 for locally testing purposes)
    console.log(`Server is running on http://localhost:${PORT}`);
    loadDestinationsData(); // Load CSV data when the server starts
});


function levenshtein(a, b) {
    const tmp = [];
    let i, j, alen = a.length, blen = b.length, ilen = alen + 1, blen1 = blen + 1;
    for (i = 0; i < ilen; i++) tmp[i] = [i];
    for (j = 0; j < blen1; j++) tmp[0][j] = j;
    for (i = 1; i < ilen; i++) {
        for (j = 1; j < blen1; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            tmp[i][j] = Math.min(
                tmp[i - 1][j] + 1,        // Deletion
                tmp[i][j - 1] + 1,        // Insertion
                tmp[i - 1][j - 1] + cost  // Substitution
            );
        }
    }
    return tmp[alen][blen];
}

function includesText(destination, query) {
    const maxDistance = 2; // Allow up to 2 mistakes

    const destinationName = destination["Destination"].toLowerCase();
    const regionName = destination["Region"] ? destination["Region"].toLowerCase() : '';
    const countryName = destination["Country"] ? destination["Country"].toLowerCase() : '';

    // Fuzzy match using Levenshtein distance
    return (
        levenshtein(destinationName, query.toLowerCase()) <= maxDistance ||
        levenshtein(regionName, query.toLowerCase()) <= maxDistance ||
        levenshtein(countryName, query.toLowerCase()) <= maxDistance
    );
}
  app.get('/search', (req, res) => {
    const { query, n, offset } = req.query;
    const limit = n ? parseInt(n, 10) : 10;
    const skip = offset ? parseInt(offset, 10) : 0;

    // Search for matching destinations using fuzzy matching
    const matches = destinationsData
        .filter((destination) => includesText(destination, query))
        .slice(skip, skip + limit);

    // Return IDs and names for matched destinations
    const results = matches.map((destination) => ({
        id: destination.id,
        name: destination.Destination,
    }));

    res.json(results);
});
app.post('/list', (req, res) => { //                                                                                           app.post to create a new list of destinations
    const { listName } = req.body;

    // Content-Type check
    if (req.headers['content-type'] !== 'application/json') {
        return res.status(400).json({ error: 'Invalid content type. Please use application/json.' });
    }

    // Check if the list name already exists
    if (destinationLists[listName]) {
        return res.status(400).json({ error: 'List name already exists.' });
    }

    // Create the new list
    destinationLists[listName] = [];

    // Respond with a success message
    res.json({ message: `List '${listName}' created successfully.` });
});
app.put('/list/:listName/destinations', (req, res) => { //                                                                    app.put to save a list of destination IDs to an existing list
    const { listName } = req.params;
    const { destinationIds } = req.body;

    // Validate listName
    if (typeof listName !== 'string' || listName.length > 50 || /[<>$%]/.test(listName)) {
        return res.status(400).json({ error: 'Invalid list name.' });
    }

    if (!destinationLists[listName]) {
        return res.status(404).json({ error: `List with name '${listName}' does not exist.` });
    }

    // Validate destinationIds
    if (!Array.isArray(destinationIds) || destinationIds.length > 20 || destinationIds.some(id => typeof id !== 'number' || id <= 0)) {
        return res.status(400).json({ error: 'Invalid destination IDs. Please provide an array of up to 20 positive numbers.' });
    }

    // Add unique IDs to the list
    destinationLists[listName] = [...new Set([...destinationLists[listName], ...destinationIds])];
    res.status(200).json({ message: `Destination IDs added to list '${listName}'.`, list: destinationLists[listName] });
});

app.get('/list/:listName/destinations', (req, res) => { //                                                                  app.get to get all destination IDs in a specific list
    const { listName } = req.params;

// Validate listName
    if (typeof listName !== 'string' || listName.length > 50 || /[<>$%]/.test(listName)) {
        return res.status(400).json({ error: 'Invalid list name.' });
    }

    // Check if the list exists
    const destinationIds = destinationLists[listName];
    if (!destinationLists[listName]) {
        return res.status(404).json({ error: `List with name '${listName}' does not exist.` });
    }

    // Map IDs to destination details
    const destinationDetails = destinationIds.map(id => destinationsData[id - 1])
        .filter(destination => destination); // Filter out undefined results
    res.json(destinationDetails);
});

app.post('/list/:listName/destinations', (req, res) => { //                                                                        app.post to add destination IDs to an existing list
    const { listName } = req.params;
    const { destinationIds } = req.body;
    if (!destinationLists[listName]) {
        return res.status(404).json({ error: `List with name '${listName}' does not exist.` });
    }
    if (!Array.isArray(destinationIds)) {
        return res.status(400).json({ error: 'Please provide an array of destination IDs.' });
    }
    // Adding IDs to the list
    destinationLists[listName].push(...destinationIds);
    res.json({ message: `Destination IDs added to list '${listName}'.` });
});

app.delete('/list/:listName', (req, res) => {//                                                                             app.delete to delete a list of destinations
    const { listName } = req.params;

    // Validate listName
    if (typeof listName !== 'string' || listName.length > 50 || /[<>$%]/.test(listName)) {
        return res.status(400).json({ error: 'Invalid list name.' });
    }

    // Check if the list name exists
    if (!destinationLists[listName]) {
        return res.status(404).json({ error: `List with name '${listName}' does not exist.` });
    }

    // Delete the list
    delete destinationLists[listName];

    // Respond with a success message
    res.json({ message: `List '${listName}' deleted successfully.` });
});
app.get('/list/:listName/ids', (req, res) => { //                                                                       app.get to get all destination IDs in a specific list
    const { listName } = req.params;

    // Check if the list name exists
    if (!destinationLists[listName]) {
        return res.status(404).json({ error: 'List not found' });
    }

    // Retrieve the destination IDs from the specified list
    const destinationIds = destinationLists[listName];

    // Respond with the list of destination IDs
    res.json({ listName: listName, destinationIds: destinationIds });
});

let favoriteLists = [];

// Create a new favorite list
app.post('/favorites', (req, res) => {
    const { name, rating, creator, description, privacy } = req.body;

    // Ensure the required fields are provided
    if (!name || !rating || !creator || !privacy) {
        return res.status(400).json({ error: 'List name, rating, creator username, and privacy are required' });
    }

    // Validate the rating
    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if the list name is unique
    if (favoriteLists.some(list => list.name === name)) {
        return res.status(400).json({ error: 'List name must be unique' });
    }

    // Validate the privacy field
    if (privacy !== 'public' && privacy !== 'private') {
        return res.status(400).json({ error: 'Privacy must be either "public" or "private"' });
    }

    // Create the new favorite list
    const newList = {
        id: favoriteLists.length + 1,
        name,
        rating,
        creator,
        description: description || '',
        privacy,  // Store the privacy field
        destinations: [], // initially empty
        lastModified: new Date(),
    };

    // Add the new list to the favorite lists array
    favoriteLists.push(newList);

    // Respond with the created list
    res.status(201).json(newList);
});


// Delete a favorite list
app.delete('/favorites/:id', (req, res) => {
    const { id } = req.params;
    const listIndex = favoriteLists.findIndex(list => list.id === parseInt(id));

    if (listIndex === -1) {
        return res.status(404).json({ error: 'List not found' });
    }

    favoriteLists.splice(listIndex, 1);
    res.status(200).json({ message: 'List deleted successfully' });
});

// Add a destination to a favorite list
app.post('/favorites/:listId/destinations', (req, res) => {
    const listId = parseInt(req.params.listId);
    const { destinationId } = req.body;
    const list = favoriteLists.find((list) => list.id === listId);
    
    if (!list) {
        return res.status(404).json({ error: 'Favorite list not found' });
    }

    // Check if the destination already exists in the list
    if (list.destinations.includes(destinationId)) {
        return res.status(400).json({ error: 'Destination already added' });
    }

    list.destinations.push(destinationId);
    list.lastModified = new Date();
    res.status(201).json(list);
});

// Retrieve all favorite lists
app.get('/favorites', (req, res) => {
    res.json(favoriteLists);
});

// Retrieve all destinations in a favorite list
app.get('/favorites/:listId', (req, res) => {
    const listId = parseInt(req.params.listId);
    const list = favoriteLists.find((list) => list.id === listId);

    if (!list) {
        return res.status(404).json({ error: 'Favorite list not found' });
    }

    // Retrieve destination details for each destination in the list
    const destinations = list.destinations.map(async (destinationId) => {
        const destinationResponse = await fetch(`http://localhost:3000/destination/${destinationId}`);
        return await destinationResponse.json();
    });

    Promise.all(destinations)
        .then((destinationDetails) => {
            res.json({ list: list.name, destinations: destinationDetails });
        })
        .catch((error) => {
            res.status(500).json({ error: 'Failed to fetch destination details' });
        });
});
// Get all users (for the admin to manage)
app.get('/auth/get-users', async (req, res) => {
    try {
        const users = await User.find({}, 'username isAdmin disabled'); // Fetch only username, isAdmin, and disabled fields
        res.json({ users });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: 'Error fetching users' });
    }
});

// Grant admin rights to a user
app.post('/auth/grant-admin', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    try {
        // Find the user by username
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Grant admin rights
        user.isAdmin = true;
        await user.save();

        res.status(200).json({ message: 'Admin rights granted successfully' });
    } catch (error) {
        console.error("Error granting admin rights:", error);
        res.status(500).json({ error: 'Error granting admin rights' });
    }
});

// Disable a user
app.post('/auth/disable-user', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    try {
        // Find the user by username
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Disable the user
        user.disabled = true;
        await user.save();

        res.status(200).json({ message: 'User disabled successfully' });
    } catch (error) {
        console.error("Error disabling user:", error);
        res.status(500).json({ error: 'Error disabling user' });
    }
});
// Disable a user
app.post('/auth/enable-user', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    try {
        // Find the user by username
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Disable the user
        user.disabled = false;
        await user.save();

        res.status(200).json({ message: 'User disabled successfully' });
    } catch (error) {
        console.error("Error disabling user:", error);
        res.status(500).json({ error: 'Error disabling user' });
    }
});
app.post('/favorites/:id/review', (req, res) => {
    const { id } = req.params;
    const { username, comment, rating } = req.body;

    if (!username || !rating || !comment) {
        return res.status(400).json({ error: 'Username, rating, and comment are required' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const list = favoriteLists.find((list) => list.id === parseInt(id, 10));
    if (!list) {
        return res.status(404).json({ error: 'Favorite list not found' });
    }

    const newReview = {
        username,
        comment,
        rating,
        date: new Date()
    };

    list.reviews = list.reviews || [];
    list.reviews.push(newReview);

    res.status(201).json(newReview);
});





