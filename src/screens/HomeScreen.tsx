import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  Animated,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

const CARD_WIDTH = (width - 60) / 2;
const CARD_HEIGHT = height * 0.28;

const puzzles = [
  { id: "1", title: "8 Puzzle", image: require("../../assets/puzzles/8puzzle.png") },
  { id: "2", title: "Missionaries", image: require("../../assets/puzzles/missionaries.png") },
  { id: "3", title: "Water Jug", image: require("../../assets/puzzles/waterjug.png") },
  { id: "4", title: "Tic Tac Toe", image: require("../../assets/puzzles/tictactoe.png") },
  { id: "5", title: "N-Queens", image: require("../../assets/puzzles/nqueens.png") },
  { id: "6", title: "Tower of Hanoi", image: require("../../assets/puzzles/hanoi.png") },
];

export default function HomeScreen() {
  const [isMuted, setIsMuted] = useState(false);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.darkHeader}>
        <Image source={require("../../assets/icon.png")} style={styles.logo} />
        <View style={styles.titleWrap}>
          <Text style={styles.header}>PuzzleSphere</Text>
          <Text style={styles.subHeader}>Curated AI puzzles</Text>
        </View>

        <Pressable
          style={styles.soundButton}
          onPress={() => setIsMuted(!isMuted)}
          hitSlop={8}
        >
          <MaterialCommunityIcons
            name={isMuted ? "volume-mute" : "volume-high"}
            size={20}
            color="white"
          />
        </Pressable>
      </View>

      {/* SECTION HEADER */}
      <View style={styles.contentHeader}>
        <Text style={styles.sectionTitle}>Popular Puzzles</Text>
        <Text style={styles.sectionSub}>Hand-picked puzzles to try</Text>
      </View>

      {/* GRID */}
      <FlatList
        data={puzzles}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <PuzzleCard item={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function PuzzleCard({ item }: { item: any }) {
  const navigation = useNavigation();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const lbAnim = useRef(new Animated.Value(0)).current;

  const startHover = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 0.985, duration: 120, useNativeDriver: false }),
      Animated.timing(glowAnim, { toValue: 1, duration: 220, useNativeDriver: false }),
    ]).start();

    shineAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shineAnim, { toValue: 1, duration: 520, useNativeDriver: false }),
      Animated.timing(shineAnim, { toValue: 0, duration: 120, useNativeDriver: false }),
    ]).start();
  };

  const endHover = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 1, duration: 160, useNativeDriver: false }),
      Animated.timing(glowAnim, { toValue: 0, duration: 220, useNativeDriver: false }),
    ]).start();
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const shineTranslate = shineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-CARD_WIDTH, CARD_WIDTH],
  });

  const lbScale = lbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });

  return (
    <Pressable
      onPress={() => {
        if (item.id === "1") (navigation as any).navigate("EightPuzzle");
        else if (item.id === "2") (navigation as any).navigate("MissionCannibal");
        else if (item.id === "3") (navigation as any).navigate("WaterJug"); 
        else if (item.id === "4") (navigation as any).navigate("TicTacToe");
        else if (item.id === "5") (navigation as any).navigate("NQueens");
        else if (item.id === "6") (navigation as any).navigate("Hanoi"); 
        else console.log(`Open puzzle ${item.id}`);
      }}
      onPressIn={startHover}
      onPressOut={endHover}
      onHoverIn={startHover}
      onHoverOut={endHover}
      style={{ marginBottom: 6 }}
    >
      <Animated.View
        style={[
          styles.card,
          {
            width: CARD_WIDTH,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Glow */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 12,
            backgroundColor: "rgba(99,102,241,0.12)",
            opacity: glowOpacity,
          }}
        />

        <View style={styles.imageWrap}>
          <Image source={item.image} style={styles.image} />
        </View>

        <Text style={styles.cardText} numberOfLines={2}>
          {item.title}
        </Text>

        {/* Shine */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: CARD_WIDTH,
            height: "100%",
            transform: [{ translateX: shineTranslate }, { rotate: "12deg" }],
            opacity: shineAnim.interpolate({
              inputRange: [0, 0.12, 1],
              outputRange: [0, 0.9, 0],
            }),
          }}
        >
          <View style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.14)" }} />
        </Animated.View>

        {/* Leaderboard */}
        <Pressable
          onPress={() => console.log(`Open leaderboard for ${item.title}`)}
          onPressIn={() => Animated.timing(lbAnim, { toValue: 1, duration: 160, useNativeDriver: false }).start()}
          onPressOut={() => Animated.timing(lbAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start()}
          style={{ marginTop: 10 }}
        >
          <Animated.View
            style={[
              styles.leaderboardButton,
              { transform: [{ scale: lbScale }] },
            ]}
          >
            <MaterialCommunityIcons name="trophy" size={14} color="#92400E" />
            <Text style={styles.leaderboardText}>Leaderboard</Text>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  darkHeader: {
    backgroundColor: "#111827",
    paddingTop: 48,
    paddingBottom: 22,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 14,
    marginRight: 14,
  },
  titleWrap: { flex: 1 },
  header: {
    color: "#FFFFFF",
    fontSize: 30,
    marginBottom: 2,
  },
  subHeader: {
    color: "#D1D5DB",
    fontSize: 14,
  },
  soundButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    elevation: 6,
  },
  imageWrap: {
    width: "100%",
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  image: {
    width: 120,
    height: 120,
    resizeMode: "contain",
  },
  cardText: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  leaderboardButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#FFFBEB",
  },
  leaderboardText: {
    color: "#92400E",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 8,
  },
});
