import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

const MatchCard = ({ match, onPress }) => {
  const { fixture, teams, goals, league } = match;
  const isLive =
    fixture.status.short === "1H" ||
    fixture.status.short === "2H" ||
    fixture.status.short === "HT";
  const isFinished = fixture.status.short === "FT";
  const isScheduled =
    fixture.status.short === "NS" || fixture.status.short === "TBD";

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.leagueInfo}>
        <Image
          source={{ uri: league.logo }}
          style={styles.leagueLogo}
          resizeMode="contain"
        />
        <Text style={styles.leagueName}>{league.name}</Text>
      </View>

      <View style={styles.matchInfo}>
        <View style={styles.team}>
          <Image
            source={{ uri: teams.home.logo }}
            style={styles.teamLogo}
            resizeMode="contain"
          />
          <Text style={styles.teamName} numberOfLines={2}>
            {teams.home.name}
          </Text>
        </View>

        <View style={styles.scoreContainer}>
          {isLive && (
            <View style={styles.liveIndicatorContainer}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}

          {isScheduled ? (
            <Text style={styles.scheduledTime}>
              {new Date(fixture.date).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </Text>
          ) : (
            <View style={styles.score}>
              <Text style={styles.scoreText}>{goals.home ?? "-"}</Text>
              <Text style={styles.scoreSeparator}>:</Text>
              <Text style={styles.scoreText}>{goals.away ?? "-"}</Text>
            </View>
          )}

          <Text style={styles.status}>
            {isFinished
              ? "FT"
              : isLive
                ? `${fixture.status.elapsed}'`
                : fixture.status.short}
          </Text>
        </View>

        <View style={styles.team}>
          <Image
            source={{ uri: teams.away.logo }}
            style={styles.teamLogo}
            resizeMode="contain"
          />
          <Text style={styles.teamName} numberOfLines={2}>
            {teams.away.name}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    padding: 15,

 elevation: 3, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    
  },
  leagueInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  leagueLogo: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  leagueName: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  matchInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  team: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 5,
  },
  teamLogo: {
    width: 45,
    height: 45,
    marginBottom: 8,
  },
  teamName: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    color: "#333",
  },
  scoreContainer: {
    alignItems: "center",
    minWidth: 90,
    paddingHorizontal: 10,
  },
  liveIndicatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ff4444",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#fff",
    marginRight: 5,
  },
  liveText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  score: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
  },
  scoreSeparator: {
    fontSize: 28,
    color: "#999",
    marginHorizontal: 10,
  },
  scheduledTime: {
    fontSize: 16,
    color: "#2E75B6",
    fontWeight: "600",
  },
  status: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    fontWeight: "500",
  },
});

export default MatchCard;
