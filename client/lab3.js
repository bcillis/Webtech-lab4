
const host = `http://${location.host.split(':')[0]}:3000`;
document.addEventListener("DOMContentLoaded", () => {
    const map = L.map('map').setView([48.8566, 2.3522], 6); // Set default location and zoom level
  
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
  
    const searchForm = document.getElementById("searchForm");
    const resultsContainer = document.getElementById("resultsContainer");
    const resultsPerPage = document.getElementById("resultsPerPage");
    const prevPageButton = document.getElementById("prevPage");
    const nextPageButton = document.getElementById("nextPage");
  
    let currentPage = 1;
    let totalResults = 0;
    let currentResults = [];
  
    async function searchDestinations() {
        const searchBox = document.getElementById('searchBox');
        const query = searchBox.value.trim(); // Get search query
        const resultsPerPage = parseInt(document.getElementById('resultsPerPage').value) || 10;
    
        if (!query) {
            alert("Please enter a search term.");
            return;
        }
    
        try {
            const response = await fetch(`${host}/search?query=${encodeURIComponent(query)}&n=${resultsPerPage}`);
            if (!response.ok) {
                throw new Error(`Error fetching search results: ${response.statusText}`);
            }
    
            const results = await response.json();
            const resultsContainer = document.getElementById('resultsContainer');
            resultsContainer.innerHTML = ''; // Clear previous results
    
            if (results.length === 0) {
                resultsContainer.innerHTML = '<p>No destinations found.</p>';
                return;
            }
    
            results.forEach(destination => {
                const resultDiv = document.createElement('div');
                resultDiv.className = 'search-result';
                resultDiv.innerHTML = `
                    <h3>${sanitizeHTML(destination)}</h3>
                    <button onclick="loadDestinationDetails('${sanitizeHTML(destination)}')">View Details</button>
                `;
                resultsContainer.appendChild(resultDiv);
            });
        } catch (error) {
            console.error("Error during search:", error);
            alert("An error occurred while searching. Please try again.");
        }
    }

    function loadDestinationDetails(destination) {
        // This function will load the destination details when the user clicks "View Details".
        alert(`Loading details for ${destination}`);
    }
    
  
    searchForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const query = document.getElementById("searchQuery").value;
      const filter = document.getElementById("searchFilter").value;
      const limit = resultsPerPage.value;
      currentPage = 1;
  
      const data = await fetchSearchResults(query, filter, currentPage, limit);
      totalResults = data.total;
      currentResults = data.results;
      displayResults(currentResults);
    });
  
    nextPageButton.addEventListener("click", async () => {
      currentPage++;
      const query = document.getElementById("searchQuery").value;
      const filter = document.getElementById("searchFilter").value;
      const limit = resultsPerPage.value;
  
      const data = await fetchSearchResults(query, filter, currentPage, limit);
      currentResults = data.results;
      displayResults(currentResults);
    });
  
    prevPageButton.addEventListener("click", async () => {
      if (currentPage > 1) {
        currentPage--;
        const query = document.getElementById("searchQuery").value;
        const filter = document.getElementById("searchFilter").value;
        const limit = resultsPerPage.value;
  
        const data = await fetchSearchResults(query, filter, currentPage, limit);
        currentResults = data.results;
        displayResults(currentResults);
      }
    });
  });
  