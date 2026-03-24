from flask import Flask, render_template, request, jsonify
import requests
import os
from datetime import datetime, timedelta
import json

app = Flask(__name__)

# OpenWeatherMap API configuration
# Note: Using a public API endpoint (no key required for basic forecast)
WEATHER_API_BASE = "https://api.open-meteo.com/v1/forecast"
GEO_API_BASE = "https://geocoding-api.open-meteo.com/v1/search"

# Popular locations database (including India)
POPULAR_LOCATIONS = {
    "India": [
        {"name": "Delhi", "lat": 28.7041, "lon": 77.1025},
        {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777},
        {"name": "Bangalore", "lat": 12.9716, "lon": 77.5946},
        {"name": "Hyderabad", "lat": 17.3850, "lon": 78.4867},
        {"name": "Chennai", "lat": 13.0827, "lon": 80.2707},
        {"name": "Kolkata", "lat": 22.5726, "lon": 88.3639},
        {"name": "Pune", "lat": 18.5204, "lon": 73.8567},
        {"name": "Ahmedabad", "lat": 23.0225, "lon": 72.5714},
        {"name": "Jaipur", "lat": 26.9124, "lon": 75.7873},
        {"name": "Lucknow", "lat": 26.8467, "lon": 80.9462},
    ],
    "Asia": [
        {"name": "Tokyo", "lat": 35.6762, "lon": 139.6503},
        {"name": "Singapore", "lat": 1.3521, "lon": 103.8198},
        {"name": "Bangkok", "lat": 13.7563, "lon": 100.5018},
        {"name": "Shanghai", "lat": 31.2304, "lon": 121.4737},
        {"name": "Hong Kong", "lat": 22.3193, "lon": 114.1694},
        {"name": "Seoul", "lat": 37.5665, "lon": 126.9780},
        {"name": "Dubai", "lat": 25.2048, "lon": 55.2708},
    ],
    "Europe": [
        {"name": "London", "lat": 51.5074, "lon": -0.1278},
        {"name": "Paris", "lat": 48.8566, "lon": 2.3522},
        {"name": "Berlin", "lat": 52.5200, "lon": 13.4050},
        {"name": "Rome", "lat": 41.9028, "lon": 12.4964},
        {"name": "Madrid", "lat": 40.4168, "lon": -3.7038},
        {"name": "Amsterdam", "lat": 52.3676, "lon": 4.9041},
        {"name": "Vienna", "lat": 48.2082, "lon": 16.3738},
    ],
    "Americas": [
        {"name": "New York", "lat": 40.7128, "lon": -74.0060},
        {"name": "Los Angeles", "lat": 34.0522, "lon": -118.2437},
        {"name": "Toronto", "lat": 43.6532, "lon": -79.3832},
        {"name": "Mexico City", "lat": 19.4326, "lon": -99.1332},
        {"name": "São Paulo", "lat": -23.5505, "lon": -46.6333},
        {"name": "Buenos Aires", "lat": -34.6037, "lon": -58.3816},
    ],
    "Africa": [
        {"name": "Cairo", "lat": 30.0444, "lon": 31.2357},
        {"name": "Lagos", "lat": 6.5244, "lon": 3.3792},
        {"name": "Johannesburg", "lat": -26.2023, "lon": 28.0436},
        {"name": "Cape Town", "lat": -33.9249, "lon": 18.4241},
    ],
}

def get_coordinates(city_name):
    """Get latitude and longitude for a city"""
    try:
        params = {
            "name": city_name,
            "count": 1,
            "language": "en",
            "format": "json"
        }
        response = requests.get(GEO_API_BASE, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        if "results" in data and len(data["results"]) > 0:
            result = data["results"][0]
            return {
                "latitude": result["latitude"],
                "longitude": result["longitude"],
                "city": result["name"],
                "country": result.get("country", ""),
                "admin1": result.get("admin1", "")
            }
        return None
    except Exception as e:
        print(f"Error getting coordinates: {e}")
        return None

def get_weather_data(lat, lon, city_name):
    """Fetch comprehensive weather data from Open-Meteo API"""
    try:
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,precipitation,weather_code",
            "hourly": "temperature_2m,precipitation,weather_code,wind_speed_10m,relative_humidity_2m",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code,wind_speed_10m_max",
            "temperature_unit": "celsius",
            "wind_speed_unit": "kmh",
            "timezone": "auto",
            "forecast_days": 7
        }
        
        response = requests.get(WEATHER_API_BASE, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        # Extract current weather
        current = data["current"]
        weather_code = current["weather_code"]
        
        # Convert weather code to description
        weather_description = get_weather_description(weather_code)
        
        weather_info = {
            "city": city_name,
            "latitude": lat,
            "longitude": lon,
            "temperature": round(current["temperature_2m"], 1),
            "apparent_temperature": round(current["apparent_temperature"], 1),
            "weather_condition": weather_description,
            "humidity": current["relative_humidity_2m"],
            "wind_speed": round(current["wind_speed_10m"], 1),
            "wind_direction": round(current["wind_direction_10m"]),
            "pressure": round(current.get("pressure_msl", 1013), 1),
            "precipitation": current.get("precipitation", 0),
            "weather_code": weather_code,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        # Add daily forecast
        daily = data.get("daily", {})
        if daily and "temperature_2m_max" in daily:
            forecast_data = []
            for i in range(min(7, len(daily["temperature_2m_max"]))):
                forecast_data.append({
                    "day": (datetime.now() + timedelta(days=i)).strftime("%a, %d %b"),
                    "temp_max": round(daily["temperature_2m_max"][i], 1),
                    "temp_min": round(daily["temperature_2m_min"][i], 1) if "temperature_2m_min" in daily else None,
                    "precipitation": round(daily.get("precipitation_sum", [None])[i], 1) if i < len(daily.get("precipitation_sum", [])) else 0,
                    "wind_speed": round(daily.get("wind_speed_10m_max", [0])[i], 1) if i < len(daily.get("wind_speed_10m_max", [])) else 0
                })
            weather_info["forecast"] = forecast_data
        
        # Add hourly data for charts (next 24 hours)
        hourly = data.get("hourly", {})
        if hourly and "temperature_2m" in hourly:
            hourly_data = []
            for i in range(min(24, len(hourly["temperature_2m"]))):
                hourly_data.append({
                    "time": (datetime.now() + timedelta(hours=i)).strftime("%H:%M"),
                    "temperature": round(hourly["temperature_2m"][i], 1),
                    "humidity": hourly.get("relative_humidity_2m", [0])[i] if i < len(hourly.get("relative_humidity_2m", [])) else 0,
                    "precipitation": hourly.get("precipitation", [0])[i] if i < len(hourly.get("precipitation", [])) else 0,
                    "wind_speed": round(hourly.get("wind_speed_10m", [0])[i], 1) if i < len(hourly.get("wind_speed_10m", [])) else 0
                })
            weather_info["hourly"] = hourly_data
        
        return weather_info
        
    except Exception as e:
        print(f"Error fetching weather data: {e}")
        return None

def get_weather_description(code):
    """Convert WMO weather code to description"""
    weather_codes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Foggy",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snow",
        73: "Moderate snow",
        75: "Heavy snow",
        77: "Snow grains",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        85: "Slight snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Thunderstorm with hail"
    }
    return weather_codes.get(code, "Unknown")

@app.route('/')
def index():
    """Home page with search functionality"""
    locations = POPULAR_LOCATIONS
    return render_template('dashboard.html', locations=locations)

@app.route('/search', methods=['POST'])
def search_weather():
    """Search weather for a city - POST method"""
    data = request.get_json()
    city_name = data.get('city', '').strip()
    
    if not city_name:
        return jsonify({"error": "Please enter a city name"}), 400
    
    # Get coordinates for the city
    coordinates = get_coordinates(city_name)
    if not coordinates:
        return jsonify({"error": f"City '{city_name}' not found"}), 404
    
    # Get weather data
    weather_data = get_weather_data(
        coordinates["latitude"],
        coordinates["longitude"],
        f"{coordinates['city']}, {coordinates.get('admin1', '')}, {coordinates.get('country', '')}"
    )
    
    if not weather_data:
        return jsonify({"error": "Failed to fetch weather data"}), 500
    
    return jsonify(weather_data), 200

@app.route('/weather/<city_name>')
def get_weather(city_name):
    """Get weather for a specific city - GET method"""
    city_name = city_name.strip()
    
    if not city_name:
        return render_template('dashboard.html', error="Please enter a city name")
    
    # Get coordinates for the city
    coordinates = get_coordinates(city_name)
    if not coordinates:
        return render_template('dashboard.html', error=f"City '{city_name}' not found")
    
    # Get weather data
    weather_data = get_weather_data(
        coordinates["latitude"],
        coordinates["longitude"],
        f"{coordinates['city']}, {coordinates.get('admin1', '')}, {coordinates.get('country', '')}"
    )
    
    if not weather_data:
        return render_template('dashboard.html', error="Failed to fetch weather data")
    
    return render_template('weather-detail.html', weather=weather_data)

@app.route('/api/weather', methods=['GET', 'POST'])
def api_weather():
    """API endpoint for weather data"""
    if request.method == 'POST':
        data = request.get_json()
        city_name = data.get('city', '').strip()
    else:
        city_name = request.args.get('city', '').strip()
    
    if not city_name:
        return jsonify({"error": "City parameter is required"}), 400
    
    coordinates = get_coordinates(city_name)
    if not coordinates:
        return jsonify({"error": f"City not found"}), 404
    
    weather_data = get_weather_data(
        coordinates["latitude"],
        coordinates["longitude"],
        f"{coordinates['city']}, {coordinates.get('admin1', '')}, {coordinates.get('country', '')}"
    )
    
    if not weather_data:
        return jsonify({"error": "Failed to fetch weather data"}), 500
    
    return jsonify(weather_data), 200

@app.route('/api/popular-locations')
def get_popular_locations():
    """Get list of popular locations"""
    return jsonify(POPULAR_LOCATIONS), 200

@app.route('/api/location-weather/<region>')
def get_region_weather(region):
    """Get weather for all cities in a region"""
    if region not in POPULAR_LOCATIONS:
        return jsonify({"error": "Region not found"}), 404
    
    cities = POPULAR_LOCATIONS[region]
    weather_list = []
    
    for city_data in cities:
        weather = get_weather_data(city_data["lat"], city_data["lon"], city_data["name"])
        if weather:
            weather_list.append(weather)
    
    return jsonify({"region": region, "cities": weather_list}), 200

@app.route('/api/chart-data/<city_name>')
def get_chart_data(city_name):
    """Get chart data for a city (hourly and daily)"""
    coordinates = get_coordinates(city_name)
    if not coordinates:
        return jsonify({"error": "City not found"}), 404
    
    weather_data = get_weather_data(
        coordinates["latitude"],
        coordinates["longitude"],
        f"{coordinates['city']}, {coordinates.get('admin1', '')}, {coordinates.get('country', '')}"
    )
    
    if not weather_data:
        return jsonify({"error": "Failed to fetch weather data"}), 500
    
    # Return chart-friendly data
    chart_data = {
        "city": weather_data["city"],
        "hourly": weather_data.get("hourly", []),
        "forecast": weather_data.get("forecast", []),
        "current": {
            "temperature": weather_data["temperature"],
            "humidity": weather_data["humidity"],
            "wind_speed": weather_data["wind_speed"],
            "pressure": weather_data["pressure"]
        }
    }
    
    return jsonify(chart_data), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
