document.addEventListener("DOMContentLoaded", function() {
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

  console.log('searchBar:', searchBar);
  console.log('searchButton:', searchButton);
  console.log('resultsList:', resultsList);

  // Check if any elements are missing
  if (!searchBar || !searchButton || !resultsList) {
      console.error("One or more elements are missing in the DOM!");
      return;
  }

  // Add search functionality
  searchButton.addEventListener("click", async () => {
      const query = searchBar.value.trim();
      if (!query) return;

      resultsList.innerHTML = ""; // Clear previous results

      try {
          const response = await fetch(`http://localhost:3000/search?query=${encodeURIComponent(query)}&n=10`);
          const destinations = await response.json();

          if (!Array.isArray(destinations) || destinations.length === 0) {
              resultsList.innerHTML = "<li>No results found</li>";
              return;
          }

          // Clear map markers
          map.eachLayer((layer) => {
              if (layer instanceof L.Marker) map.removeLayer(layer);
          });

          // Display search results and map markers
          for (const { id, name } of destinations) {
              const destinationResponse = await fetch(`http://localhost:3000/destination/${id}`);
              const destination = await destinationResponse.json();

              const listItem = document.createElement("li");
              listItem.innerHTML = `
                  <strong>${destination.Destination}</strong><br>
                  Region: ${destination.Region || "N/A"}<br>
                  Country: ${destination.Country || "N/A"}<br>
                  Latitude: ${destination.Latitude || "N/A"}, Longitude: ${destination.Longitude || "N/A"}<br>
                  Description: ${destination.Description || "N/A"}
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
      } catch (error) {
          console.error("Error fetching search results:", error);
          resultsList.innerHTML = "<li>Error fetching results</li>";
      }
  });
});
