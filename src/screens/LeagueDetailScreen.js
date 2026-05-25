import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import {
  getStandings,
  getTeamsByLeague,
  getFixturesByLeague,
} from "../services/footballApi";

const LeagueDetailScreen = ({ route, navigation }) => {
  const { league } = route.params;
  const [activeTab, setActiveTab] = useState("standings");
  const [standings, setStandings] = useState([]);
  const [teams, setTeams] = useState([]);
  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "standings") {
        const standingsData = await getStandings(league.id, league.season);
        setStandings(standingsData);
      } else if (activeTab === "teams") {
        const teamsData = await getTeamsByLeague(league.id, league.season);
        setTeams(teamsData);
      } else if (activeTab === "fixtures") {
        const fixturesData = await getFixturesByLeague(
          league.id,
          league.season,
        );
        setFixtures(fixturesData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderStanding = ({ item }) => {
    let backgroundColor = "#fff";
    if (item.rank <= 4) {
      backgroundColor = "#E8F5E9";
    } else if (item.rank === 5 || item.rank === 6) {
      backgroundColor = "#FFF3E0";
    } else if (item.rank >= standings.length - 2) {
      backgroundColor = "#FFEBEE";
    }

    return (
      <TouchableOpacity
        style={[styles.standingRow, { backgroundColor }]}
        onPress={() =>
          navigation.navigate("TeamDetail", {
            team: item.team,
            league,
          })
        }
      >
        <Text style={styles.rank}>{item.rank}</Text>
        <Image source={{ uri: item.team.logo }} style={styles.teamLogo} />
        <Text style={styles.teamName} numberOfLines={1}>
          {item.team.name}
        </Text>
        <Text style={styles.stat}>{item.all.played}</Text>
        <Text style={styles.stat}>{item.all.win}</Text>
        <Text style={styles.stat}>{item.all.draw}</Text>
        <Text style={styles.stat}>{item.all.loss}</Text>
        <Text style={styles.stat}>{item.goalsDiff}</Text>
        <Text style={[styles.stat, styles.points]}>{item.points}</Text>
      </TouchableOpacity>
    );
  };

  const renderTeam = ({ item }) => (
    <TouchableOpacity
      style={styles.teamCard}
      onPress={() =>
        navigation.navigate("TeamDetail", {
          team: item.team,
          league,
        })
      }
    >
      <Image source={{ uri: item.team.logo }} style={styles.teamCardLogo} />
      <View style={styles.teamCardInfo}>
        <Text style={styles.teamCardName}>{item.team.name}</Text>
        <Text style={styles.teamCardVenue}>{item.venue.name}</Text>
        <Text style={styles.teamCardCity}>{item.venue.city}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderFixture = ({ item }) => (
    <TouchableOpacity
      style={styles.fixtureCard}
      onPress={() =>
        navigation.navigate("MatchDetail", { fixtureId: item.fixture.id })
      }
    >
      <Text style={styles.fixtureDate}>
        {new Date(item.fixture.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}
      </Text>
      <View style={styles.fixtureTeams}>
        <View style={styles.fixtureTeam}>
          <Image
            source={{ uri: item.teams.home.logo }}
            style={styles.fixtureTeamLogo}
          />
          <Text style={styles.fixtureTeamName}>{item.teams.home.name}</Text>
        </View>
        <View style={styles.fixtureScore}>
          <Text style={styles.scoreText}>{item.goals.home ?? "-"}</Text>
          <Text style={styles.scoreSeparator}>:</Text>
          <Text style={styles.scoreText}>{item.goals.away ?? "-"}</Text>
        </View>
        <View style={styles.fixtureTeam}>
          <Image
            source={{ uri: item.teams.away.logo }}
            style={styles.fixtureTeamLogo}
          />
          <Text style={styles.fixtureTeamName}>{item.teams.away.name}</Text>
        </View>
      </View>
      <Text style={styles.fixtureStatus}>{item.fixture.status.short}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image source={{ uri: league.logo }} style={styles.headerLogo} />
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{league.name}</Text>
          <Text style={styles.headerSubtitle}>
            {league.country} • {league.season}-{league.season + 1}
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "standings" && styles.activeTab]}
          onPress={() => setActiveTab("standings")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "standings" && styles.activeTabText,
            ]}
          >
            Standings
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "teams" && styles.activeTab]}
          onPress={() => setActiveTab("teams")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "teams" && styles.activeTabText,
            ]}
          >
            Teams
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "fixtures" && styles.activeTab]}
          onPress={() => setActiveTab("fixtures")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "fixtures" && styles.activeTabText,
            ]}
          >
            Fixtures
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2E75B6" />
        </View>
      ) : (
        <>
          {activeTab === "standings" && (
            <>
              <View style={styles.tableHeader}>
                <Text style={styles.headerRank}>#</Text>
                <Text style={styles.headerTeam}>Team</Text>
                <Text style={styles.headerStat}>P</Text>
                <Text style={styles.headerStat}>W</Text>
                <Text style={styles.headerStat}>D</Text>
                <Text style={styles.headerStat}>L</Text>
                <Text style={styles.headerStat}>GD</Text>
                <Text style={styles.headerStat}>Pts</Text>
              </View>
              <FlatList
                data={standings}
                renderItem={renderStanding}
                keyExtractor={(item) => item.team.id.toString()}
              />
            </>
          )}

          {activeTab === "teams" && (
            <FlatList
              data={teams}
              renderItem={renderTeam}
              keyExtractor={(item) => item.team.id.toString()}
              numColumns={2}
              contentContainerStyle={styles.teamsGrid}
            />
          )}

          {activeTab === "fixtures" && (
            <FlatList
              data={fixtures}
              renderItem={renderFixture}
              keyExtractor={(item) => item.fixture.id.toString()}
              contentContainerStyle={styles.fixturesList}
            />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingBottom: 80,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerLogo: {
    width: 60,
    height: 60,
    marginRight: 15,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 2,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#2E75B6",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#2E75B6",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Standings styles
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 2,
    borderBottomColor: "#2E75B6",
    alignItems: "center",
  },
  headerRank: {
    width: 30,
    fontSize: 11,
    fontWeight: "bold",
    color: "#666",
  },
  headerTeam: {
    flex: 1,
    fontSize: 11,
    fontWeight: "bold",
    color: "#666",
  },
  headerStat: {
    width: 30,
    fontSize: 11,
    fontWeight: "bold",
    color: "#666",
    textAlign: "center",
  },
  standingRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    alignItems: "center",
  },
  rank: {
    width: 30,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  teamLogo: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  teamName: {
    flex: 1,
    fontSize: 13,
    color: "#333",
  },
  stat: {
    width: 30,
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  points: {
    fontWeight: "bold",
    color: "#2E75B6",
  },
  // Teams styles
  teamsGrid: {
    padding: 10,
  },
  teamCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    margin: 5,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  teamCardLogo: {
    width: 60,
    height: 60,
    marginBottom: 10,
  },
  teamCardInfo: {
    alignItems: "center",
  },
  teamCardName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 4,
  },
  teamCardVenue: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
  },
  teamCardCity: {
    fontSize: 10,
    color: "#999",
    textAlign: "center",
  },
  // Fixtures styles
  fixturesList: {
    padding: 15,
  },
  fixtureCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  fixtureDate: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
    fontWeight: "600",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  fixtureTeams: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  fixtureTeam: {
    flex: 1,
    alignItems: "center",
  },
  fixtureTeamLogo: {
    width: 30,
    height: 30,
    marginBottom: 5,
  },
  fixtureTeamName: {
    fontSize: 11,
    color: "#333",
    textAlign: "center",
  },
  fixtureScore: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  scoreSeparator: {
    fontSize: 18,
    color: "#999",
    marginHorizontal: 8,
  },
  fixtureStatus: {
    fontSize: 10,
    color: "#2E75B6",
    textAlign: "center",
    fontWeight: "600",
  },
});

export default LeagueDetailScreen;
