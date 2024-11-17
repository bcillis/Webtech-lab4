document.addEventListener("DOMContentLoaded", function () {
  // Initialize map with OpenStreetMap
  const map = L.map("map").setView([48.8566, 2.3522], 13); // Default to Paris, France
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
  const paginationPrevButton = document.getElementById("paginationPrev");
  const paginationNextButton = document.getElementById("paginationNext");

  const sortSelect = document.getElementById("sortSelect");

  let currentPage = 1;
  let resultsPerPage = 10;

  // API base URL
  const apiBaseUrl = "http://localhost:3000";

  // Function to fetch destinations based on search query and page
  async function fetchDestinations(query, page = 1, resultsPerPage = 10, sortBy = "name") {
      try {
          const response = await fetch(`${apiBaseUrl}/search?query=${encodeURIComponent(query)}&page=${page}&n=${resultsPerPage}&sortBy=${sortBy}`);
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
          listItem.innerHTML = `
              <strong>${destination.Destination}</strong><br>
              Region: ${destination.Region || "N/A"}<br>
              Country: ${destination.Country || "N/A"}<br>
              Latitude: ${destination.Latitude || "N/A"}, Longitude: ${destination.Longitude || "N/A"}<br>
              Description: ${destination.Description || "N/A"}
              <button data-destination-id="${id}" class="add-to-favorite">Add to Favorite</button>
          `;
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
      paginationPrevButton.disabled = currentPage === 1;
      paginationNextButton.disabled = false; // Will be set properly based on the available results

      paginationPrevButton.addEventListener("click", () => {
          if (currentPage > 1) {
              currentPage--;
              displaySearchResults(query);
          }
      });

      paginationNextButton.addEventListener("click", async () => {
          currentPage++;
          const destinations = await fetchDestinations(query, currentPage, resultsPerPage);
          if (destinations.length === 0) {
              paginationNextButton.disabled = true;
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
          const response = await fetch(`${apiBaseUrl}/favorites`);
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
          const response = await fetch(`${apiBaseUrl}/favorites/${listId}`);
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

  // Initialize the favorite lists display
  displayFavoriteLists();
});
