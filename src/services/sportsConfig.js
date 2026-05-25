import { API_KEY } from "./footballApi";

// Configure real API endpoints and keys per sport here. When `enabled: true` and
// a valid `apiKey`/`baseURL` are present, the app will attempt real live
// requests. Otherwise it falls back to mock data.

const SPORTS_CONFIG = {
  football: { enabled: true },

  // Non-football sports default to mock mode. Set `enabled: true` and
  // provide a valid `apiKey`/`baseURL` here when you want to switch to
  // real API calls (e.g. api-sports.io or another provider).
  basketball: {
    enabled: false,
    baseURL: "https://v1.basketball.api-sports.io",
    apiKey: API_KEY,
    apiKeyHeaderName: "x-apisports-key",
  },

  hockey: {
    enabled: false,
    baseURL: "https://v1.hockey.api-sports.io",
    apiKey: API_KEY,
    apiKeyHeaderName: "x-apisports-key",
  },

  tennis: {
    enabled: false,
    baseURL: "https://v1.tennis.api-sports.io",
    apiKey: API_KEY,
    apiKeyHeaderName: "x-apisports-key",
  },

  cricket: {
    enabled: false,
    baseURL: "https://v1.cricket.api-sports.io",
    apiKey: API_KEY,
    apiKeyHeaderName: "x-apisports-key",
  },
};

export default SPORTS_CONFIG;
