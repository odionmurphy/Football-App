import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
} from "react-native";
import SportCycleIcon from "../components/SportCycleIcon";
import {
  getLeaguesBySport,
  SPORT_META,
  getMatchesForLeague,
} from "../services/sportMeta";
import { useTheme } from "../theme/ThemeContext";

const HomeScreen = ({ navigation }) => {
  const { theme, toggle } = useTheme();
  const [selectedSport, setSelectedSport] = useState("Football");
  const [expanded, setExpanded] = useState({});
  const [matchesByLeague, setMatchesByLeague] = useState({});
  const [loadingLeague, setLoadingLeague] = useState(null);

  const HEADER_HEIGHT =
    (StatusBar.currentHeight ? StatusBar.currentHeight : 12) + 12 + 12;
  const SPORT_SELECTOR_HEIGHT = 56;

  const topLeagues = getLeaguesBySport(selectedSport).slice(0, 5);

  const SPORTS = [
    { key: "Football", emoji: "⚽" },
    { key: "Hockey", emoji: "🥅" },
    { key: "Basketball", emoji: "🏀" },
    { key: "Tennis", emoji: "🎾" },
    { key: "Cricket", emoji: "🏏" },
  ];

  const onToggleExpand = async (item) => {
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

  const renderLeagueCard = ({ item }) => (
    <View>
      <TouchableOpacity
        style={[styles.leagueCard, { backgroundColor: theme.surface }]}
        onPress={() => onToggleExpand(item)}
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
        </View>
        <Text style={[styles.arrow, { color: theme.accent }]}>
          {" "}
          {expanded[item.id] ? "˅" : "›"}
        </Text>
      </TouchableOpacity>

      {expanded[item.id] ? (
        <View
          style={[
            styles.matchesContainer,
            {
              backgroundColor:
                theme.name === "sky"
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.03)",
            },
          ]}
        >
          {loadingLeague === item.id ? (
            <Text style={[styles.loadingText, { color: theme.muted }]}>
              Loading matches…
            </Text>
          ) : (
            (matchesByLeague[item.id] || []).map((m) => (
              <View key={m.id} style={styles.matchRow}>
                <Text style={[styles.matchTime, { color: theme.muted }]}>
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
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* absolute header */}
      <View style={[styles.header, { backgroundColor: theme.accent }]}>
        <SportCycleIcon size={28} color="#fff" />
        <Text style={[styles.headerTitle, { color: "#fff" }]}>Sports</Text>
      </View>

      {/* absolute theme toggle */}
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.9}
        style={[
          styles.themeToggle,
          {
            top: StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 28,
            backgroundColor: theme.surface,
            borderColor: theme.accent,
          },
        ]}
      >
        <Text style={[styles.themeToggleIcon, { color: theme.text }]}>
          {" "}
          {theme.name === "sky" ? "🌙" : "☀️"}
        </Text>
      </TouchableOpacity>

      {/* leave header absolute; place sport selector in normal flow below header */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: HEADER_HEIGHT + 8,
          paddingBottom: 80,
        }}
        scrollEventThrottle={16}
      >
        {/* Sports selector (in-flow) */}
        <View style={[styles.sportsSelectorWrap, { marginTop: 8 }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SPORTS.map((s) => (
              <TouchableOpacity
                key={s.key}
                style={[
                  styles.sportPill,
                  {
                    backgroundColor:
                      s.key === selectedSport ? theme.surface : "transparent",
                  },
                ]}
                onPress={() => setSelectedSport(s.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.sportText, { color: theme.text }]}>
                  {" "}
                  {s.emoji} {s.key}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        {/* Top leagues */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              🏆 Top Leagues
            </Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Leagues", {
                  screen: "LeaguesList",
                  params: { sport: selectedSport },
                })
              }
            >
              <Text style={[styles.viewAllLink, { color: theme.accent }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={topLeagues}
            renderItem={renderLeagueCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        </View>

        {/* Quick Links */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            ⚡ Quick Links
          </Text>
          <View style={styles.quickLinksContainer}>
            <TouchableOpacity
              style={[styles.quickLink, { backgroundColor: theme.surface }]}
              onPress={() => navigation.navigate("Live")}
            >
              <Text style={[styles.quickLinkIcon, { color: theme.accent }]}>
                📡
              </Text>
              <Text style={[styles.quickLinkText, { color: theme.text }]}>
                Live Matches
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickLink, { backgroundColor: theme.surface }]}
              onPress={() => navigation.navigate("Leagues")}
            >
              <Text style={[styles.quickLinkIcon, { color: theme.accent }]}>
                📊
              </Text>
              <Text style={[styles.quickLinkText, { color: theme.text }]}>
                All Leagues
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.muted }]}>
            powered by football-data.org
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight : 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 12,
  },
  headerEmoji: { fontSize: 28 },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#fff" },
  section: { paddingHorizontal: 15, paddingVertical: 15 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  viewAllLink: { fontSize: 14, fontWeight: "600" },
  listContent: { paddingBottom: 10 },
  leagueCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  leagueLogo: { width: 45, height: 45, marginRight: 12 },
  leagueInfo: { flex: 1 },
  leagueName: { fontSize: 16, fontWeight: "bold", marginBottom: 3 },
  leagueCountry: { fontSize: 12 },
  arrow: { fontSize: 28, fontWeight: "300" },
  quickLinksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  quickLink: {
    flex: 1,
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickLinkIcon: { fontSize: 32, marginBottom: 8 },
  quickLinkText: { fontSize: 13, fontWeight: "600", textAlign: "center" },
  footer: { paddingVertical: 20, alignItems: "center" },
  footerText: { fontSize: 12 },
  sportsSelectorWrap: {
    paddingVertical: 8,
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
  sportText: { fontWeight: "600" },
  matchesContainer: {
    paddingHorizontal: 18,
    paddingVertical: 8,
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
  matchTime: { width: 60, fontWeight: "600" },
  matchTeams: { flex: 1 },
  matchTeam: { paddingVertical: 2 },
  loadingText: { paddingVertical: 8 },
  themeToggle: {
    position: "absolute",
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 1,
    zIndex: 30,
  },
  themeToggleIcon: { fontSize: 16 },
  scroll: { flex: 1 },
});

export default HomeScreen;
