import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { getTeamStatistics } from "../services/footballApi";

const TeamDetailScreen = ({ route }) => {
  const { team, league } = route.params;
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamStats();
  }, []);

  const fetchTeamStats = async () => {
    try {
      const stats = await getTeamStatistics(league.id, league.season, team.id);
      setStatistics(stats);
    } catch (error) {
      console.error("Error fetching team stats:", error);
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

  if (!statistics) {
    return (
      <View style={styles.centered}>
        <Text>No statistics available</Text>
      </View>
    );
  }

  const { form, fixtures, goals, clean_sheet, failed_to_score } = statistics;

  return (
    <ScrollView style={styles.container}>
      {/* Team Header */}
      <View style={styles.header}>
        <Image source={{ uri: team.logo }} style={styles.teamLogo} />
        <View style={styles.headerInfo}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.founded}>
            Founded: {statistics.team.founded || "N/A"}
          </Text>
        </View>
      </View>

      {/* Recent Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Form</Text>
        <View style={styles.formContainer}>
          {form
            ?.split("")
            .reverse()
            .map((result, index) => (
              <View
                key={index}
                style={[
                  styles.formBadge,
                  result === "W" && styles.win,
                  result === "D" && styles.draw,
                  result === "L" && styles.loss,
                ]}
              >
                <Text style={styles.formText}>{result}</Text>
              </View>
            ))}
        </View>
      </View>

      {/* Fixtures Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Match Statistics</Text>
        <View style={styles.statsGrid}>
          <StatBox label="Played" value={fixtures.played.total} />
          <StatBox label="Wins" value={fixtures.wins.total} color="#4CAF50" />
          <StatBox label="Draws" value={fixtures.draws.total} color="#FF9800" />
          <StatBox
            label="Losses"
            value={fixtures.loses.total}
            color="#F44336"
          />
        </View>
      </View>

      {/* Goals Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Goals</Text>
        <View style={styles.statsGrid}>
          <StatBox
            label="Scored"
            value={goals.for.total.total}
            color="#2E75B6"
          />
          <StatBox
            label="Conceded"
            value={goals.against.total.total}
            color="#F44336"
          />
          <StatBox
            label="Clean Sheets"
            value={clean_sheet.total}
            color="#4CAF50"
          />
          <StatBox
            label="Failed to Score"
            value={failed_to_score.total}
            color="#999"
          />
        </View>
      </View>

      {/* Goals Average */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Average Goals Per Match</Text>
        <View style={styles.statsRow}>
          <View style={styles.avgStat}>
            <Text style={styles.avgLabel}>Scored</Text>
            <Text style={styles.avgValue}>{goals.for.average.total}</Text>
          </View>
          <View style={styles.avgStat}>
            <Text style={styles.avgLabel}>Conceded</Text>
            <Text style={styles.avgValue}>{goals.against.average.total}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const StatBox = ({ label, value, color = "#333" }) => (
  <View style={styles.statBox}>
    <Text style={[styles.statValue, { color }]}>{value || 0}</Text>
    <Text style={styles.statLabel}>{label}</Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  teamLogo: {
    width: 80,
    height: 80,
    marginRight: 20,
  },
  headerInfo: {
    flex: 1,
  },
  teamName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  founded: {
    fontSize: 14,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    marginTop: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  formContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  formBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 5,
  },
  win: {
    backgroundColor: "#4CAF50",
  },
  draw: {
    backgroundColor: "#FF9800",
  },
  loss: {
    backgroundColor: "#F44336",
  },
  formText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statBox: {
    width: "48%",
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    alignItems: "center",
  },
  statValue: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  avgStat: {
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 20,
    flex: 1,
    marginHorizontal: 5,
  },
  avgLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  avgValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2E75B6",
  },
});

export default TeamDetailScreen;
