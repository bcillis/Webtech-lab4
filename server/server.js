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
const user = require('./user');




const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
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
const { Schema, model } = mongoose;

const userSchema = new Schema({
    email: { type: String, required: true, unique: true },
    nickname: { type: String, required: true },
    password: { type: String, required: true }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};

const User = model('User', userSchema);

// Authentication Routes
app.post('/auth/register', async (req, res) => {
    const { email, password, nickname } = req.body;
    if (!email || !password || !nickname) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const user = new User({ email, password, nickname });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ error: 'Email is already registered' });
        } else {
            res.status(500).json({ error: 'Error registering user' });
        }
    }
});

// Login Route
app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN
        });
        res.json({ message: 'Login successful', token });
    } catch (error) {
        res.status(500).json({ error: 'Error logging in' });
    }
});

// Update Password Route
app.put('/auth/update-password', async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;
    if (!email || !oldPassword || !newPassword) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(oldPassword))) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating password' });
    }
});































  app.use('/api/users', userRoutes);

app.listen(3001, () => console.log('Server running on http://localhost:3001'));

 app.use(limiter);

 app.use(cors({
    "origin": "*",
    "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
    "preflightContinue": false,
    "optionsSuccessStatus": 204
}));

// Array for storing the data from the CSV file by ID number
let destinationsData = [];
const destinationLists = {};
const savedLists = {}; // Define savedLists globally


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



app.get('/countries', (req, res) => { //                                                                          app.get to get all available country names from the CSV file
    // Extract all unique country names from the destinationsData array
    const countries = [...new Set(destinationsData.map(destination => destination.Country))];

    // Return the list of unique country names as a JSON array
    res.json(countries);
});


app.listen(PORT, () => { //                                                                                     Start the server (currently using port 3000 for locally testing purposes)
    console.log(`Server is running on http://localhost:${PORT}`);
    loadDestinationsData(); // Load CSV data when the server starts
});


function includesText(destination, query) {
    return destination["Destination"].toLowerCase().includes(query.toLowerCase())
        || destination["Region"].toLowerCase().includes(query.toLowerCase())
        || destination["Country"].toLowerCase().includes(query.toLowerCase())
  }

  app.get('/search', (req, res) => {
    const { query, n, offset } = req.query;
    const limit = n ? parseInt(n, 10) : 10;
    const skip = offset ? parseInt(offset, 10) : 0;

    // Search for matching destinations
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
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'List name is required' });
    }

    const newList = {
        id: favoriteLists.length + 1,
        name: name,
        destinations: [] // initially empty
    };
    favoriteLists.push(newList);
    res.status(201).json(newList);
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






//Lab 4 Mongoose Stuff


// User Registration
app.post('/auth/register', async (req, res) => {
    const { email, password, nickname } = req.body;
    if (!email || !password || !nickname) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const user = new User({ email, password, nickname });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ error: 'Email is already registered' });
        } else {
            res.status(500).json({ error: 'Error registering user' });
        }
    }
});

// User Login
app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN
        });
        res.json({ message: 'Login successful', token });
    } catch (error) {
        res.status(500).json({ error: 'Error logging in' });
    }
});

// Update Password
app.put('/auth/update-password', async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;
    if (!email || !oldPassword || !newPassword) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(oldPassword))) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating password' });
    }
});
