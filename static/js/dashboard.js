// ==================== GLOBAL VARIABLES ====================
let weatherData = null;
let weatherMap = null;
let tempChart = null;
let humidityChart = null;
const DOM = {
    searchForm: document.getElementById('searchForm'),
    cityInput: document.getElementById('cityInput'),
    errorMsg: document.getElementById('errorMsg'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    weatherDashboard: document.getElementById('weatherDashboard'),
    welcomeSection: document.getElementById('welcomeSection'),
    cityName: document.getElementById('cityName'),
    lastUpdate: document.getElementById('lastUpdate'),
    temperature: document.getElementById('temperature'),
    weatherIcon: document.getElementById('weatherIcon'),
    weatherCondition: document.getElementById('weatherCondition'),
    feelsLike: document.getElementById('feelsLike'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
    pressure: document.getElementById('pressure'),
    windDirection: document.getElementById('windDirection'),
    forecastGrid: document.getElementById('forecastGrid'),
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupEventListeners();
    console.log('Dashboard initialized');
});

function setupEventListeners() {
    DOM.searchForm.addEventListener('submit', handleSearch);
    
    document.querySelectorAll('.region-toggle').forEach(button => {
        button.addEventListener('click', toggleRegion);
    });
    
    document.querySelectorAll('.city-btn').forEach(button => {
        button.addEventListener('click', handleCityClick);
    });
    
    DOM.cityInput.addEventListener('input', clearError);
}

// ==================== SEARCH & NAVIGATION ====================
async function handleSearch(e) {
    e.preventDefault();
    const city = DOM.cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    await fetchWeather(city);
}

function toggleRegion(e) {
    const region = e.currentTarget.dataset.region;
    const citiesList = document.getElementById(`region-${region}`);
    const isOpen = citiesList.style.display !== 'none';
    
    document.querySelectorAll('.cities-list').forEach(list => {
        list.style.display = 'none';
    });
    document.querySelectorAll('.region-toggle').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (!isOpen) {
        citiesList.style.display = 'flex';
        e.currentTarget.classList.add('active');
    }
}

function handleCityClick(e) {
    const lat = e.currentTarget.dataset.lat;
    const lon = e.currentTarget.dataset.lon;
    const city = e.currentTarget.dataset.city;
    fetchWeatherByCoordinates(city, lat, lon);
}

// ==================== WEATHER FETCHING ====================
async function fetchWeather(city) {
    showLoading(true);
    clearError();
    
    try {
        const response = await fetch('/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ city })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Search failed');
        }
        
        weatherData = await response.json();
        displayWeather();
    } catch (error) {
        showError(error.message || 'Failed to fetch weather');
    } finally {
        showLoading(false);
    }
}

async function fetchWeatherByCoordinates(city, lat, lon) {
    showLoading(true);
    clearError();
    
    try {
        const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
        
        if (!response.ok) throw new Error('Failed to fetch weather');
        
        weatherData = await response.json();
        displayWeather();
    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

// ==================== WEATHER DISPLAY ====================
function displayWeather() {
    if (!weatherData) return;
    
    DOM.welcomeSection.style.display = 'none';
    DOM.weatherDashboard.style.display = 'block';
    
    updateWeatherInfo();
    updateMetrics();
    updateMap();
    updateCharts();
    updateForecast();
    updateAnalysis();
}

function updateWeatherInfo() {
    DOM.cityName.textContent = weatherData.city || 'Unknown';
    DOM.lastUpdate.textContent = `Updated: ${new Date(weatherData.timestamp).toLocaleString()}`;
    DOM.temperature.textContent = Math.round(weatherData.temperature);
    DOM.weatherIcon.innerHTML = getWeatherIcon(weatherData.weather_code);
    DOM.weatherCondition.textContent = weatherData.weather_condition;
    DOM.feelsLike.textContent = `Feels like ${Math.round(weatherData.apparent_temperature)}°C`;
}

function updateMetrics() {
    DOM.humidity.textContent = `${weatherData.humidity}%`;
    DOM.windSpeed.textContent = `${weatherData.wind_speed}`;
    DOM.pressure.textContent = `${weatherData.pressure}`;
    DOM.windDirection.textContent = `${Math.round(weatherData.wind_direction)}°`;
}

// ==================== MAP FUNCTIONALITY ====================
function initializeMap() {
    const mapElement = document.getElementById('weatherMap');
    if (!mapElement) return;
    
    weatherMap = L.map('weatherMap').setView([20, 0], 2);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(weatherMap);
}

function updateMap() {
    if (!weatherMap || !weatherData) return;
    
    const { latitude, longitude, city } = weatherData;
    
    weatherMap.setView([latitude, longitude], 8, { animate: true });
    
    document.querySelectorAll('.leaflet-marker').forEach(marker => marker.remove());
    
    L.marker([latitude, longitude])
        .bindPopup(`<strong>${city}</strong><br>${weatherData.weather_condition}`)
        .addTo(weatherMap)
        .openPopup();
}

// ==================== CHARTS ====================
function updateCharts() {
    if (!weatherData.hourly) return;
    
    updateTemperatureChart();
    updateHumidityChart();
}

function updateTemperatureChart() {
    const ctx = document.getElementById('tempChart');
    if (!ctx) return;
    
    const times = weatherData.hourly.map(h => h.time);
    const temps = weatherData.hourly.map(h => h.temperature);
    
    if (tempChart) tempChart.destroy();
    
    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: 'Temperature (°C)',
                data: temps,
                borderColor: '#3d94ff',
                backgroundColor: 'rgba(61, 148, 255, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#0066cc',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#b0b8cc', font: { size: 12 } }
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(45, 55, 72, 0.3)' },
                    ticks: { color: '#b0b8cc' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#b0b8cc' }
                }
            }
        }
    });
}

function updateHumidityChart() {
    const ctx = document.getElementById('humidityChart');
    if (!ctx) return;
    
    const times = weatherData.hourly.map(h => h.time);
    const humidity = weatherData.hourly.map(h => h.humidity);
    const windSpeed = weatherData.hourly.map(h => h.wind_speed);
    
    if (humidityChart) humidityChart.destroy();
    
    humidityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: times,
            datasets: [
                {
                    label: 'Humidity (%)',
                    data: humidity,
                    borderColor: '#00b4d8',
                    backgroundColor: 'rgba(0, 180, 216, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    label: 'Wind Speed (km/h)',
                    data: windSpeed,
                    borderColor: '#06d6a0',
                    backgroundColor: 'rgba(6, 214, 160, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    labels: { color: '#b0b8cc', font: { size: 12 } }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: { color: 'rgba(45, 55, 72, 0.3)' },
                    ticks: { color: '#b0b8cc' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: { color: '#b0b8cc' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#b0b8cc' }
                }
            }
        }
    });
}

// ==================== FORECAST ====================
function updateForecast() {
    if (!weatherData.forecast) return;
    
    DOM.forecastGrid.innerHTML = weatherData.forecast.map(day => `
        <div class="forecast-day">
            <div class="day">${day.day}</div>
            <div class="icon">${getSmallWeatherIcon(day)}</div>
            <div class="temps">
                <span class="max">${Math.round(day.temp_max)}°</span>
                <span class="min">${Math.round(day.temp_min || day.temp_max)}°</span>
            </div>
            <div class="precip">💧 ${day.precipitation.toFixed(1)}mm</div>
        </div>
    `).join('');
}

// ==================== ANALYSIS ====================
function updateAnalysis() {
    const temp = weatherData.temperature;
    const humidity = weatherData.humidity;
    const windSpeed = weatherData.wind_speed;
    const precipitation = weatherData.precipitation;
    
    // Condition analysis
    let conditionAnalysis = '';
    if (temp > 30) conditionAnalysis = '☀️ Hot and warm. Stay hydrated!';
    else if (temp > 20) conditionAnalysis = '🌤️ Pleasant weather. Great for outdoor activities!';
    else if (temp > 10) conditionAnalysis = '🌥️ Cool weather. Bring a light jacket.';
    else conditionAnalysis = '❄️ Cold weather. Bundle up!';
    
    // Trend analysis
    let trendAnalysis = '';
    if (weatherData.forecast && weatherData.forecast.length > 0) {
        const tomorrow = weatherData.forecast[0];
        if (tomorrow.temp_max > temp + 3) trendAnalysis = '📈 Temperature rising tomorrow.';
        else if (tomorrow.temp_max < temp - 3) trendAnalysis = '📉 Temperature dropping tomorrow.';
        else trendAnalysis = '➡️ Stable temperature expected.';
    }
    
    // Precipitation analysis
    let precipAnalysis = '';
    if (precipitation > 5) precipAnalysis = '🌧️ Heavy rain expected. Carry an umbrella!';
    else if (precipitation > 0) precipAnalysis = '🌧️ Light rain possible.';
    else precipAnalysis = '☀️ No rain expected today.';
    
    // Wind analysis
    let windAnalysis = '';
    if (windSpeed > 30) windAnalysis = '💨 Strong winds. Secure loose objects.';
    else if (windSpeed > 15) windAnalysis = '🌪️ Moderate winds.';
    else windAnalysis = '🍃 Light breeze.';
    
    document.getElementById('analysisCondition').textContent = conditionAnalysis;
    document.getElementById('analysisTrend').textContent = trendAnalysis || 'Loading...';
    document.getElementById('analysisPrecip').textContent = precipAnalysis;
    document.getElementById('analysisWind').textContent = windAnalysis;
}

// ==================== WEATHER ICONS ====================
function getWeatherIcon(code) {
    const icons = {
        0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️',
        51: '🌧️', 53: '🌧️', 55: '🌧️', 61: '🌧️', 63: '🌧️', 65: '⛈️',
        71: '❄️', 73: '❄️', 75: '❄️', 77: '🌨️', 80: '🌧️', 81: '⛈️', 82: '⛈️',
        85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️'
    };
    return icons[code] || '🌥️';
}

function getSmallWeatherIcon(forecastDay) {
    // Simple emoji icons for forecast
    if (forecastDay.precipitation > 10) return '🌧️';
    return getWeatherIcon(0);
}

// ==================== UI HELPERS ====================
function showLoading(show) {
    DOM.loadingSpinner.style.display = show ? 'flex' : 'none';
}

function showError(message) {
    DOM.errorMsg.textContent = message;
    DOM.errorMsg.classList.add('show');
}

function clearError() {
    DOM.errorMsg.classList.remove('show');
}

console.log('Dashboard script loaded');
