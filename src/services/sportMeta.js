import { LEAGUES, getFixturesByLeague } from "./footballApi";
import multiSportApi from "./multiSportApi";

// Color & emoji metadata for each sport
export const SPORT_META = {
  All: { color: "#FFFFFF", emoji: "⭐" },
  Football: { color: "#87CEEB", emoji: "⚽" },
  Hockey: { color: "#00BFFF", emoji: "🥅" },
  Basketball: { color: "#FF8C00", emoji: "🏀" },
  Tennis: { color: "#32CD32", emoji: "🎾" },
  Cricket: { color: "#FFD700", emoji: "🏏" },
};

const makeMockLeagues = (prefix, count = 6) =>
  Array.from({ length: count }).map((_, i) => ({
    id: `${prefix}-${i + 1}`,
    name: `${prefix} League ${i + 1}`,
    country: prefix,
    season: 2025,
    logo: "https://via.placeholder.com/80/CCCCCC/000000?text=LG",
    sport: prefix,
  }));

export const getLeaguesBySport = (sport = "Football") => {
  if (!sport || sport === "Football") {
    return LEAGUES.map((l) => ({ ...l, sport: "Football" }));
  }

  if (sport === "All") {
    // combine football + mocks for others
    const other = [
      ...makeMockLeagues("Hockey", 6),
      ...makeMockLeagues("Basketball", 6),
      ...makeMockLeagues("Tennis", 4),
      ...makeMockLeagues("Cricket", 5),
    ];
    return [...LEAGUES.map((l) => ({ ...l, sport: "Football" })), ...other];
  }

  // hockey, basketball, tennis, cricket -> mock lists
  return makeMockLeagues(sport, sport === "Tennis" ? 4 : 6);
};

export const getAllLeagues = () => getLeaguesBySport("All");

// Return matches for a league. For Football we delegate to the footballApi
// fixtures function (which uses mock data in development). For other sports
// generate simple mock match entries.
export const getMatchesForLeague = async (league) => {
  if (!league) return [];
  if (league.sport === "Football") {
    try {
      const fixtures = await getFixturesByLeague(league.id, league.season);
      // normalize to simple shape
      return fixtures.map((f) => ({
        id: f.fixture.id,
        home: f.teams.home.name,
        away: f.teams.away.name,
        time: new Date(f.fixture.date).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: f.fixture.status.short || "NS",
      }));
    } catch (e) {
      return [];
    }
  }

  // Try multi-sport API if configured
  try {
    const external = await multiSportApi.getFixturesByLeagueForSport(
      league.sport,
      league.id,
      league.season,
    );
    if (external) {
      const items = external.response || external.data || external;
      if (Array.isArray(items)) {
        return items.map((it, idx) => {
          const fixture = it.fixture || it;
          const teams = it.teams || it;
          const home =
            teams.home?.name || fixture.home?.name || `Home ${idx + 1}`;
          const away =
            teams.away?.name || fixture.away?.name || `Away ${idx + 1}`;
          const timeRaw =
            fixture.date ||
            fixture.start ||
            fixture.timestamp ||
            `${15 + idx}:00`;
          const dateStr = new Date(timeRaw).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
          return {
            id: it.id || `${league.id}-m-${idx + 1}`,
            home,
            away,
            time: dateStr,
            status:
              (fixture.status && (fixture.status.short || fixture.status)) ||
              "NS",
          };
        });
      }
    }
  } catch (e) {
    // ignore and fall back
  }

  // Mock matches for non-football sports (fallback)
  const matches = Array.from({ length: 5 }).map((_, i) => ({
    id: `${league.id}-m-${i + 1}`,
    home: `${league.name} Team ${i * 2 + 1}`,
    away: `${league.name} Team ${i * 2 + 2}`,
    time: `${15 + i}:00`,
    status: "NS",
  }));
  return matches;
};
