import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../theme/ThemeContext";

import HomeScreen from "../screens/HomeScreen";
import LiveScoresScreen from "../screens/LiveScoresScreen";
import LeaguesScreen from "../screens/LeaguesScreen";
import LeagueDetailScreen from "../screens/LeagueDetailScreen";
import TeamDetailScreen from "../screens/TeamDetailScreen";
import MatchDetailScreen from "../screens/MatchDetailScreen";
import SportCycleIcon from "../components/SportCycleIcon";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Home Stack
const HomeStack = () => {
  const { theme, toggle } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: theme.accent,
          height: 50,
          elevation: 2,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: "600",
          fontSize: 16,
        },
        headerRight: () => (
          <TouchableOpacity
            onPress={toggle}
            style={{
              marginRight: 12,
              padding: 6,
              borderRadius: 20,
              backgroundColor: theme.name === "sky" ? "#ffffff22" : "#ffffff22",
            }}
          >
            <Text style={{ color: theme.text, fontSize: 18 }}>
              {theme.name === "sky" ? "🌙" : "☀️"}
            </Text>
          </TouchableOpacity>
        ),
      })}
    >
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LeagueDetail"
        component={LeagueDetailScreen}
        options={({ route }) => ({ title: route.params.league.name })}
      />
      <Stack.Screen
        name="TeamDetail"
        component={TeamDetailScreen}
        options={({ route }) => ({ title: route.params.team.name })}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{ title: "Match Details" }}
      />
    </Stack.Navigator>
  );
};

// Live Scores Stack
const LiveStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.accent,
          height: 50,
          elevation: 2,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: "600",
          fontSize: 16,
        },
      }}
    >
      <Stack.Screen
        name="LiveScores"
        component={LiveScoresScreen}
        options={{
          headerTitle: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <SportCycleIcon size={18} color={theme.text} />
              <Text
                style={{
                  color: theme.text,
                  fontSize: 16,
                  fontWeight: "600",
                  marginLeft: 8,
                }}
              >
                Live Scores
              </Text>
            </View>
          ),
        }}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{ title: "Match Details" }}
      />
    </Stack.Navigator>
  );
};

// Leagues Stack
const LeaguesStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.accent,
          height: 50,
          elevation: 2,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: "600",
          fontSize: 16,
        },
      }}
    >
      <Stack.Screen
        name="LeaguesList"
        component={LeaguesScreen}
        options={{ title: "🏆 Leagues" }}
      />
      <Stack.Screen
        name="LeagueDetail"
        component={LeagueDetailScreen}
        options={({ route }) => ({ title: route.params.league.name })}
      />
      <Stack.Screen
        name="TeamDetail"
        component={TeamDetailScreen}
        options={({ route }) => ({ title: route.params.team.name })}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{ title: "Match Details" }}
      />
    </Stack.Navigator>
  );
};

const AppNavigator = () => {
  const { theme, toggle } = useTheme();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === "Live") {
              return <SportCycleIcon size={size} color={color} />;
            }

            let emoji = "";
            if (route.name === "Home") emoji = "🏠";
            if (route.name === "Leagues") emoji = "🏆";

            return <Text style={{ fontSize: size, color }}>{emoji}</Text>;
          },
          tabBarActiveTintColor: theme.accent || "#87CEEB",
          tabBarInactiveTintColor: "#999",
          tabBarStyle: {
            backgroundColor: "#fff",
            borderTopWidth: 1,
            borderTopColor: "#e0e0e0",
            height: 90,
            paddingBottom: 30,
            paddingTop: 10,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            headerShown: false,
            tabBarLabel: "Home",
          }}
        />
        <Tab.Screen
          name="Live"
          component={LiveStack}
          options={{
            headerShown: false,
            tabBarLabel: "Live",
          }}
        />
        <Tab.Screen
          name="Leagues"
          component={LeaguesStack}
          options={{
            headerShown: false,
            tabBarLabel: "Leagues",
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
