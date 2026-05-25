import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { getLiveMatches, getFixturesByDate } from "../services/footballApi";
import MatchCard from "../components/MatchCard";
import SportCycleIcon from "../components/SportCycleIcon";
import { format } from "date-fns";

const LiveScoresScreen = ({ navigation }) => {
  const [liveMatches, setLiveMatches] = useState([]);
  const [todayMatches, setTodayMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setError(null);
      const today = format(new Date(), "yyyy-MM-dd");

      console.log("📅 Fetching matches for:", today);

      const [live, fixtures] = await Promise.all([
        getLiveMatches(),
        getFixturesByDate(today),
      ]);

      console.log("✅ Live matches:", live?.length || 0);
      console.log("✅ Today matches:", fixtures?.length || 0);

      setLiveMatches(live || []);
      setTodayMatches(fixtures || []);

      if (
        (!live || live.length === 0) &&
        (!fixtures || fixtures.length === 0)
      ) {
        setError("No matches found for today. Try checking the Leagues tab!");
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
      setError(
        "Unable to fetch matches. Please check your internet connection.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();

    const interval = setInterval(() => {
      if (liveMatches.length > 0) {
        fetchData();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [liveMatches.length]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderMatch = ({ item }) => (
    <MatchCard
      match={item}
      onPress={() =>
        navigation.navigate("MatchDetail", { fixtureId: item.fixture.id })
      }
    />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      {error ? (
        <>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.emptySubtext}>Pull down to retry</Text>
        </>
      ) : (
        <>
          <SportCycleIcon size={64} color="#666" />
          <Text style={styles.emptyText}>No matches today</Text>
          <Text style={styles.emptySubtext}>
            Check the Leagues tab for standings and fixtures
          </Text>
        </>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E75B6" />
        <Text style={styles.loadingText}>Loading matches...</Text>
      </View>
    );
  }

  // De-duplicate matches: exclude today's matches that are already in live matches
  const liveMatchIds = new Set(liveMatches.map((m) => m.fixture.id));
  const uniqueTodayMatches = todayMatches.filter(
    (m) => !liveMatchIds.has(m.fixture.id),
  );
  const allMatches = [...liveMatches, ...uniqueTodayMatches];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E75B6" />

      <FlatList
        data={allMatches}
        renderItem={renderMatch}
        keyExtractor={(item) =>
          `${item.fixture.id}_${item.fixture.status.short}`
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2E75B6"]}
            tintColor="#2E75B6"
          />
        }
        ListHeaderComponent={() => (
          <>
            {liveMatches.length > 0 && (
              <View style={styles.sectionHeader}>
                <View style={styles.liveHeaderDot} />
                <Text style={styles.sectionTitle}>LIVE NOW</Text>
                <Text style={styles.liveCount}>{liveMatches.length}</Text>
              </View>
            )}
            {liveMatches.length > 0 && todayMatches.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Today's Matches</Text>
              </View>
            )}
          </>
        )}
        ListEmptyComponent={renderEmptyComponent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          liveMatches.length === 0 && todayMatches.length === 0
            ? styles.emptyList
            : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#87CEEB",
    paddingBottom: 80,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#87CEEB",
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: "#666",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 2,
    borderBottomColor: "#e0e0e0",
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  liveHeaderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ff4444",
    marginRight: 10,
  },
  liveCount: {
    marginLeft: 8,
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#F44336",
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  emptyList: {
    flexGrow: 1,
  },
});

export default LiveScoresScreen;
