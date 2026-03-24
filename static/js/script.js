// ==================== DOM ELEMENTS ====================
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = document.getElementById('loadingSpinner');
const weatherDisplay = document.getElementById('weatherDisplay');
const welcomeMessage = document.getElementById('welcomeMessage');
const quickButtons = document.querySelectorAll('.quick-btn');

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', function() {
    // Initialize event listeners
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }

    // Quick search buttons
    quickButtons.forEach(button => {
        button.addEventListener('click', function() {
            cityInput.value = this.dataset.city;
            handleSearch(new Event('submit'));
        });
    });

    // Input validation
    if (cityInput) {
        cityInput.addEventListener('input', function() {
            clearError();
        });
    }

    console.log('Weather Application Initialized');
});

// ==================== SEARCH HANDLER ====================
async function handleSearch(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    // Validation
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    // Show loading state
    showLoading(true);
    clearError();

    try {
        // Use POST method to send the search request
        const response = await fetch('/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ city: city })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error: ${response.status}`);
        }

        const weatherData = await response.json();
        displayWeather(weatherData);
        showLoading(false);

    } catch (error) {
        console.error('Search error:', error);
        showError(error.message || 'Failed to fetch weather data. Please try again.');
        showLoading(false);
    }
}

// ==================== WEATHER DISPLAY ====================
function displayWeather(weather) {
    // Hide welcome message
    if (welcomeMessage) {
        welcomeMessage.classList.add('hidden');
    }

    // Show weather display
    if (weatherDisplay) {
        weatherDisplay.classList.remove('hidden');
    }

    // Update all weather elements
    updateWeatherElements(weather);

    // Scroll to results
    weatherDisplay?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateWeatherElements(weather) {
    // Location
    document.getElementById('locationName').textContent = weather.city || 'Unknown';
    document.getElementById('currentTime').textContent = `Updated: ${new Date(weather.timestamp).toLocaleString()}`;

    // Weather icon based on condition code
    const weatherIcon = getWeatherIcon(weather.weather_code);
    document.getElementById('weatherIcon').innerHTML = weatherIcon;

    // Temperature and condition
    document.getElementById('temperature').textContent = Math.round(weather.temperature);
    document.getElementById('weatherCondition').textContent = weather.weather_condition;
    document.getElementById('feelsLike').textContent = Math.round(weather.apparent_temperature);

    // Weather details
    document.getElementById('humidity').textContent = weather.humidity;
    document.getElementById('windSpeed').textContent = weather.wind_speed.toFixed(1);
    document.getElementById('windDirection').textContent = Math.round(weather.wind_direction);
    document.getElementById('coordinates').textContent = 
        `${weather.latitude.toFixed(2)}°, ${weather.longitude.toFixed(2)}°`;

    // Forecast data
    if (weather.forecast) {
        document.getElementById('maxTemp').textContent = weather.forecast.temp_max.toFixed(1);
        document.getElementById('minTemp').textContent = 
            weather.forecast.temp_min ? weather.forecast.temp_min.toFixed(1) : 'N/A';
        document.getElementById('precipitation').textContent = 
            weather.forecast.precipitation ? weather.forecast.precipitation.toFixed(1) : '0';
    } else {
        document.getElementById('maxTemp').textContent = 'N/A';
        document.getElementById('minTemp').textContent = 'N/A';
        document.getElementById('precipitation').textContent = 'N/A';
    }
}

// ==================== WEATHER ICON GENERATOR ====================
function getWeatherIcon(weatherCode) {
    const iconMap = {
        0: '<i class="fas fa-sun"></i>',                    // Clear sky
        1: '<i class="fas fa-cloud-sun"></i>',             // Mainly clear
        2: '<i class="fas fa-cloud-sun"></i>',             // Partly cloudy
        3: '<i class="fas fa-cloud"></i>',                 // Overcast
        45: '<i class="fas fa-fog"></i>',                  // Foggy
        48: '<i class="fas fa-fog"></i>',                  // Foggy
        51: '<i class="fas fa-cloud-rain"></i>',           // Light drizzle
        53: '<i class="fas fa-cloud-rain"></i>',           // Moderate drizzle
        55: '<i class="fas fa-cloud-rain"></i>',           // Dense drizzle
        61: '<i class="fas fa-cloud-rain"></i>',           // Slight rain
        63: '<i class="fas fa-cloud-rain"></i>',           // Moderate rain
        65: '<i class="fas fa-cloud-rain"></i>',           // Heavy rain
        71: '<i class="fas fa-snowflake"></i>',            // Slight snow
        73: '<i class="fas fa-snowflake"></i>',            // Moderate snow
        75: '<i class="fas fa-snowflake"></i>',            // Heavy snow
        77: '<i class="fas fa-snowflake"></i>',            // Snow grains
        80: '<i class="fas fa-cloud-rain"></i>',           // Slight rain showers
        81: '<i class="fas fa-cloud-rain"></i>',           // Moderate rain showers
        82: '<i class="fas fa-cloud-rain"></i>',           // Violent rain showers
        85: '<i class="fas fa-snowflake"></i>',            // Slight snow showers
        86: '<i class="fas fa-snowflake"></i>',            // Heavy snow showers
        95: '<i class="fas fa-bolt"></i>',                 // Thunderstorm
        96: '<i class="fas fa-bolt"></i>',                 // Thunderstorm with hail
        99: '<i class="fas fa-bolt"></i>'                  // Thunderstorm with hail
    };

    return iconMap[weatherCode] || '<i class="fas fa-cloud"></i>';
}

// ==================== UI STATE HANDLERS ====================
function showLoading(show) {
    if (loadingSpinner) {
        if (show) {
            loadingSpinner.classList.remove('hidden');
            loadingSpinner.classList.add('show');
        } else {
            loadingSpinner.classList.add('hidden');
            loadingSpinner.classList.remove('show');
        }
    }
}

function showError(message) {
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        errorMessage.style.display = 'block';
    }
}

function clearError() {
    if (errorMessage) {
        errorMessage.classList.remove('show');
        errorMessage.style.display = 'none';
    }
}

// ==================== UTILITY FUNCTIONS ====================
function getWindDirectionName(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}

// ==================== FETCH WEATHER VIA GET METHOD ====================
async function fetchWeatherByGet(city) {
    try {
        const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const weatherData = await response.json();
        return weatherData;

    } catch (error) {
        console.error('GET request error:', error);
        throw error;
    }
}

// ==================== FETCH WEATHER VIA POST METHOD ====================
async function fetchWeatherByPost(city) {
    try {
        const response = await fetch('/api/weather', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ city: city })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const weatherData = await response.json();
        return weatherData;

    } catch (error) {
        console.error('POST request error:', error);
        throw error;
    }
}

// ==================== ANIMATION UTILITIES ====================
function animateElement(element) {
    element.style.animation = 'none';
    setTimeout(() => {
        element.style.animation = '';
    }, 10);
}

// ==================== DEBOUNCE FUNCTION ====================
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// ==================== AUTO-COMPLETE SEARCH (FUTURE ENHANCEMENT) ====================
const debouncedSearch = debounce(async (searchTerm) => {
    if (searchTerm.length > 2) {
        // Potential auto-complete feature
        console.log('Searching for:', searchTerm);
    }
}, 300);

if (cityInput) {
    cityInput.addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });
}

// ==================== EXPORT WEATHER DATA ====================
function exportWeatherAsJSON() {
    const weatherElement = document.getElementById('weatherDisplay');
    if (!weatherElement.classList.contains('hidden')) {
        const data = {
            location: document.getElementById('locationName').textContent,
            timestamp: document.getElementById('currentTime').textContent,
            temperature: document.getElementById('temperature').textContent,
            condition: document.getElementById('weatherCondition').textContent,
            humidity: document.getElementById('humidity').textContent,
            windSpeed: document.getElementById('windSpeed').textContent,
        };

        const json = JSON.stringify(data, null, 2);
        downloadJSON(json, 'weather_data.json');
    }
}

function downloadJSON(json, filename) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(json));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// ==================== PERFORMANCE MONITORING ====================
function logPerformance() {
    if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        const loadTime = timing.loadEventEnd - timing.navigationStart;
        console.log(`Page load time: ${loadTime}ms`);
    }
}

window.addEventListener('load', logPerformance);

console.log('Script loaded successfully');
