import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { getMatchStats, getLineups } from "../services/footballApi";

const MatchDetailScreen = ({ route }) => {
  const { fixtureId } = route.params;
  const [stats, setStats] = useState(null);
  const [lineups, setLineups] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatchDetails();
  }, []);

  const fetchMatchDetails = async () => {
    try {
      const [statsData, lineupsData] = await Promise.all([
        getMatchStats(fixtureId),
        getLineups(fixtureId),
      ]);

      setStats(statsData);
      setLineups(lineupsData);
    } catch (error) {
      console.error("Error fetching match details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E75B6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {stats && stats.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Match Statistics</Text>
          {stats[0].statistics.map((stat, index) => (
            <StatRow
              key={index}
              label={stat.type}
              homeValue={stat.value}
              awayValue={stats[1].statistics[index].value}
            />
          ))}
        </View>
      )}

      {lineups && lineups.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lineups</Text>
          <View style={styles.lineupsContainer}>
            <TeamLineup team={lineups[0]} />
            <TeamLineup team={lineups[1]} />
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const StatRow = ({ label, homeValue, awayValue }) => {
  const homeNum = parseFloat(homeValue) || 0;
  const awayNum = parseFloat(awayValue) || 0;
  const total = homeNum + awayNum;
  const homePercent = total > 0 ? (homeNum / total) * 100 : 50;

  return (
    <View style={styles.statRow}>
      <Text style={styles.statValue}>{homeValue}</Text>
      <View style={styles.statBar}>
        <Text style={styles.statLabel}>{label}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progress, { width: `${homePercent}%` }]} />
        </View>
      </View>
      <Text style={styles.statValue}>{awayValue}</Text>
    </View>
  );
};

const TeamLineup = ({ team }) => (
  <View style={styles.lineup}>
    <Text style={styles.teamFormation}>{team.formation}</Text>
    {team.startXI.map((player, index) => (
      <Text key={index} style={styles.playerName}>
        {player.player.number}. {player.player.name}
      </Text>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingBottom: 80,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    backgroundColor: "#fff",
    marginVertical: 8,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  statValue: {
    width: 40,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  statBar: {
    flex: 1,
    marginHorizontal: 10,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
    textAlign: "center",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progress: {
    height: "100%",
    backgroundColor: "#2E75B6",
  },
  lineupsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  lineup: {
    flex: 1,
  },
  teamFormation: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#2E75B6",
  },
  playerName: {
    fontSize: 12,
    paddingVertical: 4,
    color: "#333",
  },
});

export default MatchDetailScreen;
