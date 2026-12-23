# Weather Dashboard — Testing Guide

## Manual checks
1. Search for a known city and confirm current conditions and five forecast cards appear.
2. Search for an invalid city and confirm a helpful message appears.
3. Switch between Celsius and Fahrenheit and verify displayed temperatures change.
4. Search for two cities and confirm recent-city shortcuts are available.
5. Load a city once, then temporarily go offline and search it again to verify the saved forecast fallback.
6. Check the layout at a narrow mobile width.

## External dependency
Live search and forecast data require an internet connection and the Open-Meteo public API. Saved forecast fallback only works for cities previously loaded in that browser.