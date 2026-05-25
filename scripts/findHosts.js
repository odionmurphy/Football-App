const axios = require("axios");

const API_KEY = "69b56d26a38ac9aa476a744372996709";

const candidates = {
  hockey: [
    "https://v3.icehockey.api-sports.io",
    "https://v1.icehockey.api-sports.io",
    "https://v3.hockey.api-sports.io",
    "https://v1.hockey.api-sports.io",
  ],
  tennis: [
    "https://v3.tennis.api-sports.io",
    "https://v1.tennis.api-sports.io",
    "https://tennis.api-sports.io",
    "https://api-sports-tennis-v1.p.rapidapi.com",
    "https://api.tennisdata.org",
  ],
  cricket: [
    "https://v3.cricket.api-sports.io",
    "https://v1.cricket.api-sports.io",
    "https://cricket.api-sports.io",
    "https://api-cricket-v1.p.rapidapi.com",
    "https://api.cricapi.com",
  ],
};

const testHost = async (sport, base) => {
  const url = `${base}/fixtures`;
  try {
    const res = await axios.get(url, {
      params: { live: "all" },
      headers: { "x-apisports-key": API_KEY },
      timeout: 8000,
    });
    console.log(
      `${sport} ${base} -> status ${res.status} responseLen=${res.data?.response?.length ?? "N/A"}`,
    );
    return true;
  } catch (e) {
    if (e.response) {
      console.log(`${sport} ${base} -> HTTP ${e.response.status}`);
    } else {
      console.log(`${sport} ${base} -> network error: ${e.message}`);
    }
    return false;
  }
};

const run = async () => {
  for (const sport of Object.keys(candidates)) {
    console.log("\nProbing hosts for", sport);
    for (const base of candidates[sport]) {
      // eslint-disable-next-line no-await-in-loop
      await testHost(sport, base);
    }
  }
};

run();
