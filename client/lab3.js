document.addEventListener("DOMContentLoaded", function () {
    // Initialize map with OpenStreetMap
    const map = L.map("map").setView([48.8566, 2.3522], 6); // Default to Paris, France
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '© OpenStreetMap',
    }).addTo(map);

    // Get references to DOM elements
    const searchBar = document.getElementById("searchBar");
    const searchButton = document.getElementById("searchButton");
    const resultsList = document.getElementById("results");
    const favoritesList = document.getElementById("favoritesList");
    const newListNameInput = document.getElementById("newListName");
    const createListButton = document.getElementById("createListButton");
    const resultsPerPageSelect = document.getElementById("resultsPerPage");
    const paginationPrevButton = document.getElementById("previousPage");
    const paginationNextButton = document.getElementById("nextPage");
    const sortSelect = document.getElementById("sortSelect");
    const authSection = document.getElementById("auth-section");
    const appSection = document.getElementById("app-section");
    
    // Get references to login and registration elements
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const registerEmail = document.getElementById("registerEmail");
    const registerUsername = document.getElementById("registerUsername");
    const registerPassword = document.getElementById("registerPassword");
    const loginButton = document.getElementById("loginButton");
    const registerButton = document.getElementById("registerButton");
    const updatePasswordButton = document.getElementById("updatePasswordButton");
    const currentPassword = document.getElementById("currentPassword");
    const newPassword = document.getElementById("newPassword");
    const backToLoginButton = document.getElementById("backToLoginButton");

    backToLoginButton.addEventListener("click", () => {
        showAuthSection();
    });



    let currentPage = 1;
    let resultsPerPage = 10;

    const apiBaseUrl = "http://localhost:3001";
    const authToken = localStorage.getItem("authToken");

    // Check if user is logged in
    if (authToken) {
        showAppSection();
    } else {
        showAuthSection();
    }

    function showAuthSection() {
        authSection.style.display = 'block';
        appSection.style.display = 'none';
    }

    function showAppSection() {
        authSection.style.display = 'none';
        appSection.style.display = 'block';
    }

    // Function to fetch destinations based on search query and page
    async function fetchDestinations(query, page = 1, resultsPerPage = 10, sortBy = "name") {
        try {
            const response = await fetch(`${apiBaseUrl}/search?query=${encodeURIComponent(query)}&page=${page}&n=${resultsPerPage}&sortBy=${sortBy}`, {
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            });
            return await response.json();
        } catch (error) {
            console.error("Error fetching destinations:", error);
        }
    }

    // Function to sort an array of destinations by a specific field (name, region, or country)
    function sortDestinations(destinations, sortBy) {
        return destinations.sort((a, b) => {
            const fieldA = a[sortBy] ? a[sortBy].toLowerCase() : "";
            const fieldB = b[sortBy] ? b[sortBy].toLowerCase() : "";
            return fieldA.localeCompare(fieldB);
        });
    }

    // Display search results with pagination and sorting
    async function displaySearchResults(query) {
        const sortBy = sortSelect.value;  // Get the selected sort option
        const destinations = await fetchDestinations(query, currentPage, resultsPerPage, sortBy);

        resultsList.innerHTML = ""; // Clear previous results

        if (!Array.isArray(destinations) || destinations.length === 0) {
            resultsList.innerHTML = "<li>No results found</li>";
            return;
        }

        // Clear map markers
        map.eachLayer((layer) => {
            if (layer instanceof L.Marker) map.removeLayer(layer);
        });

        // Sort the results
        const sortedDestinations = sortDestinations(destinations, sortBy);

        // Display search results and map markers
    for (const { id, name } of sortedDestinations) {
        const destinationResponse = await fetch(`${apiBaseUrl}/destination/${id}`);
        const destination = await destinationResponse.json();

        const listItem = document.createElement("li");
        listItem.classList.add("result-item");

        // Create the initially visible summary (destination and country)
        const summary = document.createElement("div");
        summary.classList.add("result-summary");
        summary.innerHTML = `
            <strong>${destination.Destination}</strong><br>
            Country: ${destination.Country || "N/A"}
        `;
        listItem.appendChild(summary);

        // Create the expandable details (initially hidden)
        const details = document.createElement("div");
        details.classList.add("result-details");
        details.style.display = "none";
        details.innerHTML = `
            <p><strong>Region:</strong> ${destination.Region || "N/A"}</p>
            <p><strong>Category:</strong> ${destination.Category || "N/A"}</p>
            <p><strong>Latitude:</strong> ${destination.Latitude || "N/A"}, Longitude: ${destination.Longitude || "N/A"}</p>
            <p><strong>Approximate Annual Tourists:</strong> ${destination.ApproximateAnnualTourists || "N/A"}</p>
            <p><strong>Currency:</strong> ${destination.Currency || "N/A"}</p>
            <p><strong>Majority Religion:</strong> ${destination.MajorityReligion || "N/A"}</p>
            <p><strong>Famous Foods:</strong> ${destination.FamousFoods || "N/A"}</p>
            <p><strong>Language:</strong> ${destination.Language || "N/A"}</p>
            <p><strong>Best Time To Visit:</strong> ${destination.BestTimeToVisit || "N/A"}</p>
            <p><strong>Cost Of Living:</strong> ${destination.CostOfLiving || "N/A"}</p>
            <p><strong>Safety:</strong> ${destination.Safety || "N/A"}</p>
            <p><strong>Cultural Significance:</strong> ${destination.CulturalSignificance || "N/A"}</p>
            <p><strong>Description:</strong> ${destination.Description || "N/A"}</p>
            <button class="search-on-ddg" onclick="searchOnDDG('${destination.Destination}')">Search on DDG</button>
            <button data-destination-id="${id}" class="add-to-favorite">Add to Favorite</button>
            `;
        listItem.appendChild(details);

        // Add click event to toggle the visibility of the details
        summary.addEventListener("click", () => {
            details.style.display = details.style.display === "none" ? "block" : "none";
        });

        // Append the list item to the results list
        resultsList.appendChild(listItem);

        // Add marker to map
        if (destination.Latitude && destination.Longitude) {
            L.marker([destination.Latitude, destination.Longitude])
                .addTo(map)
                .bindPopup(`<b>${destination.Destination}</b><br>${destination.Region}, ${destination.Country}`)
                .openPopup();
        }
    }
}

    // Handle pagination changes
    function updatePagination(query) {
        previousPage.disabled = currentPage === 1;
        nextPage.disabled = false; // Will be set properly based on the available results

        previousPage.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                displaySearchResults(query);
            }
        });

        nextPage.addEventListener("click", async () => {
            currentPage++;
            const destinations = await fetchDestinations(query, currentPage, resultsPerPage);
            if (destinations.length === 0) {
                nextPage.disabled = true;
            }
            displaySearchResults(query);
        });
    }

    // Handle the search button click
    searchButton.addEventListener("click", () => {
        const query = searchBar.value.trim();
        if (!query) return;

        currentPage = 1; // Reset to page 1
        displaySearchResults(query);
        updatePagination(query);
    });

    // Handle the "results per page" change
    resultsPerPageSelect.addEventListener("change", (e) => {
        resultsPerPage = parseInt(e.target.value, 10);
        displaySearchResults(searchBar.value.trim());
    });

    // Handle the sorting option change
    sortSelect.addEventListener("change", () => {
        const query = searchBar.value.trim();
        if (query) {
            displaySearchResults(query);  // Re-fetch and sort when user selects a different sort option
        }
    });

    // Create a new Favorite List
    createListButton.addEventListener("click", async () => {
        const name = newListNameInput.value.trim();
        if (!name) return;

        try {
            const response = await fetch(`${apiBaseUrl}/favorites`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({ name }),
            });

            const newList = await response.json();
            alert(`Favorite list "${newList.name}" created successfully!`);
            displayFavoriteLists();
        } catch (error) {
            console.error("Error creating favorite list:", error);
        }
    });

    // Add a destination to a selected favorite list
    async function addDestinationToList(listId, destinationId) {
        try {
            const response = await fetch(`${apiBaseUrl}/favorites/${listId}/destinations`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({ destinationId }),
            });

            const updatedList = await response.json();
            alert(`Destination added to list "${updatedList.name}"`);
        } catch (error) {
            console.error("Error adding destination to list:", error);
        }
    }

    // Display all favorite lists
    async function displayFavoriteLists() {
        try {
            const response = await fetch(`${apiBaseUrl}/favorites`, {
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                }
            });
            const favoriteLists = await response.json();
            favoritesList.innerHTML = ""; // Clear previous lists

            favoriteLists.forEach((list) => {
                const listItem = document.createElement("li");
                listItem.textContent = list.name;
                listItem.addEventListener("click", () => displayDestinationsInList(list.id));
                favoritesList.appendChild(listItem);
            });
        } catch (error) {
            console.error("Error fetching favorite lists:", error);
        }
    }

    // Display destinations in a selected favorite list
    async function displayDestinationsInList(listId) {
        try {
            const response = await fetch(`${apiBaseUrl}/favorites/${listId}`, {
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                }
            });
            const listData = await response.json();

            resultsList.innerHTML = ""; // Clear previous results
            const sortBy = sortSelect.value; // Get the selected sort option
            const sortedDestinations = sortDestinations(listData.destinations, sortBy);

            sortedDestinations.forEach((destination) => {
                const listItem = document.createElement("li");
                listItem.innerHTML = `
                    <strong>${destination.Destination}</strong><br>
                    Region: ${destination.Region || "N/A"}<br>
                    Country: ${destination.Country || "N/A"}<br>
                    Latitude: ${destination.Latitude || "N/A"}, Longitude: ${destination.Longitude || "N/A"}<br>
                    Description: ${destination.Description || "N/A"}
                `;
                resultsList.appendChild(listItem);
            });
        } catch (error) {
            console.error("Error fetching favorite list destinations:", error);
        }
    }

    // Event listener for adding destination to favorite list
    resultsList.addEventListener("click", (event) => {
        const destinationId = event.target.dataset.destinationId; // Assuming this ID is added to each result item
        if (destinationId) {
            const listId = prompt("Enter the favorite list ID to add this destination to:");
            if (listId) {
                addDestinationToList(listId, destinationId);
            }
        }
    });

    // Handle login button click
    loginButton.addEventListener("click", async () => {
        const email = loginEmail.value.trim();
        const password = loginPassword.value.trim();
    
        if (email && password) {
            try {
                const response = await fetch(`${apiBaseUrl}/auth/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();
                if (data.token) {
                    localStorage.setItem("authToken", data.token);
                    showAppSection();
                } else {
                    // Handle error, e.g., display message that email isn't verified
                    alert(data.error);
                }
            } catch (error) {
                console.error("Error logging in:", error);
            }
        }
    });
    

    // Handle registration button click
    registerButton.addEventListener("click", async () => {
        const username = registerUsername.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value.trim();
        console.log({ username, email, password });  // Log the data to see if it's correct


        if (username && email && password) {
            try {
                const response = await fetch(`${apiBaseUrl}/auth/register`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ username, email, password })
                });
                const data = await response.json();
                if (data.message) {
                    // Show message to verify email
                    document.getElementById("verificationMessage").textContent = data.message;
                    document.getElementById("verificationMessage").style.display = "block";
                }
            } catch (error) {
                console.error("Error registering:", error);
            }
        }
    });

    // Handle the password update (just for demonstration)
    updatePasswordButton.addEventListener("click", async () => {
        const currentPass = currentPassword.value;
        const newPass = newPassword.value;
        try {
            const response = await fetch(`${apiBaseUrl}/auth/update-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass }),
            });
            const data = await response.json();
            if (data.success) {
                alert("Password updated successfully!");
            } else {
                alert("Password update failed");
            }
        } catch (error) {
            console.error("Error updating password:", error);
        }
    });

    // Initialize the favorite lists display for logged-in users
    displayFavoriteLists();
});


// Function to handle toggling the policy content
function togglePolicyContent(event) {
    const policyId = event.target.getAttribute("data-id"); // Get the ID of the associated content
    const policyContent = document.getElementById(policyId);

    if (policyContent) {
        // Toggle visibility
        if (policyContent.style.display === "none" || !policyContent.style.display) {
            policyContent.style.display = "block";
        } else {
            policyContent.style.display = "none";
        }
    }
}

// Attach event listeners to policy buttons
function initializePolicyToggles() {
    const policyButtons = document.querySelectorAll(".policy-toggle");
    policyButtons.forEach(button => {
        button.addEventListener("click", togglePolicyContent);
    });
}

function searchOnDDG(destinationName) {
    const searchQuery = encodeURIComponent(destinationName); // Ensure the destination name is properly encoded for the URL
    const ddgSearchUrl = `https://duckduckgo.com/?q=${searchQuery}`;
    window.open(ddgSearchUrl, '_blank'); // Open the search in a new tab
}


// Call this function when the page loads to set up the listeners
document.addEventListener("DOMContentLoaded", initializePolicyToggles);
