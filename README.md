# Weather Web Application - Flask

A professional, interactive weather application built with Flask that provides real-time weather data for any location in the world.

## 🌟 Features

- **Real-time Weather Data**: Get current weather conditions including temperature, humidity, wind speed, and more
- **Multiple Search Methods**: Use both GET and POST methods for flexibility
- **Interactive UI**: Beautiful, responsive design with smooth animations
- **Weather Details Grid**: Display humidity, wind speed, wind direction, and coordinates
- **Forecast Summary**: View today's max/min temperature and precipitation
- **Quick Search**: One-click search for popular cities
- **Error Handling**: Comprehensive error messages and validation
- **Mobile Responsive**: Works seamlessly on all screen sizes
- **Weather Icons**: Dynamic weather icons based on current conditions
- **Professional Design**: Modern gradient backgrounds and smooth transitions

## 📋 Requirements

- Python 3.7+
- Flask 3.0.0
- requests 2.31.0
- python-dotenv 1.0.0

## 🚀 Installation & Setup

### 1. Create Virtual Environment

On Linux/Mac:
```bash
cd "Weather application"
python3 -m venv venv
source venv/bin/activate
```

On Windows:
```bash
cd "Weather application"
python -m venv venv
venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## 📱 Usage

### Search Weather

1. **Using Search Bar**: 
   - Enter a city name in the search input
   - Click "Search" button
   - Uses POST method for data submission

2. **Using Quick Search Buttons**:
   - Click any of the quick search buttons (London, New York, Tokyo, Paris, Sydney, Dubai)
   - Instantly displays weather for that city

3. **Using URL/GET Method**:
   - Visit: `http://localhost:5000/weather/{city_name}`
   - Example: `http://localhost:5000/weather/London`

### API Endpoints

#### POST Request
```
POST /search
Content-Type: application/json

{
    "city": "London"
}
```

#### GET Request
```
GET /weather/London
```

#### API Endpoint (Both GET and POST)
```
GET /api/weather?city=London
POST /api/weather
Content-Type: application/json
{
    "city": "London"
}
```

## 📊 Weather Information Displayed

### Current Weather
- **Temperature**: Current temperature in Celsius
- **Feels Like**: Apparent temperature
- **Weather Condition**: Detailed weather description
- **Humidity**: Percentage of moisture in air
- **Wind Speed**: Speed in km/h
- **Wind Direction**: Direction in degrees
- **Coordinates**: Latitude and Longitude

### Forecast Summary
- **Max Temperature**: Highest temperature of the day
- **Min Temperature**: Lowest temperature of the day
- **Precipitation**: Rainfall amount in mm

## 🎨 UI Components

### Search Section
- Text input for city search
- Submit button with icon
- Quick search buttons for popular cities
- Real-time error messages

### Weather Display
- Current weather icon (changes based on conditions)
- Large temperature display
- Location with update timestamp
- Feels-like temperature indicator
- Weather detail cards with icons
- Forecast summary section

### Interactive Features
- Smooth animations and transitions
- Loading spinner during data fetch
- Hover effects on buttons and cards
- Mobile-responsive design
- Scroll animations

## 🌍 Weather Data Source

The application uses the **Open-Meteo API**, a free weather API that provides:
- Current weather conditions
- Hourly forecasts
- Daily forecasts
- Geocoding services
- No API key required
- Unlimited requests

## 📁 Project Structure

```
Weather application/
├── app.py                       # Main Flask application
├── requirements.txt             # Python dependencies
├── templates/
│   ├── index.html              # Main page with search
│   └── weather.html            # Weather display page
├── static/
│   ├── css/
│   │   └── style.css           # Professional styling
│   └── js/
│       └── script.js           # Interactive features
└── venv/                        # Virtual environment
```

## 🔧 Technical Details

### HTTP Methods

**POST Method** (`/search`):
- Used for primary search functionality
- JSON payload with city name
- Secure data transmission
- Used by main search form

**GET Method** (`/weather/{city}`):
- Direct URL-based search
- RESTful approach
- Simple and straightforward
- URL-encoded parameters

### API Methods

Both GET and POST methods are supported on `/api/weather` endpoint for flexibility:

```javascript
// POST Method
fetch('/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ city: cityName })
})

// GET Method
fetch('/api/weather?city=' + encodeURIComponent(cityName))
```

## 🎯 Key Functions

### Python (Flask)
- `get_coordinates(city_name)`: Fetch coordinates from city name
- `get_weather_data(lat, lon, city_name)`: Fetch weather data from API
- `get_weather_description(code)`: Convert weather codes to descriptions
- Route handlers: `/`, `/search`, `/weather/<city>`, `/api/weather`

### JavaScript
- `handleSearch(event)`: Process search form submission
- `displayWeather(weather)`: Update UI with weather data
- `updateWeatherElements(weather)`: Update individual elements
- `getWeatherIcon(weatherCode)`: Get appropriate weather icon
- `fetchWeatherByPost/Get()`: Alternative fetch methods

## 🎬 Features Walkthrough

1. **Launch Application**: Start Flask server
2. **Homepage**: Landing page with welcome message
3. **Search**: Enter city name or use quick buttons
4. **Loading**: See loading spinner while fetching data
5. **Display**: View complete weather information
6. **Interaction**: Hover over elements for animations
7. **Responsive**: Resize window to see mobile view

## 🐛 Error Handling

The application handles:
- Empty search inputs
- Invalid city names
- Network errors
- API timeout
- Missing data fields

Error messages are displayed in a styled error box with clear descriptions.

## ⚡ Performance

- Optimized CSS with minimal repaints
- Efficient JavaScript with debouncing
- Fast API responses (no authentication needed)
- Smooth animations using CSS transforms
- Lazy loading of weather data

## 🔒 Security Features

- No hardcoded API keys
- Input validation
- CORS handling
- Protected routes
- JSON encoding for data safety

## 📱 Browser Compatibility

- Chrome/Chromium
- Firefox
- Safari
- Edge
- Mobile browsers

## 🚫 Limitations

- Weather data updates: Depends on API refresh rate
- Free API: Rate limiting may apply for very high traffic
- Historical data: Only current and forecast data available

## 🔄 Troubleshooting

### Port 5000 Already in Use
```bash
# Change port in app.py
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
```

### Virtual Environment Issues
```bash
# Deactivate current environment
deactivate

# Remove and recreate venv
rm -rf venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### API Connection Issues
- Check internet connection
- Verify Open-Meteo API status: https://open-meteo.com/
- Check firewall settings
- Verify DNS resolution

## 📝 Example Usage

### Python Requests Example

```python
import requests

# POST method
response = requests.post('http://localhost:5000/search', 
                        json={'city': 'London'})
print(response.json())

# GET method
response = requests.get('http://localhost:5000/api/weather?city=London')
print(response.json())
```

### cURL Examples

```bash
# POST Request
curl -X POST http://localhost:5000/search \
  -H "Content-Type: application/json" \
  -d '{"city":"London"}'

# GET Request
curl "http://localhost:5000/weather/London"

# API GET Request
curl "http://localhost:5000/api/weather?city=London"
```

## 🎓 Learning Resources

This project demonstrates:
- Flask routing and request handling
- GET and POST methods
- JSON data handling
- API integration
- Frontend with HTML5, CSS3, JavaScript
- Responsive web design
- Error handling
- Async JavaScript with fetch API

## 📄 License

This project is open for educational and personal use.

## 👨‍💻 Developer Notes

- The application uses Open-Meteo API (free, no key required)
- Weather codes follow WMO standards
- All temperatures in Celsius
- Wind speed in km/h
- Coordinates in decimal degrees

## 🚀 Future Enhancements

- [ ] 5-day forecast
- [ ] Weather alerts
- [ ] User location auto-detection
- [ ] Multiple language support
- [ ] Dark mode
- [ ] Weather comparison tool
- [ ] Bookmark favorite cities
- [ ] Historical weather data
- [ ] Air quality index
- [ ] UV index

## 📞 Support

For issues or questions:
1. Check error messages in browser console
2. Review Flask terminal output
3. Verify API availability
4. Check internet connection

---

**Happy Weather Forecasting! 🌤️**
