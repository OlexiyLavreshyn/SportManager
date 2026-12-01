import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import TournamentsScreen from '../screens/tournaments/TournamentsScreen';
import TournamentDetailScreen from '../screens/tournaments/TournamentDetailScreen';
import BracketScreen from '../screens/tournaments/BracketScreen';
import MyTeamsScreen from '../screens/teams/MyTeamsScreen';
import MyMatchesScreen from '../screens/matches/MyMatchesScreen';
import MatchDetailScreen from '../screens/matches/MatchDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ResultsScreen from '../screens/results/ResultsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#161b22', shadowColor: 'transparent', elevation: 0 },
  headerTintColor: '#e6edf3',
  headerTitleStyle: { fontWeight: '700', fontSize: 18 },
  cardStyle: { backgroundColor: '#0d1117' },
};

function TournamentsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="TournamentsList" component={TournamentsScreen} options={{ title: 'Tournaments' }} />
      <Stack.Screen name="TournamentDetail" component={TournamentDetailScreen} options={{ title: 'Tournament Details' }} />
      <Stack.Screen name="Bracket" component={BracketScreen} options={{ title: 'Bracket' }} />
    </Stack.Navigator>
  );
}

function MatchesStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="MyMatchesList" component={MyMatchesScreen} options={{ title: 'My Matches' }} />
      <Stack.Screen name="MatchDetail" component={MatchDetailScreen} options={{ title: 'Match Details' }} />
      <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Results' }} />
    </Stack.Navigator>
  );
}

const tabBarStyle = {
  backgroundColor: '#161b22',
  borderTopColor: '#30363d',
  borderTopWidth: 1,
  height: 60,
  paddingBottom: 8,
  paddingTop: 6,
};

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: '#58a6ff',
        tabBarInactiveTintColor: '#8b949e',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Tournaments') iconName = focused ? 'trophy' : 'trophy-outline';
          else if (route.name === 'My Teams') iconName = focused ? 'people' : 'people-outline';
          else if (route.name === 'Matches') iconName = focused ? 'football' : 'football-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: true, ...screenOptions }} />
      <Tab.Screen name="Tournaments" component={TournamentsStack} />
      <Tab.Screen name="My Teams" component={MyTeamsScreen} options={{ headerShown: true, ...screenOptions }} />
      <Tab.Screen name="Matches" component={MatchesStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, ...screenOptions }} />
    </Tab.Navigator>
  );
}
