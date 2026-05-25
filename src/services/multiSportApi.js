import axios from "axios";
import SPORTS_CONFIG from "./sportsConfig";

export const getFixturesByLeagueForSport = async (sport, leagueId, season) => {
  if (!sport) return null;
  const key = sport.toLowerCase();
  const cfg = SPORTS_CONFIG[key];
  if (!cfg || !cfg.enabled || !cfg.baseURL || !cfg.apiKey) return null;

  try {
    const api = axios.create({
      baseURL: cfg.baseURL,
      headers: {
        [cfg.apiKeyHeaderName || "x-apisports-key"]: cfg.apiKey,
      },
      timeout: 10000,
    });

    const params = {};
    if (leagueId) params.league = leagueId;
    if (season) params.season = season;

    const res = await api.get("/fixtures", { params });
    return res.data || null;
  } catch (err) {
    console.error("multiSportApi error:", err?.message || err);
    return null;
  }
};

export default { getFixturesByLeagueForSport };
