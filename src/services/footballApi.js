import axios from "axios";
import { getMockMatches, getMockFixturesByLeague } from "./mockMatches.js";
import { Platform } from "react-native";

// Get your free API key from https://www.football-data.org/client/register
const API_KEY ="e274024351f84f03ad873552b13adb6e";
const BASE_URL = "https://api.football-data.org/v4";

// Detect if running on web (has CORS issues in development)
// For now, use mock data on all platforms for development
// Set USE_MOCK_DATA = false to use real API when authentication is ready
const IS_WEB = Platform.OS === "web";
const USE_MOCK_DATA = true; // Using mock data for development - provides reliable data for all leagues
console.log("🔍 Platform.OS:", Platform.OS, "IS_WEB:", IS_WEB, "USE_MOCK_DATA:", USE_MOCK_DATA);

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "X-Auth-Token": API_KEY,
  },
  timeout: 10000,
});

const handleError = (error, context) => {
  if (error.response) {
    console.error(
      `${context} - Status: ${error.response.status}`,
      error.response.data,
    );
  } else if (error.request) {
    console.error(`${context} - No response received`);
  } else {
    console.error(`${context} - Error:`, error.message);
  }
  throw error;
};

// Convert football-data.org match format to app's expected format
const normalizeMatch = (match) => {
  if (!match) return null;

  // Determine match status
  let statusShort = "NS"; // Not Started
  if (match.status === "LIVE") statusShort = "1H"; // First half
  if (match.status === "IN_PLAY") statusShort = "1H";
  if (match.status === "FINISHED") statusShort = "FT";
  if (match.status === "PAUSED") statusShort = "HT";
  if (match.status === "SCHEDULED") statusShort = "NS";
  if (match.status === "POSTPONED") statusShort = "PPD";
  if (match.status === "CANCELLED") statusShort = "CAN";
  if (match.status === "SUSPENDED") statusShort = "SUS";

  return {
    id: match.id,
    fixture: {
      id: match.id,
      date: match.utcDate,
      timestamp: new Date(match.utcDate).getTime(),
      timezone: "UTC",
      status: {
        long: match.status,
        short: statusShort,
        elapsed: match.minute || 0,
      },
      venue: {
        name: match.venue || "Unknown Venue",
        city: null,
      },
    },
    league: {
      id: match.competition?.id || 0,
      name: match.competition?.name || "Unknown League",
      country: match.competition?.area?.name || "",
      logo: match.competition?.emblem || "",
      flag: null,
      season: match.season?.currentSeason || new Date().getFullYear(),
      round: null,
    },
    teams: {
      home: {
        id: match.homeTeam?.id || 0,
        name: match.homeTeam?.name || "Unknown Team",
        logo: match.homeTeam?.crest || "",
      },
      away: {
        id: match.awayTeam?.id || 0,
        name: match.awayTeam?.name || "Unknown Team",
        logo: match.awayTeam?.crest || "",
      },
    },
    goals: {
      home: match.score?.fullTime?.home ?? "-",
      away: match.score?.fullTime?.away ?? "-",
    },
    score: {
      halftime: {
        home: match.score?.halfTime?.home ?? null,
        away: match.score?.halfTime?.away ?? null,
      },
      fulltime: {
        home: match.score?.fullTime?.home ?? null,
        away: match.score?.fullTime?.away ?? null,
      },
      extratime: {
        home: match.score?.extraTime?.home ?? null,
        away: match.score?.extraTime?.away ?? null,
      },
      penalty: {
        home: match.score?.penalties?.home ?? null,
        away: match.score?.penalties?.away ?? null,
      },
    },
  };
};

// Get live matches
export const getLiveMatches = async () => {
  try {
    // Use mock data for development
    if (USE_MOCK_DATA) {
      console.log("📡 Using mock data (development mode)");
      return getMockMatches("football").filter(m => m.fixture.status.short === "1H" || m.fixture.status.short === "2H");
    }

    const response = await api.get("/matches", {
      params: { status: "LIVE" },
    });
    return (response.data.matches || []).map(normalizeMatch).filter(Boolean);
  } catch (error) {
    handleError(error, "getLiveMatches");
    return [];
  }
};

// Get fixtures by date
export const getFixturesByDate = async (date) => {
  try {
    // Use mock data for development
    if (USE_MOCK_DATA) {
      // Parse the date string (format: "yyyy-MM-dd")
      const [year, month, day] = date.split('-').map(Number);
      const matchDate = new Date(year, month - 1, day);
      return getMockMatches("football", matchDate);
    }

    const response = await api.get("/matches", {
      params: { dateFrom: date, dateTo: date },
    });
    return (response.data.matches || []).map(normalizeMatch).filter(Boolean);
  } catch (error) {
    handleError(error, "getFixturesByDate");
    return [];
  }
};

// Get fixtures by league
export const getFixturesByLeague = async (leagueId, season) => {
  try {
    // Use league-specific mock data for development
    if (USE_MOCK_DATA) {
      return getMockFixturesByLeague(leagueId);
    }

    const response = await api.get(`/competitions/${leagueId}/matches`, {
      params: {
        season: season,
        limit: 10,
      },
    });
    return (response.data.matches || []).map(normalizeMatch).filter(Boolean);
  } catch (error) {
    handleError(error, "getFixturesByLeague");
    return [];
  }
};

// Get league standings
export const getStandings = async (leagueId, season) => {
  try {
    // Use mock standings data for development - organized by league
    if (USE_MOCK_DATA) {
      const leagueStandings = {
        39: [
          { rank: 1, team: { id: 3, name: "Manchester City", logo: "https://crests.football-data.org/65.svg" }, points: 45, played: 15, all: { played: 15, win: 14, draw: 3, loss: 2 }, goalsDiff: 28 },
          { rank: 2, team: { id: 1, name: "Manchester United", logo: "https://crests.football-data.org/1.svg" }, points: 42, played: 15, all: { played: 15, win: 13, draw: 3, loss: 2 }, goalsDiff: 24 },
          { rank: 3, team: { id: 2, name: "Liverpool", logo: "https://crests.football-data.org/64.svg" }, points: 39, played: 15, all: { played: 15, win: 12, draw: 3, loss: 3 }, goalsDiff: 20 },
        ],
        140: [
          { rank: 1, team: { id: 6, name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" }, points: 48, played: 15, all: { played: 15, win: 15, draw: 3, loss: 1 }, goalsDiff: 32 },
          { rank: 2, team: { id: 7, name: "Barcelona", logo: "https://crests.football-data.org/81.svg" }, points: 43, played: 15, all: { played: 15, win: 13, draw: 4, loss: 2 }, goalsDiff: 28 },
          { rank: 3, team: { id: 8, name: "Atlético Madrid", logo: "https://crests.football-data.org/78.svg" }, points: 38, played: 15, all: { played: 15, win: 11, draw: 5, loss: 3 }, goalsDiff: 18 },
        ],
        78: [
          { rank: 1, team: { id: 11, name: "Bayern Munich", logo: "https://crests.football-data.org/27.svg" }, points: 46, played: 15, all: { played: 15, win: 14, draw: 4, loss: 1 }, goalsDiff: 30 },
          { rank: 2, team: { id: 12, name: "Borussia Dortmund", logo: "https://crests.football-data.org/28.svg" }, points: 41, played: 15, all: { played: 15, win: 12, draw: 5, loss: 3 }, goalsDiff: 22 },
          { rank: 3, team: { id: 13, name: "Leverkusen", logo: "https://crests.football-data.org/38.svg" }, points: 40, played: 15, all: { played: 15, win: 12, draw: 4, loss: 3 }, goalsDiff: 20 },
        ],
        135: [
          { rank: 1, team: { id: 16, name: "Juventus", logo: "https://crests.football-data.org/19.svg" }, points: 44, played: 15, all: { played: 15, win: 13, draw: 5, loss: 2 }, goalsDiff: 26 },
          { rank: 2, team: { id: 18, name: "Inter", logo: "https://crests.football-data.org/163.svg" }, points: 43, played: 15, all: { played: 15, win: 13, draw: 4, loss: 2 }, goalsDiff: 25 },
          { rank: 3, team: { id: 17, name: "AC Milan", logo: "https://crests.football-data.org/98.svg" }, points: 37, played: 15, all: { played: 15, win: 10, draw: 7, loss: 3 }, goalsDiff: 18 },
        ],
        61: [
          { rank: 1, team: { id: 21, name: "Paris Saint-Germain", logo: "https://crests.football-data.org/83.svg" }, points: 47, played: 15, all: { played: 15, win: 14, draw: 5, loss: 1 }, goalsDiff: 31 },
          { rank: 2, team: { id: 22, name: "Olympique Marseille", logo: "https://crests.football-data.org/97.svg" }, points: 40, played: 15, all: { played: 15, win: 12, draw: 4, loss: 3 }, goalsDiff: 20 },
          { rank: 3, team: { id: 23, name: "Monaco", logo: "https://crests.football-data.org/91.svg" }, points: 38, played: 15, all: { played: 15, win: 11, draw: 5, loss: 3 }, goalsDiff: 18 },
        ],
        88: [
          { rank: 1, team: { id: 31, name: "Ajax", logo: "https://crests.football-data.org/672.svg" }, points: 42, played: 15, all: { played: 15, win: 13, draw: 3, loss: 2 }, goalsDiff: 26 },
          { rank: 2, team: { id: 32, name: "PSV", logo: "https://crests.football-data.org/913.svg" }, points: 40, played: 15, all: { played: 15, win: 12, draw: 4, loss: 3 }, goalsDiff: 22 },
          { rank: 3, team: { id: 33, name: "Feyenoord", logo: "https://crests.football-data.org/675.svg" }, points: 37, played: 15, all: { played: 15, win: 11, draw: 4, loss: 3 }, goalsDiff: 19 },
        ],
        94: [
          { rank: 1, team: { id: 41, name: "Benfica", logo: "https://crests.football-data.org/71.svg" }, points: 43, played: 15, all: { played: 15, win: 13, draw: 4, loss: 2 }, goalsDiff: 25 },
          { rank: 2, team: { id: 42, name: "Sporting", logo: "https://crests.football-data.org/336.svg" }, points: 41, played: 15, all: { played: 15, win: 12, draw: 5, loss: 3 }, goalsDiff: 23 },
          { rank: 3, team: { id: 43, name: "Porto", logo: "https://crests.football-data.org/1902.svg" }, points: 38, played: 15, all: { played: 15, win: 11, draw: 4, loss: 3 }, goalsDiff: 20 },
        ],
        203: [
          { rank: 1, team: { id: 51, name: "Fenerbahçe", logo: "https://crests.football-data.org/1615.svg" }, points: 44, played: 15, all: { played: 15, win: 13, draw: 5, loss: 2 }, goalsDiff: 27 },
          { rank: 2, team: { id: 52, name: "Galatasaray", logo: "https://crests.football-data.org/1596.svg" }, points: 42, played: 15, all: { played: 15, win: 12, draw: 6, loss: 3 }, goalsDiff: 24 },
          { rank: 3, team: { id: 53, name: "Beşiktaş", logo: "https://crests.football-data.org/1608.svg" }, points: 39, played: 15, all: { played: 15, win: 11, draw: 6, loss: 4 }, goalsDiff: 20 },
        ],
        144: [
          { rank: 1, team: { id: 61, name: "Club Brugge", logo: "https://crests.football-data.org/563.svg" }, points: 40, played: 15, all: { played: 15, win: 12, draw: 4, loss: 3 }, goalsDiff: 23 },
          { rank: 2, team: { id: 62, name: "Anderlecht", logo: "https://crests.football-data.org/562.svg" }, points: 38, played: 15, all: { played: 15, win: 11, draw: 5, loss: 4 }, goalsDiff: 21 },
          { rank: 3, team: { id: 63, name: "Standard Liège", logo: "https://crests.football-data.org/560.svg" }, points: 36, played: 15, all: { played: 15, win: 10, draw: 6, loss: 4 }, goalsDiff: 19 },
        ],
        2: [
          { rank: 1, team: { id: 26, name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" }, points: 15, played: 6, all: { played: 6, win: 5, draw: 0, loss: 1 }, goalsDiff: 12 },
          { rank: 2, team: { id: 27, name: "Manchester City", logo: "https://crests.football-data.org/65.svg" }, points: 13, played: 6, all: { played: 6, win: 4, draw: 1, loss: 1 }, goalsDiff: 10 },
          { rank: 3, team: { id: 28, name: "Bayern Munich", logo: "https://crests.football-data.org/27.svg" }, points: 12, played: 6, all: { played: 6, win: 4, draw: 0, loss: 2 }, goalsDiff: 8 },
        ],
        304: [
          { rank: 1, team: { id: 71, name: "LA Galaxy", logo: "https://crests.football-data.org/208.svg" }, points: 45, played: 15, all: { played: 15, win: 13, draw: 6, loss: 2 }, goalsDiff: 24 },
          { rank: 2, team: { id: 72, name: "LAFC", logo: "https://crests.football-data.org/1663.svg" }, points: 42, played: 15, all: { played: 15, win: 12, draw: 6, loss: 3 }, goalsDiff: 22 },
          { rank: 3, team: { id: 73, name: "Inter Miami", logo: "https://crests.football-data.org/1866.svg" }, points: 40, played: 15, all: { played: 15, win: 11, draw: 7, loss: 3 }, goalsDiff: 20 },
        ],
        530: [
          { rank: 1, team: { id: 81, name: "Al Ahly", logo: "https://crests.football-data.org/2637.svg" }, points: 46, played: 15, all: { played: 15, win: 14, draw: 4, loss: 1 }, goalsDiff: 28 },
          { rank: 2, team: { id: 82, name: "Kaizer Chiefs", logo: "https://crests.football-data.org/2751.svg" }, points: 42, played: 15, all: { played: 15, win: 12, draw: 6, loss: 3 }, goalsDiff: 25 },
          { rank: 3, team: { id: 83, name: "TP Mazembe", logo: "https://crests.football-data.org/2667.svg" }, points: 39, played: 15, all: { played: 15, win: 11, draw: 6, loss: 4 }, goalsDiff: 22 },
        ],
      };

      return leagueStandings[leagueId] || leagueStandings[39];
    }

    const response = await api.get(`/competitions/${leagueId}/standings`, {
      params: {
        season: season,
      },
    });
    if (response.data.standings && response.data.standings.length > 0) {
      return response.data.standings[0].table || [];
    }
    return [];
  } catch (error) {
    handleError(error, "getStandings");
    return [];
  }
};

// Get teams in a league
export const getTeamsByLeague = async (leagueId, season) => {
  try {
    // Use mock teams for development - organized by league
    if (USE_MOCK_DATA) {
      const leagueTeams = {
        39: [
          { team: { id: 1, name: "Manchester United", logo: "https://crests.football-data.org/1.svg" }, venue: { name: "Old Trafford", city: "Manchester" } },
          { team: { id: 2, name: "Liverpool", logo: "https://crests.football-data.org/64.svg" }, venue: { name: "Anfield", city: "Liverpool" } },
          { team: { id: 3, name: "Manchester City", logo: "https://crests.football-data.org/65.svg" }, venue: { name: "Etihad Stadium", city: "Manchester" } },
          { team: { id: 4, name: "Chelsea", logo: "https://crests.football-data.org/49.svg" }, venue: { name: "Stamford Bridge", city: "London" } },
          { team: { id: 5, name: "Arsenal", logo: "https://crests.football-data.org/57.svg" }, venue: { name: "Emirates Stadium", city: "London" } },
        ],
        140: [
          { team: { id: 6, name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" }, venue: { name: "Santiago Bernabéu", city: "Madrid" } },
          { team: { id: 7, name: "Barcelona", logo: "https://crests.football-data.org/81.svg" }, venue: { name: "Camp Nou", city: "Barcelona" } },
          { team: { id: 8, name: "Atlético Madrid", logo: "https://crests.football-data.org/78.svg" }, venue: { name: "Wanda Metropolitano", city: "Madrid" } },
          { team: { id: 9, name: "Valencia", logo: "https://crests.football-data.org/107.svg" }, venue: { name: "Estadio de Mestalla", city: "Valencia" } },
          { team: { id: 10, name: "Sevilla", logo: "https://crests.football-data.org/559.svg" }, venue: { name: "Estadio Ramón Sánchez-Pizjuán", city: "Sevilla" } },
        ],
        78: [
          { team: { id: 11, name: "Bayern Munich", logo: "https://crests.football-data.org/27.svg" }, venue: { name: "Allianz Arena", city: "Munich" } },
          { team: { id: 12, name: "Borussia Dortmund", logo: "https://crests.football-data.org/28.svg" }, venue: { name: "Signal Iduna Park", city: "Dortmund" } },
          { team: { id: 13, name: "Leverkusen", logo: "https://crests.football-data.org/38.svg" }, venue: { name: "BayArena", city: "Leverkusen" } },
          { team: { id: 14, name: "Stuttgart", logo: "https://crests.football-data.org/35.svg" }, venue: { name: "Mercedes-Benz Arena", city: "Stuttgart" } },
          { team: { id: 15, name: "RB Leipzig", logo: "https://crests.football-data.org/721.svg" }, venue: { name: "Red Bull Arena", city: "Leipzig" } },
        ],
        135: [
          { team: { id: 16, name: "Juventus", logo: "https://crests.football-data.org/19.svg" }, venue: { name: "Allianz Stadium", city: "Turin" } },
          { team: { id: 17, name: "AC Milan", logo: "https://crests.football-data.org/98.svg" }, venue: { name: "San Siro", city: "Milan" } },
          { team: { id: 18, name: "Inter", logo: "https://crests.football-data.org/163.svg" }, venue: { name: "San Siro", city: "Milan" } },
          { team: { id: 19, name: "AS Roma", logo: "https://crests.football-data.org/87.svg" }, venue: { name: "Stadio Olimpico", city: "Rome" } },
          { team: { id: 20, name: "Napoli", logo: "https://crests.football-data.org/184.svg" }, venue: { name: "San Paolo", city: "Naples" } },
        ],
        61: [
          { team: { id: 21, name: "Paris Saint-Germain", logo: "https://crests.football-data.org/83.svg" }, venue: { name: "Parc des Princes", city: "Paris" } },
          { team: { id: 22, name: "Olympique Marseille", logo: "https://crests.football-data.org/97.svg" }, venue: { name: "Stade Vélodrome", city: "Marseille" } },
          { team: { id: 23, name: "Monaco", logo: "https://crests.football-data.org/91.svg" }, venue: { name: "Stade Louis II", city: "Monaco" } },
          { team: { id: 24, name: "Lyon", logo: "https://crests.football-data.org/88.svg" }, venue: { name: "Groupama Stadium", city: "Lyon" } },
          { team: { id: 25, name: "Lens", logo: "https://crests.football-data.org/92.svg" }, venue: { name: "Stade Félix-Bollaert-Delelis", city: "Lens" } },
        ],
        88: [
          { team: { id: 31, name: "Ajax", logo: "https://crests.football-data.org/672.svg" }, venue: { name: "Johan Cruyff Arena", city: "Amsterdam" } },
          { team: { id: 32, name: "PSV", logo: "https://crests.football-data.org/913.svg" }, venue: { name: "Philips Stadion", city: "Eindhoven" } },
          { team: { id: 33, name: "Feyenoord", logo: "https://crests.football-data.org/675.svg" }, venue: { name: "De Kuip", city: "Rotterdam" } },
          { team: { id: 34, name: "AZ", logo: "https://crests.football-data.org/316.svg" }, venue: { name: "AFAS Stadion", city: "Alkmaar" } },
          { team: { id: 35, name: "Utrecht", logo: "https://crests.football-data.org/320.svg" }, venue: { name: "Stadion Galgenwaard", city: "Utrecht" } },
        ],
        94: [
          { team: { id: 41, name: "Benfica", logo: "https://crests.football-data.org/71.svg" }, venue: { name: "Estádio da Luz", city: "Lisbon" } },
          { team: { id: 42, name: "Sporting", logo: "https://crests.football-data.org/336.svg" }, venue: { name: "Estádio José Alvalade", city: "Lisbon" } },
          { team: { id: 43, name: "Porto", logo: "https://crests.football-data.org/1902.svg" }, venue: { name: "Estádio do Dragão", city: "Porto" } },
          { team: { id: 44, name: "Braga", logo: "https://crests.football-data.org/343.svg" }, venue: { name: "Estádio Municipal", city: "Braga" } },
          { team: { id: 45, name: "Vitória Setúbal", logo: "https://crests.football-data.org/346.svg" }, venue: { name: "Estádio do Bonfim", city: "Setúbal" } },
        ],
        203: [
          { team: { id: 51, name: "Fenerbahçe", logo: "https://crests.football-data.org/1615.svg" }, venue: { name: "Şükrü Saraçoğlu Stadı", city: "Istanbul" } },
          { team: { id: 52, name: "Galatasaray", logo: "https://crests.football-data.org/1596.svg" }, venue: { name: "Türk Telekom Arena", city: "Istanbul" } },
          { team: { id: 53, name: "Beşiktaş", logo: "https://crests.football-data.org/1608.svg" }, venue: { name: "Vodafone Park", city: "Istanbul" } },
          { team: { id: 54, name: "Trabzonspor", logo: "https://crests.football-data.org/1637.svg" }, venue: { name: "Uzmir Stadium", city: "Trabzon" } },
          { team: { id: 55, name: "Ankara Keçiörengücü", logo: "https://crests.football-data.org/1666.svg" }, venue: { name: "Ankara 4 Eylül Stadı", city: "Ankara" } },
        ],
        144: [
          { team: { id: 61, name: "Club Brugge", logo: "https://crests.football-data.org/563.svg" }, venue: { name: "Jan Breydel Stadium", city: "Bruges" } },
          { team: { id: 62, name: "Anderlecht", logo: "https://crests.football-data.org/562.svg" }, venue: { name: "Constant Vanden Stock Stadium", city: "Brussels" } },
          { team: { id: 63, name: "Standard Liège", logo: "https://crests.football-data.org/560.svg" }, venue: { name: "Stade de Sclessin", city: "Liège" } },
          { team: { id: 64, name: "Gent", logo: "https://crests.football-data.org/559.svg" }, venue: { name: "Ghelamco Arena", city: "Ghent" } },
          { team: { id: 65, name: "Charleroi", logo: "https://crests.football-data.org/565.svg" }, venue: { name: "Stade du Pays de Charleroi", city: "Charleroi" } },
        ],
        2: [
          { team: { id: 26, name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" }, venue: { name: "Santiago Bernabéu", city: "Madrid" } },
          { team: { id: 27, name: "Manchester City", logo: "https://crests.football-data.org/65.svg" }, venue: { name: "Etihad Stadium", city: "Manchester" } },
          { team: { id: 28, name: "Bayern Munich", logo: "https://crests.football-data.org/27.svg" }, venue: { name: "Allianz Arena", city: "Munich" } },
          { team: { id: 29, name: "Inter", logo: "https://crests.football-data.org/163.svg" }, venue: { name: "San Siro", city: "Milan" } },
          { team: { id: 30, name: "Liverpool", logo: "https://crests.football-data.org/64.svg" }, venue: { name: "Anfield", city: "Liverpool" } },
        ],
        304: [
          { team: { id: 71, name: "LA Galaxy", logo: "https://crests.football-data.org/208.svg" }, venue: { name: "Dignity Health Sports Park", city: "Los Angeles" } },
          { team: { id: 72, name: "LAFC", logo: "https://crests.football-data.org/1663.svg" }, venue: { name: "Banc of California Stadium", city: "Los Angeles" } },
          { team: { id: 73, name: "Inter Miami", logo: "https://crests.football-data.org/1866.svg" }, venue: { name: "DRV PNK Stadium", city: "Miami" } },
          { team: { id: 74, name: "Seattle Sounders", logo: "https://crests.football-data.org/236.svg" }, venue: { name: "Lumen Field", city: "Seattle" } },
          { team: { id: 75, name: "New York Red Bulls", logo: "https://crests.football-data.org/203.svg" }, venue: { name: "Red Bull Arena", city: "Harrison" } },
        ],
        530: [
          { team: { id: 81, name: "Al Ahly", logo: "https://crests.football-data.org/2637.svg" }, venue: { name: "Borg El Arab", city: "Alexandria" } },
          { team: { id: 82, name: "Kaizer Chiefs", logo: "https://crests.football-data.org/2751.svg" }, venue: { name: "FNB Stadium", city: "Johannesburg" } },
          { team: { id: 83, name: "TP Mazembe", logo: "https://crests.football-data.org/2667.svg" }, venue: { name: "Stade de Martyrs", city: "Kinshasa" } },
          { team: { id: 84, name: "Orlando Pirates", logo: "https://crests.football-data.org/2754.svg" }, venue: { name: "Orlando Stadium", city: "Johannesburg" } },
          { team: { id: 85, name: "Wydad Casablanca", logo: "https://crests.football-data.org/2783.svg" }, venue: { name: "Stade Mohammed V", city: "Casablanca" } },
        ],
      };

      return leagueTeams[leagueId] || leagueTeams[39];
    }

    const response = await api.get(`/competitions/${leagueId}/teams`, {
      params: {
        season: season,
      },
    });
    return response.data.teams || [];
  } catch (error) {
    handleError(error, "getTeamsByLeague");
    return [];
  }
};

// Get team statistics (matches)
export const getTeamStatistics = async (leagueId, season, teamId) => {
  try {
    // Use league-specific mock matches for development
    if (USE_MOCK_DATA) {
      return getMockFixturesByLeague(leagueId);
    }

    const response = await api.get(`/teams/${teamId}/matches`, {
      params: {
        limit: 10,
      },
    });
    return (response.data.matches || []).map(normalizeMatch).filter(Boolean);
  } catch (error) {
    handleError(error, "getTeamStatistics");
    return [];
  }
};

// Get match statistics
export const getMatchStats = async (fixtureId) => {
  try {
    // Use mock data for development
    if (USE_MOCK_DATA) {
      const mockMatches = getMockMatches("football");
      return mockMatches[0] || null;
    }

    const response = await api.get(`/matches/${fixtureId}`);
    return normalizeMatch(response.data.match);
  } catch (error) {
    handleError(error, "getMatchStats");
    return null;
  }
};

// Get match lineups
export const getLineups = async (fixtureId) => {
  try {
    // Return mock lineups for development
    if (USE_MOCK_DATA) {
      return [];
    }

    const response = await api.get(`/matches/${fixtureId}`);
    const normalizedMatch = normalizeMatch(response.data.match);
    return response.data.match?.lineups || [];
  } catch (error) {
    handleError(error, "getLineups");
    return [];
  }
};

// Get league information
export const getLeagueInfo = async (leagueId) => {
  try {
    // Return mock league info for development
    if (USE_MOCK_DATA) {
      return {
        id: 1,
        name: "Mock Premier League",
        country: "England",
        logo: "https://via.placeholder.com/60",
      };
    }

    const response = await api.get(`/competitions/${leagueId}`);
    return response.data || null;
  } catch (error) {
    handleError(error, "getLeagueInfo");
    return null;
  }
};

// League configuration - using football-data.org integer competition IDs
// These are the proper IDs required by the API
export const LEAGUES = [
  // Top 10 European Leagues
  {
    id: 39,
    name: "Premier League",
    country: "England",
    season: 2025,
    logo: "https://crests.football-data.org/766.svg",
  },
  {
    id: 140,
    name: "La Liga",
    country: "Spain",
    season: 2025,
    logo: "https://crests.football-data.org/558.svg",
  },
  {
    id: 78,
    name: "Bundesliga",
    country: "Germany",
    season: 2025,
    logo: "https://crests.football-data.org/394.svg",
  },
  {
    id: 135,
    name: "Serie A",
    country: "Italy",
    season: 2025,
    logo: "https://crests.football-data.org/384.svg",
  },
  {
    id: 61,
    name: "Ligue 1",
    country: "France",
    season: 2025,
    logo: "https://crests.football-data.org/522.svg",
  },
  {
    id: 88,
    name: "Eredivisie",
    country: "Netherlands",
    season: 2025,
    logo: "https://crests.football-data.org/845.svg",
  },
  {
    id: 94,
    name: "Primeira Liga",
    country: "Portugal",
    season: 2025,
    logo: "https://crests.football-data.org/840.svg",
  },
  {
    id: 203,
    name: "Süper Lig",
    country: "Turkey",
    season: 2025,
    logo: "https://crests.football-data.org/203.svg",
  },
  {
    id: 144,
    name: "Pro League",
    country: "Belgium",
    season: 2025,
    logo: "https://crests.football-data.org/843.svg",
  },
  {
    id: 2,
    name: "Champions League",
    country: "Europe",
    season: 2025,
    logo: "https://crests.football-data.org/742.svg",
  },
  // Americas
  {
    id: 304,
    name: "MLS",
    country: "USA",
    season: 2025,
    logo: "https://crests.football-data.org/2218.svg",
  },
  // Africa
  {
    id: 530,
    name: "CAF Champions League",
    country: "Africa",
    season: 2025,
    logo: "https://crests.football-data.org/764.svg",
  },
];

export const CURRENT_SEASON = 2025;

export default api;

// Export API key so other multi-sport config can reuse it when available
export { API_KEY };
