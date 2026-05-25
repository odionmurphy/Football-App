# Football API Setup Guide

## Using football-data.org API

This app now uses **football-data.org** instead of the older API.

### Steps to Get Your Free API Key:

1. Visit: https://www.football-data.org/client/register
2. Create a free account with your email
3. Confirm your email address
4. Log in to your dashboard
5. Copy your API key

### Add Your API Key:

1. Open `src/services/footballApi.js`
2. Find line 4: `const API_KEY = "YOUR_FREE_API_KEY_HERE";`
3. Replace with your actual key: `const API_KEY = "your-api-key-here";`

### Free Tier Limits:

- **10 requests per minute** (free plan)
- Coverage: Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, and more
- No credit card required

### Example League IDs:

- `PL` - Premier League (England)
- `LA_LIGA` - La Liga (Spain)
- `BL1` - Bundesliga (Germany)
- `SA` - Serie A (Italy)
- `FL1` - Ligue 1 (France)
- `CL` - Champions League (Europe)

### Testing:

After adding your API key, test it by running the app or testing with a simple curl command:

```bash
curl -H "X-Auth-Token: YOUR_API_KEY" "https://api.football-data.org/v4/matches?status=LIVE"
```
