import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import {
  getLeaguesBySport,
  getAllLeagues,
  SPORT_META,
  getMatchesForLeague,
} from "../services/sportMeta";

import { useTheme } from "../theme/ThemeContext";

const LeaguesScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const initialSport = route?.params?.sport ?? "All";
  const [selectedSport, setSelectedSport] = useState(initialSport);
  const SPORTS = [
    "All",
    "Football",
    "Hockey",
    "Basketball",
    "Tennis",
    "Cricket",
  ];

  const leaguesToShow =
    selectedSport === "All"
      ? getAllLeagues()
      : getLeaguesBySport(selectedSport);
  const sportColor = SPORT_META[selectedSport]?.color || "#87CEEB";

  const [expanded, setExpanded] = useState({});
  const [matchesByLeague, setMatchesByLeague] = useState({});
  const [loadingLeague, setLoadingLeague] = useState(null);

  const toggleExpand = async (item) => {
    const id = item.id.toString();
    const isExpanded = !!expanded[id];
    if (isExpanded) {
      setExpanded((s) => ({ ...s, [id]: false }));
      return;
    }
    setExpanded((s) => ({ ...s, [id]: true }));
    if (!matchesByLeague[id]) {
      setLoadingLeague(id);
      const matches = await getMatchesForLeague(item);
      setMatchesByLeague((m) => ({ ...m, [id]: matches }));
      setLoadingLeague(null);
    }
  };

  const renderLeague = ({ item }) => (
    <View>
      <TouchableOpacity
        style={[
          styles.leagueCard,
          { backgroundColor: theme.surface },
          {
            borderColor: sportColor,
            borderWidth: 1,
            shadowColor: sportColor,
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 4,
          },
        ]}
        onPress={() => toggleExpand(item)}
        activeOpacity={0.8}
      >
        <Image source={{ uri: item.logo }} style={styles.leagueLogo} />
        <View style={styles.leagueInfo}>
          <Text style={[styles.leagueName, { color: theme.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.leagueCountry, { color: theme.muted }]}>
            {item.country}
          </Text>
          <Text style={styles.leagueSeason}>
            Season {item.season}-{item.season + 1}
          </Text>
        </View>
        <Text style={styles.arrow}>{expanded[item.id] ? "˅" : "›"}</Text>
      </TouchableOpacity>

      {expanded[item.id] ? (
        <View
          style={[styles.matchesContainer, { backgroundColor: theme.surface }]}
        >
          {loadingLeague === item.id ? (
            <Text style={[styles.loadingText, { color: theme.text }]}>
              Loading matches…
            </Text>
          ) : (
            (matchesByLeague[item.id] || []).map((m) => (
              <View key={m.id} style={styles.matchRow}>
                <Text style={[styles.matchTime, { color: theme.text }]}>
                  {m.time}
                </Text>
                <View style={styles.matchTeams}>
                  <Text style={[styles.matchTeam, { color: theme.text }]}>
                    {m.home}
                  </Text>
                  <Text style={[styles.matchTeam, { color: theme.text }]}>
                    {m.away}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.sportsSelectorWrap}>
        <FlatList
          horizontal
          data={SPORTS}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={
                item === selectedSport
                  ? [styles.sportPill, styles.sportPillActive]
                  : styles.sportPill
              }
              onPress={() => setSelectedSport(item)}
            >
              <Text
                style={
                  item === selectedSport
                    ? [styles.sportText, styles.sportTextActive]
                    : styles.sportText
                }
              >
                {SPORT_META[item]?.emoji || ""} {item}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      <FlatList
        data={leaguesToShow}
        renderItem={renderLeague}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#87CEEB",
  },
  listContent: {
    padding: 15,
    paddingBottom: 95,
  },
  leagueCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  leagueLogo: {
    width: 50,
    height: 50,
    marginRight: 15,
  },
  leagueInfo: {
    flex: 1,
  },
  leagueName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  leagueCountry: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  leagueSeason: {
    fontSize: 12,
    color: "#2E75B6",
    fontWeight: "600",
  },
  arrow: {
    fontSize: 30,
    color: "#ccc",
    fontWeight: "300",
  },
  sportsSelectorWrap: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "transparent",
  },
  sportPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    marginRight: 10,
  },
  sportPillActive: {
    backgroundColor: "#fff",
    elevation: 2,
  },
  sportText: {
    color: "#fff",
    fontWeight: "600",
  },
  sportTextActive: {
    color: "#333",
  },
  matchesContainer: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    marginBottom: 10,
  },
  matchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  matchTime: {
    width: 60,
    color: "#333",
    fontWeight: "600",
  },
  matchTeams: {
    flex: 1,
  },
  matchTeam: {
    color: "#333",
    paddingVertical: 2,
  },
  loadingText: {
    color: "#333",
    paddingVertical: 8,
  },
});

export default LeaguesScreen;
