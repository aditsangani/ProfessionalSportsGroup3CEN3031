const base = "https://api.balldontlie.io/v1";

// calls the basketball API and checks that it worked
async function callApi(path) {
  const response = await fetch(base + path, {
    headers: { Authorization: process.env.BALLDONTLIE_API_KEY || "" },
  });
  if (!response.ok) {
    throw new Error("balldontlie error " + response.status);
  }
  return response.json();
}

// finds players whose name matches the search text
async function searchPlayers(name) {
  return callApi("/players?per_page=10&search=" + encodeURIComponent(name));
}

// gets one player by their id
async function getPlayer(id) {
  return callApi("/players/" + encodeURIComponent(id));
}

// gets player stats between two dates
async function getGameStats(playerId, startDate, endDate) {
  return callApi(
    "/stats?per_page=100&player_ids[]=" + playerId +
    "&start_date=" + startDate + "&end_date=" + endDate
  );
}

module.exports = { searchPlayers, getPlayer, getGameStats };