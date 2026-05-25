const axios = require("axios");

const API_KEY = "69b56d26a38ac9aa476a744372996709";

const endpoints = {
  basketball: "https://v1.basketball.api-sports.io/fixtures",
  hockey: "https://v1.icehockey.api-sports.io/fixtures",
  tennis: "https://v1.tennis.api-sports.io/fixtures",
  cricket: "https://cricket.api-sports.io/fixtures",
};

const test = async () => {
  for (const [sport, url] of Object.entries(endpoints)) {
    try {
      console.log(`\nTesting ${sport} -> ${url}`);
      const res = await axios.get(url, {
        params: { live: "all" },
        headers: { "x-apisports-key": API_KEY },
        timeout: 10000,
      });
      console.log(sport, "status", res.status);
      if (res.data && res.data.response) {
        console.log(sport, "response length:", res.data.response.length);
      } else {
        console.log(sport, "no response data");
      }
    } catch (e) {
      if (e.response) {
        console.error(
          sport,
          "error status",
          e.response.status,
          e.response.data || "",
        );
      } else {
        console.error(sport, "request failed", e.message);
      }
    }
  }
};

test();
