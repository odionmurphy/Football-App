const now = new Date();

const makeFixture = (idOffset, minutesOffset = 0, statusShort = "NS", baseDate = now) => ({
  fixture: {
    id: 100000 + idOffset,
    date: new Date(baseDate.getTime() + minutesOffset * 60000).toISOString(),
    status: {
      short: statusShort,
      elapsed: statusShort === "1H" || statusShort === "2H" ? 30 : null,
    },
  },
});

// Map integer league IDs to league codes for lookups
const LEAGUE_ID_MAP = {
  39: "PL",       // Premier League
  140: "LA_LIGA",  // La Liga
  78: "BL1",      // Bundesliga
  135: "SA",      // Serie A
  61: "FL1",      // Ligue 1
  88: "EREDIV",   // Eredivisie
  94: "PRIMEIRA", // Primeira Liga
  203: "SUPER",   // Süper Lig
  144: "BPRO",    // Belgian Pro League
  2: "CL",        // Champions League
  304: "MLS",     // MLS
  530: "CAF",     // CAF Champions League
};

// League-specific mock data
const LEAGUE_FIXTURES = {
  PL: {
    // Premier League
    name: "Premier League",
    logo: "https://crests.football-data.org/766.svg",
    teams: [
      {
        name: "Manchester United",
        logo: "https://crests.football-data.org/1.svg",
      },
      { name: "Liverpool", logo: "https://crests.football-data.org/64.svg" },
      {
        name: "Manchester City",
        logo: "https://crests.football-data.org/65.svg",
      },
      { name: "Chelsea", logo: "https://crests.football-data.org/49.svg" },
      { name: "Arsenal", logo: "https://crests.football-data.org/57.svg" },
    ],
  },
  LA_LIGA: {
    // La Liga
    name: "La Liga",
    logo: "https://crests.football-data.org/558.svg",
    teams: [
      { name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" },
      { name: "Barcelona", logo: "https://crests.football-data.org/81.svg" },
      {
        name: "Atlético Madrid",
        logo: "https://crests.football-data.org/78.svg",
      },
      { name: "Valencia", logo: "https://crests.football-data.org/107.svg" },
      { name: "Sevilla", logo: "https://crests.football-data.org/559.svg" },
    ],
  },
  BL1: {
    // Bundesliga
    name: "Bundesliga",
    logo: "https://crests.football-data.org/394.svg",
    teams: [
      {
        name: "Bayern Munich",
        logo: "https://crests.football-data.org/27.svg",
      },
      {
        name: "Borussia Dortmund",
        logo: "https://crests.football-data.org/28.svg",
      },
      { name: "Leverkusen", logo: "https://crests.football-data.org/38.svg" },
      { name: "Stuttgart", logo: "https://crests.football-data.org/35.svg" },
      { name: "RB Leipzig", logo: "https://crests.football-data.org/721.svg" },
    ],
  },
  SA: {
    // Serie A
    name: "Serie A",
    logo: "https://crests.football-data.org/384.svg",
    teams: [
      { name: "Juventus", logo: "https://crests.football-data.org/19.svg" },
      { name: "AC Milan", logo: "https://crests.football-data.org/98.svg" },
      { name: "Inter", logo: "https://crests.football-data.org/163.svg" },
      { name: "AS Roma", logo: "https://crests.football-data.org/87.svg" },
      { name: "Napoli", logo: "https://crests.football-data.org/184.svg" },
    ],
  },
  FL1: {
    // Ligue 1
    name: "Ligue 1",
    logo: "https://crests.football-data.org/522.svg",
    teams: [
      {
        name: "Paris Saint-Germain",
        logo: "https://crests.football-data.org/83.svg",
      },
      {
        name: "Olympique Marseille",
        logo: "https://crests.football-data.org/97.svg",
      },
      { name: "Monaco", logo: "https://crests.football-data.org/91.svg" },
      { name: "Lyon", logo: "https://crests.football-data.org/88.svg" },
      { name: "Lens", logo: "https://crests.football-data.org/92.svg" },
    ],
  },
  CL: {
    // Champions League
    name: "Champions League",
    logo: "https://crests.football-data.org/742.svg",
    teams: [
      { name: "Real Madrid", logo: "https://crests.football-data.org/86.svg" },
      {
        name: "Manchester City",
        logo: "https://crests.football-data.org/65.svg",
      },
      {
        name: "Bayern Munich",
        logo: "https://crests.football-data.org/27.svg",
      },
      { name: "Inter", logo: "https://crests.football-data.org/163.svg" },
      { name: "Liverpool", logo: "https://crests.football-data.org/64.svg" },
    ],
  },
  EREDIV: {
    // Eredivisie
    name: "Eredivisie",
    logo: "https://crests.football-data.org/845.svg",
    teams: [
      { name: "Ajax", logo: "https://crests.football-data.org/672.svg" },
      { name: "PSV", logo: "https://crests.football-data.org/913.svg" },
      { name: "Feyenoord", logo: "https://crests.football-data.org/675.svg" },
      { name: "AZ", logo: "https://crests.football-data.org/316.svg" },
      { name: "Utrecht", logo: "https://crests.football-data.org/320.svg" },
    ],
  },
  PRIMEIRA: {
    // Primeira Liga
    name: "Primeira Liga",
    logo: "https://crests.football-data.org/840.svg",
    teams: [
      { name: "Benfica", logo: "https://crests.football-data.org/71.svg" },
      { name: "Sporting", logo: "https://crests.football-data.org/336.svg" },
      { name: "Porto", logo: "https://crests.football-data.org/1902.svg" },
      { name: "Braga", logo: "https://crests.football-data.org/343.svg" },
      { name: "Vitória Setúbal", logo: "https://crests.football-data.org/346.svg" },
    ],
  },
  SUPER: {
    // Süper Lig
    name: "Süper Lig",
    logo: "https://crests.football-data.org/203.svg",
    teams: [
      { name: "Fenerbahçe", logo: "https://crests.football-data.org/1615.svg" },
      { name: "Galatasaray", logo: "https://crests.football-data.org/1596.svg" },
      { name: "Beşiktaş", logo: "https://crests.football-data.org/1608.svg" },
      { name: "Trabzonspor", logo: "https://crests.football-data.org/1637.svg" },
      { name: "Ankara Keçiörengücü", logo: "https://crests.football-data.org/1666.svg" },
    ],
  },
  BPRO: {
    // Belgian Pro League
    name: "Pro League",
    logo: "https://crests.football-data.org/843.svg",
    teams: [
      { name: "Club Brugge", logo: "https://crests.football-data.org/563.svg" },
      { name: "Anderlecht", logo: "https://crests.football-data.org/562.svg" },
      { name: "Standard Liège", logo: "https://crests.football-data.org/560.svg" },
      { name: "Gent", logo: "https://crests.football-data.org/559.svg" },
      { name: "Charleroi", logo: "https://crests.football-data.org/565.svg" },
    ],
  },
  MLS: {
    // MLS
    name: "MLS",
    logo: "https://crests.football-data.org/2218.svg",
    teams: [
      { name: "LA Galaxy", logo: "https://crests.football-data.org/208.svg" },
      { name: "LAFC", logo: "https://crests.football-data.org/1663.svg" },
      { name: "Inter Miami", logo: "https://crests.football-data.org/1866.svg" },
      { name: "Seattle Sounders", logo: "https://crests.football-data.org/236.svg" },
      { name: "New York Red Bulls", logo: "https://crests.football-data.org/203.svg" },
    ],
  },
  CAF: {
    // CAF Champions League
    name: "CAF Champions League",
    logo: "https://crests.football-data.org/764.svg",
    teams: [
      { name: "Al Ahly", logo: "https://crests.football-data.org/2637.svg" },
      { name: "Kaizer Chiefs", logo: "https://crests.football-data.org/2751.svg" },
      { name: "TP Mazembe", logo: "https://crests.football-data.org/2667.svg" },
      { name: "Orlando Pirates", logo: "https://crests.football-data.org/2754.svg" },
      { name: "Wydad Casablanca", logo: "https://crests.football-data.org/2783.svg" },
    ],
  },
};

export const getMockFixturesByLeague = (leagueId) => {
  // Convert integer league ID to string code if needed
  const leagueCode = typeof leagueId === 'number' ? LEAGUE_ID_MAP[leagueId] : leagueId;
  const league = LEAGUE_FIXTURES[leagueCode] || LEAGUE_FIXTURES["PL"];
  const baseId = Object.keys(LEAGUE_FIXTURES).indexOf(leagueCode) * 100;

  return [
    {
      ...makeFixture(1 + baseId, 30, "1H"),
      teams: {
        home: league.teams[0],
        away: league.teams[1],
      },
      goals: { home: 1, away: 0 },
      league: {
        name: league.name,
        logo: league.logo,
      },
    },
    {
      ...makeFixture(2 + baseId, 240, "NS"),
      teams: {
        home: league.teams[2],
        away: league.teams[3],
      },
      goals: { home: null, away: null },
      league: {
        name: league.name,
        logo: league.logo,
      },
    },
    {
      ...makeFixture(3 + baseId, 360, "FT"),
      teams: {
        home: league.teams[4],
        away: league.teams[0],
      },
      goals: { home: 2, away: 1 },
      league: {
        name: league.name,
        logo: league.logo,
      },
    },
    {
      ...makeFixture(4 + baseId, 120, "FT"),
      teams: {
        home: league.teams[1],
        away: league.teams[2],
      },
      goals: { home: 0, away: 2 },
      league: {
        name: league.name,
        logo: league.logo,
      },
    },
  ];
};

export const getMockMatches = (sport = "football", matchDate = now) => {
  // Use provided date or today
  const baseDate = matchDate instanceof Date ? matchDate : new Date(matchDate);

  switch (sport) {
    case "football":
      return [
        {
          ...makeFixture(1, 120, "1H", baseDate),
          teams: {
            home: {
              name: "FC Mockers",
              logo: "https://via.placeholder.com/60",
            },
            away: {
              name: "United Samples",
              logo: "https://via.placeholder.com/60",
            },
          },
          goals: { home: 1, away: 0 },
          league: {
            name: "Mock League",
            logo: "https://via.placeholder.com/20",
          },
        },
        {
          ...makeFixture(2, 300, "NS", baseDate),
          teams: {
            home: {
              name: "Sample Rovers",
              logo: "https://via.placeholder.com/60",
            },
            away: { name: "Test City", logo: "https://via.placeholder.com/60" },
          },
          goals: { home: null, away: null },
          league: {
            name: "Friendly Cup",
            logo: "https://via.placeholder.com/20",
          },
        },
      ];

    case "basketball":
      return [
        {
          ...makeFixture(11, 150, "HT", baseDate),
          teams: {
            home: {
              name: "Mock Hoopers",
              logo: "https://via.placeholder.com/60",
            },
            away: {
              name: "Sample Nets",
              logo: "https://via.placeholder.com/60",
            },
          },
          goals: { home: 58, away: 61 },
          league: {
            name: "Mock Basketball League",
            logo: "https://via.placeholder.com/20",
          },
        },
      ];

    case "hockey":
      return [
        {
          ...makeFixture(21, 180, "2H", baseDate),
          teams: {
            home: { name: "Ice Mocks", logo: "https://via.placeholder.com/60" },
            away: {
              name: "Frozen Samples",
              logo: "https://via.placeholder.com/60",
            },
          },
          goals: { home: 2, away: 3 },
          league: {
            name: "Mock Hockey League",
            logo: "https://via.placeholder.com/20",
          },
        },
      ];

    case "tennis":
      return [
        {
          ...makeFixture(31, 120, "NS", baseDate),
          teams: {
            home: {
              name: "A. Mockovic",
              logo: "https://via.placeholder.com/60",
            },
            away: { name: "B. Sample", logo: "https://via.placeholder.com/60" },
          },
          goals: { home: null, away: null },
          league: {
            name: "Mock Tennis Open",
            logo: "https://via.placeholder.com/20",
          },
        },
      ];

    case "cricket":
      return [
        {
          ...makeFixture(41, 150, "1H", baseDate),
          teams: {
            home: {
              name: "Mock Strikers",
              logo: "https://via.placeholder.com/60",
            },
            away: {
              name: "Sample Bowlers",
              logo: "https://via.placeholder.com/60",
            },
          },
          goals: { home: 120, away: 115 },
          league: {
            name: "Mock Cricket Series",
            logo: "https://via.placeholder.com/20",
          },
        },
      ];

    default:
      return [];
  }
};

export default { getMockMatches };
