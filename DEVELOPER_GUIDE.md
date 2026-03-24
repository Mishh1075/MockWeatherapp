# 👨‍💻 WeatherPro Developer Guide

## Architecture & Extension Guide

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Interface Layer                      │
│              (HTML5 + CSS3 + JavaScript ES6+)                   │
│  Dashboard | Maps | Charts | Analysis | Forecast | Responsive  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                    HTTP (GET/POST)
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                     Flask Application Layer                      │
│           (Python 3.12 + Flask 3.0.0)                           │
│  Routes | Request Handling | Data Processing | Authentication  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                    REST/HTTP API
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    External APIs Layer                           │
│  Open-Meteo Weather API | Geocoding API | Map APIs             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔧 Backend Development

### Adding a New Route

```python
# In app.py

@app.route('/api/new-endpoint', methods=['GET', 'POST'])
def new_endpoint():
    """New endpoint documentation"""
    try:
        if request.method == 'POST':
            data = request.get_json()
            param = data.get('parameter')
        else:
            param = request.args.get('parameter')
        
        # Process data
        result = process_data(param)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
```

### Adding a New City/Region

```python
# In POPULAR_LOCATIONS dictionary

POPULAR_LOCATIONS = {
    "New Region": [
        {"name": "City Name", "lat": 0.0000, "lon": 0.0000},
        # Add more cities...
    ]
}
```

### Creating New Analysis Functions

```python
def analyze_weather_extended(weather_data):
    """Extended weather analysis"""
    analysis = {
        "aqi_level": calculate_aqi(weather_data),
        "comfort_index": calculate_comfort(weather_data),
        "uv_index": calculate_uv(weather_data),
        "visibility": calculate_visibility(weather_data)
    }
    return analysis
```

---

## 🎨 Frontend Development

### Adding a New Chart

```javascript
// In dashboard.js

function addNewChart() {
    const ctx = document.getElementById('newChartId');
    
    new Chart(ctx, {
        type: 'line', // 'bar', 'pie', 'doughnut', 'radar'
        data: {
            labels: ['Jan', 'Feb', 'Mar'],
            datasets: [{
                label: 'Data Label',
                data: [10, 20, 30],
                borderColor: '#3d94ff',
                backgroundColor: 'rgba(61, 148, 255, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#b0b8cc' }
                }
            }
        }
    });
}
```

### Custom Styling

```css
/* Add to dashboard.css */

.custom-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 16px;
    padding: 25px;
    box-shadow: var(--shadow);
    transition: var(--transition);
}

.custom-card:hover {
    border-color: var(--primary-light);
    transform: translateY(-5px);
}
```

### Event Listeners

```javascript
// Add to dashboard.js

document.addEventListener('custom-event', (e) => {
    console.log('Event triggered:', e.detail);
    // Handle event
});

// Trigger custom event
const event = new CustomEvent('custom-event', {
    detail: { data: 'value' }
});
document.dispatchEvent(event);
```

---

## 🔌 API Integration

### Extending with New Weather APIs

```python
# In app.py

def get_weather_from_alternative_api(lat, lon):
    """Get weather from alternative API"""
    try:
        # Example: Using alternative provider
        response = requests.get(
            'https://api.alternative-weather.com/weather',
            params={'latitude': lat, 'longitude': lon}
        )
        data = response.json()
        return transform_to_standard_format(data)
    except Exception as e:
        return None

def transform_to_standard_format(data):
    """Transform external API response to internal format"""
    return {
        'temperature': data['temp'],
        'humidity': data['humidity'],
        'wind_speed': data['wind'],
        # Map other fields...
    }
```

### Multi-API Fallback

```python
def get_weather_with_fallback(lat, lon, city_name):
    """Try multiple APIs for redundancy"""
    apis = [
        (get_weather_data_api1, "API 1"),
        (get_weather_data_api2, "API 2"),
        (get_weather_data_api3, "API 3")
    ]
    
    for api_func, api_name in apis:
        try:
            result = api_func(lat, lon)
            if result:
                print(f"Successfully used {api_name}")
                return result
        except:
            print(f"{api_name} failed, trying next...")
            continue
    
    raise Exception("All APIs failed")
```

---

## 📊 Database Integration

### Adding SQLite Support

```python
# Install: pip install flask-sqlalchemy

from flask_sqlalchemy import SQLAlchemy

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///weather.db'
db = SQLAlchemy(app)

class WeatherRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    city = db.Column(db.String(100))
    temperature = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.now)
    
    def to_dict(self):
        return {
            'id': self.id,
            'city': self.city,
            'temperature': self.temperature,
            'timestamp': self.timestamp.isoformat()
        }

# Usage
new_record = WeatherRecord(city='Delhi', temperature=32.5)
db.session.add(new_record)
db.session.commit()
```

### Caching Results

```python
from functools import lru_cache
import time

class CachedWeatherAPI:
    def __init__(self, cache_duration=3600):
        self.cache = {}
        self.cache_duration = cache_duration
    
    def get_weather_cached(self, city):
        cache_key = city.lower()
        
        if cache_key in self.cache:
            cached_data, timestamp = self.cache[cache_key]
            if time.time() - timestamp < self.cache_duration:
                return cached_data
        
        data = get_weather_data_fresh(city)
        self.cache[cache_key] = (data, time.time())
        return data

weather_cache = CachedWeatherAPI(cache_duration=1800)  # 30 min
```

---

## 🧪 Testing

### Unit Tests

```python
# tests/test_weather.py

import unittest
from app import app, get_weather_description

class TestWeatherApp(unittest.TestCase):
    
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True
    
    def test_home_page(self):
        response = self.app.get('/')
        self.assertEqual(response.status_code, 200)
    
    def test_search_valid_city(self):
        response = self.app.post('/search',
            json={'city': 'London'}
        )
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn('temperature', data)
    
    def test_weather_description_mapping(self):
        self.assertEqual(get_weather_description(0), "Clear sky")
        self.assertEqual(get_weather_description(3), "Overcast")

if __name__ == '__main__':
    unittest.main()
```

### Running Tests

```bash
# Install pytest
pip install pytest

# Run tests
pytest tests/

# With coverage
pip install pytest-cov
pytest --cov=. tests/
```

---

## 🚀 Performance Optimization

### Frontend Optimization

```javascript
// Lazy loading images
const lazyImages = document.querySelectorAll('img[data-src]');
const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.src = entry.target.dataset.src;
            imageObserver.unobserve(entry.target);
        }
    });
});
lazyImages.forEach(img => imageObserver.observe(img));

// Debouncing search
function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

const debouncedSearch = debounce(handleSearch, 300);
```

### Backend Optimization

```python
# Caching with Redis
import redis

cache = redis.Redis(host='localhost', port=6379, db=0)

def get_weather_cached(city, cache_ttl=600):
    cache_key = f"weather:{city.lower()}"
    
    # Try cache first
    cached = cache.get(cache_key)
    if cached:
        return json.loads(cached)
    
    # Fetch fresh data
    data = fetch_weather(city)
    
    # Store in cache
    cache.setex(cache_key, cache_ttl, json.dumps(data))
    
    return data
```

---

## 🔒 Security Enhancements

### Input Validation

```python
from flask_wtf import FlaskForm
from wtforms import StringField
from wtforms.validators import Length, Regexp

class SearchForm(FlaskForm):
    city = StringField('City', [
        Length(min=2, max=100),
        Regexp('^[a-zA-Z\s-]*$', message='Invalid characters')
    ])

@app.route('/search', methods=['POST'])
def search():
    form = SearchForm()
    if form.validate():
        city = form.city.data.strip()
        # Process...
    return jsonify({"error": "Invalid input"}), 400
```

### Rate Limiting

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/api/weather')
@limiter.limit("10 per minute")
def api_weather():
    # Endpoint logic
    pass
```

### CORS Configuration

```python
from flask_cors import CORS

CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

---

## 📦 Deployment

### Gunicorn Setup

```bash
# Install
pip install gunicorn

# Run
gunicorn -w 4 -b 0.0.0.0:8000 app:app

# With configuration
gunicorn -c gunicorn_config.py app:app
```

### Docker Setup

```dockerfile
# Dockerfile
FROM python:3.12

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

### Environment Variables

```python
# .env file
FLASK_ENV=production
SECRET_KEY=your-secret-key-here
WEATHER_API_KEY=your-api-key
DATABASE_URL=postgresql://user:pass@localhost/db
REDIS_URL=redis://localhost:6379
```

---

## 🧩 Plugin System

### Creating a Weather Plugin

```python
# plugins/weather_analyzer.py

class WeatherAnalyzerPlugin:
    """Base class for weather analysis plugins"""
    
    def __init__(self):
        self.name = "Weather Analyzer"
    
    def analyze(self, weather_data):
        """Analyze weather and return insights"""
        raise NotImplementedError
    
    def get_recommendations(self, analysis):
        """Get user recommendations"""
        raise NotImplementedError

# plugins/aqi_plugin.py
class AQIPlugin(WeatherAnalyzerPlugin):
    def analyze(self, weather_data):
        temperature = weather_data['temperature']
        humidity = weather_data['humidity']
        wind_speed = weather_data['wind_speed']
        
        aqi = calculate_aqi(temperature, humidity, wind_speed)
        return {'aqi': aqi, 'level': self.get_level(aqi)}
    
    def get_level(self, aqi):
        if aqi < 50: return "Good"
        elif aqi < 100: return "Moderate"
        elif aqi < 150: return "Unhealthy for Sensitive"
        else: return "Unhealthy"
```

---

## 📚 Code Quality

### Linting & Formatting

```bash
# Install tools
pip install flake8 black pylint

# Check code style
flake8 app.py

# Auto-format code
black app.py

# Lint with pylint
pylint app.py
```

### Documentation Standards

```python
def get_weather_analysis(weather_data: dict) -> dict:
    """
    Analyze weather data and generate insights.
    
    Args:
        weather_data (dict): Weather information dictionary containing
                            temperature, humidity, wind_speed, etc.
    
    Returns:
        dict: Analysis results with temperature, trend, and recommendations
        
    Raises:
        ValueError: If weather_data is missing required fields
        
    Example:
        >>> data = {'temperature': 25, 'humidity': 60}
        >>> analysis(data)
        {'assessment': 'Pleasant', 'recommendation': 'Go outside'}
    """
    # Implementation...
    pass
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-python@v2
      with:
        python-version: 3.12
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
        pip install pytest pytest-cov
    
    - name: Run tests
      run: pytest --cov=.
    
    - name: Upload coverage
      uses: codecov/codecov-action@v2
```

---

## 📖 Additional Resources

### Learning Resources
- Flask Documentation: https://flask.palletsprojects.com/
- Chart.js Guide: https://www.chartjs.org/
- Leaflet Maps: https://leafletjs.com/
- Open-Meteo API: https://open-meteo.com/

### Tools & Services
- Local Development: Flask development server
- Production: Gunicorn + Nginx
- Monitoring: New Relic, DataDog
- Logging: ELK Stack, Splunk

---

## 🎯 Best Practices

1. **Always validate user input**
2. **Use environment variables for secrets**
3. **Implement proper error handling**
4. **Cache API responses**
5. **Write unit tests**
6. **Document your code**
7. **Use version control**
8. **Monitor performance**
9. **Keep dependencies updated**
10. **Security-first approach**

---

**Developer Guide Complete** ✅

For questions or contributions, refer to the main README.md
