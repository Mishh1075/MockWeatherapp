@echo off
REM Quick Start Guide for Weather Application (Windows)

echo.
echo ==========================================
echo Weather Application - Quick Start (Windows)
echo ==========================================
echo.

REM Check if venv exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate venv
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install requirements
echo Installing dependencies...
pip install -r requirements.txt -q

echo.
echo ==========================================
echo * Setup Complete!
echo ==========================================
echo.
echo Starting Flask application...
echo Application will be available at:
echo    http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo ==========================================
echo.

REM Run Flask app
python app.py
