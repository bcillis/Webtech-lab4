document.addEventListener("DOMContentLoaded", function () {
    // Get references to DOM elements
    const searchBar = document.getElementById("searchBar");
    const searchButton = document.getElementById("searchButton");
    const resultsList = document.getElementById("results");
    const favoritesList = document.getElementById("favoritesList");
    const newListNameInput = document.getElementById("newListName");
    const createListButton = document.getElementById("createListButton");
    const resultsPerPageSelect = document.getElementById("resultsPerPage");
    const sortSelect = document.getElementById("sortSelect");
    const authSection = document.getElementById("auth-section");
    const appSection = document.getElementById("app-section");
    const mainContent = document.getElementById("main-content");
    const policyContent = document.getElementById("policy-content");
    const backToHomeButton = document.getElementById("back-to-home");
    const adminUsernameField = document.getElementById("admin-username");
    const adminPasswordField = document.getElementById("admin-password");
    const adminLoginButton = document.getElementById("admin-login-button");
    const userUsernameField = document.getElementById("user-username");
    const showUsersButton = document.getElementById("showUsersButton");
    const userListContainer = document.getElementById("user-list-container");
    const userList = document.getElementById("userList");
    const submitReviewButton = document.getElementById("submitReviewButton");
    
    
    // Get references to login and registration elements
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const registerEmail = document.getElementById("registerEmail");
    const registerUsername = document.getElementById("registerUsername");
    const registerPassword = document.getElementById("registerPassword");
    const loginButton = document.getElementById("loginButton");
    const registerButton = document.getElementById("registerButton");
    const updatePasswordButton = document.getElementById("updatePasswordButton");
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

    // Example of JavaScript to handle policy display
    document.querySelectorAll('.policy-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const policyKey = e.target.getAttribute('data-policy-key');
        showPolicy(policyKey);
    });
    });


// Function to show the policy content
    function showPolicy(policyKey) {
    
    let title = '';
    let body = '';

    switch (policyKey) {
        case 'security-privacy':
            title = 'Security and Privacy Policy';
            body = "We are committed to maintaining the accuracy, confidentiality, and security of your personally identifiable information ('Personal Information'). As part of this commitment, our privacy policy governs our actions as they relate to the collection, use and disclosure of Personal Information. Our privacy policy is based upon the values set by the Canadian Standards Association's Model Code for the Protection of Personal Information and Canada's Personal Information Protection and Electronic Documents Act.\n\n1. Introduction We are responsible for maintaining and protecting the Personal Information under our control. We have designated an individual or individuals who is/are responsible for compliance with our privacy policy.\n\n2. Identifying Purposes \n\nWe collect, use and disclose Personal Information to provide you with the product or service you have requested and to offer you additional products and services we believe you might be interested in. The purposes for which we collect Personal Information will be identified before or at the time we collect the information. In certain circumstances, the purposes for which information is collected may be clear, and consent may be implied, such as where your name, address and payment information is provided as part of the order process. \n\n\n3. Consent \n\nKnowledge and consent are required for the collection, use or disclosure of Personal Information except where required or permitted by law. Providing us with your Personal Information is always your choice. However, your decision not to provide certain information may limit our ability to provide you with our products or services. We will not require you to consent to the collection, use, or disclosure of information as a condition to the supply of a product or service, except as required to be able to supply the product or service. \n\n\n4. Limiting Collection\n\nThe Personal Information collected will be limited to those details necessary for the purposes identified by us. With your consent, we may collect Personal Information from you in person, over the telephone or by corresponding with you via mail, facsimile, or the Internet.n\n\n5. Limiting Use, Disclosure and Retention\n\nPersonal Information may only be used or disclosed for the purpose for which it was collected unless you have otherwise consented, or when it is required or permitted by law. Personal Information will only be retained for the period of time required to fulfill the purpose for which we collected it or as may be required by law. [If applicable, include a description of any parties with whom you may share Personal Information.]\n\n\n6. Accuracy\n\n\nPersonal Information will be maintained in as accurate, complete and up-to-date form as is necessary to fulfill the purposes for which it is to be used.\n\n\n7. Safeguarding Customer Information\n\nPersonal Information will be protected by security safeguards that are appropriate to the sensitivity level of the information. We take all reasonable precautions to protect your Personal Information from any loss or unauthorized use, access or disclosure.\n\n\n8. Openness\n\nWe will make information available to you about our policies and practices with respect to the management of your Personal Information.\n\n\n9. Customer Access\n\nUpon request, you will be informed of the existence, use and disclosure of your Personal Information, and will be given access to it. You may verify the accuracy and completeness of your Personal Information, and may request that it be amended, if appropriate. However, in certain circumstances permitted by law, we will not disclose certain information to you. For example, we may not disclose information relating to you if other individuals are referenced or if there are legal, security or commercial proprietary restrictions.\n\n\n10. Handling Customer Complaints and Suggestions \n\n\You may direct any questions or enquiries with respect to our privacy policy or our practices by\n\n\ncontacting:\n\n\n[bcillis1234@gmail.com]";

            break;
        case 'acceptable-use':
            title = 'Acceptable Use Policy';
            body = "By using the website, you agree to comply with this Acceptable Use Policy ('AUP'). Any violation of this policy may result in suspension or termination of your access to the Site. 1. Prohibited Activities You may not use the Site for: Illegal activities or violating any laws Harassment or abusive behavior towards other users Impersonation or providing false information Hacking or unauthorized access to systems Distributing malware, viruses, or harmful code Spam or unsolicited communications Infringing on intellectual property rights Posting offensive content or anything harmful to others 2. User Content You are responsible for any content you post or share. You must have the rights to share it, and it must comply with this AUP. We reserve the right to remove inappropriate content. 3. Resource Usage You agree not to overload or disrupt the Site’s resources or performance. 4. Enforcement We may investigate violations and take actions such as suspending your access, removing content, or taking legal action if necessary. 5. Reporting Violations If you notice any violations, please report them to us at [bcillis1234@gmail.com]. 6. Modifications We may update this policy at any time. Please check periodically for changes. 7. Contact Us For questions or concerns, contact us at: [bcillis1234@gmail.com]";
            break;
        case 'dmca-notice':
            title = 'DMCA Notice/Takedown Policy';
            body = "On this website, we respect intellectual property rights. If you believe that content on our website infringes your copyright, you can submit a DMCA takedown notice as outlined below. 1. Submitting a DMCA Notice To report infringing content, send a notice to our designated Copyright Agent at: [bcillis1234@gmail.com] Your notice must include: Identification of the copyrighted work. Identification of the infringing material and its location (e.g., URL). Your contact information. A statement of good faith belief that the material is not authorized. A statement of accuracy and your signature. 2. Counter-Notice If you believe your content was removed in error, you can submit a counter-notice to the Copyright Agent. The counter-notice must include: Your contact info. A description of the removed material and its location. A statement that you believe the material was removed by mistake. Consent to the jurisdiction of the court in [your jurisdiction]. 3. Repeat Infringers We reserve the right to suspend or terminate accounts of users who repeatedly infringe copyrights.";
            break;
        default:
            title = 'Unknown Policy';
            body = 'Policy content not available.';
    }

    // Update the policy content
    document.getElementById('policy-title').textContent = title;
    document.getElementById('policy-body').textContent = body;

    // Show the policy content
    document.getElementById('policy-content').style.display = 'block';
    document.getElementById('auth-section').style.display = 'none';  // Hide main content
    document.getElementById('app-section').style.display = 'none';   // Hide app section if user is logged out
    }

    // Back to Home button handler
    backToHomeButton.addEventListener("click", () => {
        policyContent.style.display = "none";
        mainContent.style.display = "block";
    });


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

    createListButton.addEventListener("click", async () => {
        const name = newListNameInput.value.trim();
        const rating = parseInt(document.getElementById("newListRating").value, 10);
        const creator = document.getElementById("listCreator").value.trim();
        const description = document.getElementById("listDescription").value.trim();
        const privacy = document.getElementById("listPrivacy").value; // Get the selected privacy value (public or private)
    
        // Validate the required fields
        if (!name || !rating || !creator || !privacy) {
            alert("List name, rating, creator username, and privacy are required!");
            return;
        }
    
        // Validate the rating value
        if (rating < 1 || rating > 5) {
            alert("Rating must be between 1 and 5.");
            return;
        }
    
        try {
            const response = await fetch(`${apiBaseUrl}/favorites`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                    name,
                    rating,
                    creator,
                    description,
                    privacy,  // Include the privacy setting in the request
                }),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                alert(`Error: ${errorData.error}`);
                return;
            }
    
            const newList = await response.json();
            alert(`Favorite list "${newList.name}" created successfully!`);
            displayFavoriteLists();  // Refresh the displayed lists
        } catch (error) {
            console.error("Error creating favorite list:", error);
        }
    });
    
    async function deleteList(listId) {
        if (!confirm("Are you sure you want to delete this list?")) return;
    
        try {
            const response = await fetch(`${apiBaseUrl}/favorites/${listId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                },
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                alert(`Error: ${errorData.error}`);
                return;
            }
    
            alert("List deleted successfully!");
            displayFavoriteLists();
        } catch (error) {
            console.error("Error deleting list:", error);
        }
    }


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

    let currentDisplayedListId = null;  // Variable to track the currently displayed list

// Function to display the favorite lists
async function displayFavoriteLists() {
    try {
        const response = await fetch(`${apiBaseUrl}/favorites`, {
            headers: {
                "Authorization": `Bearer ${authToken}`,
            },
        });

        let favoriteLists = await response.json();

        // Sort lists by lastModified in descending order
        favoriteLists.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified));

        // Limit the number of lists based on login status (10 for logged out, 20 for logged in)
        const maxLists = authToken ? 20 : 10;
        favoriteLists = favoriteLists.slice(0, maxLists); // Show only the first 'maxLists' lists

        favoritesList.innerHTML = ""; // Clear previous lists

        favoriteLists.forEach((list) => {
            const listItem = document.createElement("li");

            const numberOfDestinations = list.destinations ? list.destinations.length : 0;

            // Build the list item content
            listItem.innerHTML = `
                <strong>${list.name}</strong> 
                (Rating: ${list.rating.toFixed(1)}, Created by: ${list.creator})<br>
                Last Modified: ${new Date(list.lastModified).toLocaleString()}<br>
                Number of Destinations: ${numberOfDestinations}<br>
                ${list.description ? `<em>${list.description}</em><br>` : ""}
            `;

            // Create delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteList(list.id));
            listItem.appendChild(deleteButton);

            // Add click event for displaying destinations in the list
            listItem.addEventListener("click", () => displayDestinationsInList(list.id));

            // Add reviews section
            const reviewsContainer = document.createElement("div");
            reviewsContainer.classList.add("reviews-container");

            if (list.reviews && list.reviews.length > 0) {
                reviewsContainer.innerHTML = "<h4>Reviews:</h4>";
                list.reviews.forEach((review) => {
                    const reviewItem = document.createElement("div");
                    reviewItem.classList.add("review-item");
                    reviewItem.innerHTML = `
                        <strong>${review.username}</strong> (Rating: ${review.rating}/5)<br>
                        <em>${review.comment}</em><br>
                        Reviewed on: ${new Date(review.date).toLocaleString()}
                    `;
                    reviewsContainer.appendChild(reviewItem);
                });
            } else {
                reviewsContainer.innerHTML = "<p>No reviews yet.</p>";
            }

            listItem.appendChild(reviewsContainer);

            favoritesList.appendChild(listItem);
        });
    } catch (error) {
        console.error("Error fetching favorite lists:", error);
    }
}




// Function to toggle the display of destinations in a selected favorite list
async function toggleDestinations(listId) {
    if (currentDisplayedListId === listId) {
        // If the same list is clicked, clear the destinations
        resultsList.innerHTML = ""; // Clear the displayed destinations
        currentDisplayedListId = null; // Reset the current displayed list
    } else {
        // Otherwise, display the destinations for the new list
        currentDisplayedListId = listId; // Set the new list as the current displayed list
        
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
}



    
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

        // Loop through destinations and create a similar display to search results
        sortedDestinations.forEach((destination) => {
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
            details.style.display = "none";  // Initially hidden
            details.innerHTML = `
                <p><strong>Region:</strong> ${destination.Region || "N/A"}</p>
                <p><strong>Latitude:</strong> ${destination.Latitude || "N/A"}, Longitude: ${destination.Longitude || "N/A"}</p>
                <p><strong>Description:</strong> ${destination.Description || "N/A"}</p>
            `;
            listItem.appendChild(details);

            // Add click event to toggle the visibility of the details
            summary.addEventListener("click", () => {
                details.style.display = details.style.display === "none" ? "block" : "none";
            });

            // Append the list item to the results list
            resultsList.appendChild(listItem);
        });
    } catch (error) {
        console.error("Error fetching favorite list destinations:", error);
    }
}
submitReviewButton.addEventListener("click", async () => {
    const listName = document.getElementById("reviewListName").value.trim();
    const username = document.getElementById("reviewUsername").value.trim();
    const rating = parseInt(document.getElementById("reviewRating").value, 10);
    const comment = document.getElementById("reviewComment").value.trim();

    if (!listName || !username || !rating || !comment) {
        alert("All fields are required!");
        return;
    }

    if (rating < 1 || rating > 5) {
        alert("Rating must be between 1 and 5.");
        return;
    }

    try {
        const listResponse = await fetch(`${apiBaseUrl}/favorites`);
        const lists = await listResponse.json();
        const list = lists.find((l) => l.name === listName);

        if (!list) {
            alert("List not found!");
            return;
        }

        const response = await fetch(`${apiBaseUrl}/favorites/${list.id}/review`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`,
            },
            body: JSON.stringify({ username, rating, comment }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            alert(`Error: ${errorData.error}`);
            return;
        }

        alert("Review submitted successfully!");
        displayFavoriteLists(); // Refresh lists to show updated reviews
    } catch (error) {
        console.error("Error submitting review:", error);
    }
});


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
    
        // Log to see the values of email and password being sent
        console.log('Logging in with:', { email, password });
    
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
                
                if (response.ok) {
                    displayMessage('Login successful!', 'success', 'loginMessage');
                    document.getElementById("auth-section").style.display = "none"; // Hide the login form
                    document.getElementById("app-section").style.display = "block";
                    // Store the token or handle further actions (redirect, etc.)
                } else {
                    if (data.error) {
                        if (data.error === 'Your email address is not verified. Please verify your email before logging in.') {
                            displayMessage('Your email address is not verified. Please verify your email before logging in.', 'error', 'loginMessage');
                        } else if (data.error === 'account-disabled') {
                            displayMessage('Your account is disabled. Please contact administrator.', 'error', 'loginMessage');
                        } else {
                            displayMessage('Invalid email or password. Please try again.', 'error', 'loginMessage');
                        }
                    }
                }
            } catch (error) {
                console.error('Error logging in:', error);
                displayMessage('Error logging in. Please try again later.', 'error', 'loginMessage');
            }
        } else {
            displayMessage('Please fill in both fields.', 'error', 'loginMessage');
        }
    });

    

    // Handle registration button click
    registerButton.addEventListener("click", async () => {
        const username = registerUsername.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value.trim();
        console.log({ username, email, password });  // Log the data to see if it's correct
    
        // Check if all fields are filled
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
    
                if (response.ok) {
                    // Handle successful registration (email verification message)
                    if (data.message) {
                        displayMessage(data.message, 'success', 'registrationMessage');
                    }
                } else {
                    // Handle error responses
                    if (data.error) {
                        if (data.error === 'invalid-email') {
                            displayMessage('Invalid email.', 'error', 'registrationMessage');
                        } else if (data.error === 'account-exists') {
                            displayMessage('Error: account already exists.', 'error', 'registrationMessage');
                        } else {
                            displayMessage('An unknown error occurred. Please try again.', 'error', 'registrationMessage');
                        }
                    }
                }
            } catch (error) {
                console.error("Error registering:", error);
                displayMessage('Error registering user. Please try again later.', 'error', 'registrationMessage');
            }
        } else {
            displayMessage('Please fill in all fields.', 'error', 'registrationMessage');
        }
    });
    document.getElementById('nacButton').addEventListener('click', () => {
        // Toggle the visibility of the register form when NAC is clicked
        const registerForm = document.getElementById('register-form');
        const nacButton = document.getElementById('nacButton');
        
        // Check if the register form is currently hidden
        if (registerForm.style.display === 'none') {
            registerForm.style.display = 'block';  // Show the register form
            nacButton.textContent = 'Hide Create Account';  // Change button text
        } else {
            registerForm.style.display = 'none';  // Hide the register form
            nacButton.textContent = 'NAC (New Account Creation)';  // Reset button text
        }
    });

// Function to display messages
function displayMessage(message, type, targetElementId) {
    const messageElement = document.getElementById(targetElementId);

    // Check if messageElement exists
    if (!messageElement) {
        console.error(`Element with ID ${targetElementId} not found.`);
        return;
    }

    // Display the message
    messageElement.style.display = 'block';
    messageElement.textContent = message;

    // Set different styles based on message type
    if (type === 'success') {
        messageElement.style.color = 'green';
    } else if (type === 'error') {
        messageElement.style.color = 'red';
    }
}


   // Handle password update button click
updatePasswordButton.addEventListener("click", async () => {
    const currentPassword = currentPasswordInput.value.trim();
    const newPassword = newPasswordInput.value.trim();
    console.log({ currentPassword, newPassword });  // Log the data to see if it's correct

    // Check if both current and new password fields are filled
    if (currentPassword && newPassword) {
        if (currentPassword === newPassword) {
            // If current and new password are the same, display an error message
            displayMessage('Error: new password must be different than old password', 'error', 'updatePasswordMessage');
        } else {
            try {
                const response = await fetch(`${apiBaseUrl}/auth/update-password`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ currentPassword, newPassword })
                });

                const data = await response.json();

                if (response.ok) {
                    // Handle successful password update
                    displayMessage('Password successfully updated', 'success', 'updatePasswordMessage');
                } else {
                    // Handle error responses (e.g., incorrect current password)
                    if (data.error) {
                        displayMessage('Error: Current password is incorrect', 'error', 'updatePasswordMessage');
                    } else {
                        displayMessage('An unknown error occurred. Please try again.', 'error', 'updatePasswordMessage');
                    }
                }
            } catch (error) {
                console.error("Error updating password:", error);
                displayMessage('Error updating password. Please try again later.', 'error', 'updatePasswordMessage');
            }
        }
    } else {
        displayMessage('Please fill in both the current and new passwords.', 'error', 'updatePasswordMessage');
    }
});
adminLoginButton.addEventListener("click", async () => {
    const adminUsername = adminUsernameField.value.trim();
    const adminPassword = adminPasswordField.value.trim();
    const userUsername = userUsernameField.value.trim(); // Get the username to grant admin rights

    // Check if admin credentials are correct
    if (adminUsername === "admin1" && adminPassword === "pass1") {
        try {
            // Fetch user by username
            const response = await fetch(`${apiBaseUrl}/auth/grant-admin`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}` // assuming authToken exists for the logged-in user
                },
                body: JSON.stringify({ username: userUsername }) // Send the username to be granted admin
            });

            const data = await response.json();
            if (response.ok) {
                displayMessage('Admin rights granted successfully!', 'success', 'adminMessage');
            } else {
                displayMessage(data.error || 'Failed to grant admin rights. User not found.', 'error', 'adminMessage');
            }
        } catch (error) {
            console.error("Error granting admin rights:", error);
            displayMessage('Error granting admin rights. Please try again later.', 'error', 'adminMessage');
        }
    } else {
        displayMessage('Incorrect admin username or password.', 'error', 'adminMessage');
    }
});
// Event listener for Show Users button
showUsersButton.addEventListener("click", async () => {
    try {
        const response = await fetch(`${apiBaseUrl}/auth/get-users`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}` // Ensure the logged-in user is authenticated
            }
        });

        const data = await response.json();
        console.log(data);  // Log the data to see the structure

        if (response.ok) {
            userList.innerHTML = ''; // Clear previous list

            // Ensure data.users exists
            if (data.users && Array.isArray(data.users)) {
                data.users.forEach(user => {
                    const listItem = document.createElement("li");
                    listItem.textContent = user.username;
            
                    // Add action buttons
                    const grantAdminButton = document.createElement("button");
                    grantAdminButton.textContent = "Grant Admin";
                    grantAdminButton.addEventListener("click", () => grantAdmin(user.username));
            
                    const disableButton = document.createElement("button");
                    disableButton.textContent = "Disable";
                    disableButton.addEventListener("click", () => disableUser(user.username));
            
                    const enableButton = document.createElement("button");
                    enableButton.textContent = "Enable";
                    enableButton.addEventListener("click", () => enableUser(user.username));
            
                    // Append buttons to list item
                    listItem.appendChild(grantAdminButton);
                    listItem.appendChild(disableButton);
                    listItem.appendChild(enableButton);
            
                    // Append list item to userList
                    userList.appendChild(listItem);
                });
            } else {
                console.error("No users found in response.");
            }
        } else {
            console.error("Error fetching users:", data.error);
        }
    } catch (error) {
        console.error("Error fetching users:", error);
    }
});

// Function to grant admin rights
async function grantAdmin(username) {
    try {
        const response = await fetch(`${apiBaseUrl}/auth/grant-admin`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}` // assuming the admin is logged in
            },
            body: JSON.stringify({ username }) // Send the username to grant admin
        });

        const data = await response.json();
        if (response.ok) {
            displayMessage('Admin rights granted successfully!', 'success', 'adminMessage');
        } else {
            displayMessage(data.error || 'Failed to grant admin rights. User not found.', 'error', 'adminMessage');
        }
    } catch (error) {
        console.error("Error granting admin rights:", error);
        displayMessage('Error granting admin rights. Please try again later.', 'error', 'adminMessage');
    }
}

// Function to disable a user
async function disableUser(username) {
    try {
        const response = await fetch(`${apiBaseUrl}/auth/disable-user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}` // assuming the admin is logged in
            },
            body: JSON.stringify({ username }) // Send the username to disable
        });

        const data = await response.json();
        if (response.ok) {
            displayMessage('User disabled successfully!', 'success', 'adminMessage');
        } else {
            displayMessage(data.error || 'Failed to disable user. User not found.', 'error', 'adminMessage');
        }
    } catch (error) {
        console.error("Error disabling user:", error);
        displayMessage('Error disabling user. Please try again later.', 'error', 'adminMessage');
    }
}
// Function to disable a user
async function enableUser(username) {
    try {
        const response = await fetch(`${apiBaseUrl}/auth/enable-user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}` // assuming the admin is logged in
            },
            body: JSON.stringify({ username }) // Send the username to disable
        });

        const data = await response.json();
        if (response.ok) {
            displayMessage('User Enabled successfully!', 'success', 'adminMessage');
        } else {
            displayMessage(data.error || 'Failed to enable user. User not found.', 'error', 'adminMessage');
        }
    } catch (error) {
        console.error("Error enabling user:", error);
        displayMessage('Error enabling user. Please try again later.', 'error', 'adminMessage');
    }
}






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
