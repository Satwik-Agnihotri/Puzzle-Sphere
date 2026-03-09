import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import EightPuzzleScreen from "../screens/EightPuzzleScreen";
import WaterJugScreen from "../screens/WaterJugScreen"; // ✅ ADDED import for Water Jug screen
import TicTacToeScreen from "../screens/TicTacToeScreen";
import NQueensScreen from "../screens/NQueensScreen";
import MissionCannibalScreen from "../screens/MissionCannibalScreen";
import HanoiScreen from "../screens/HanoiScreen"; 

export type RootStackParamList = {
  Home: undefined;
  EightPuzzle: undefined;
  TicTacToe: undefined;
  WaterJug: undefined; 
  NQueens: undefined;
  Hanoi: undefined;
  MissionCannibal: undefined; // ✅ FIXED name
  
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="EightPuzzle" component={EightPuzzleScreen} />
        <Stack.Screen name="WaterJug" component={WaterJugScreen} />
        <Stack.Screen name="TicTacToe" component={TicTacToeScreen} />
        <Stack.Screen name="NQueens" component={NQueensScreen} />
        <Stack.Screen name="Hanoi" component={HanoiScreen} />
        <Stack.Screen
          name="MissionCannibal"
          component={MissionCannibalScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
