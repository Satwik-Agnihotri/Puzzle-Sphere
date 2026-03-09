import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, Animated } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const PASTEL: Record<number, string> = {
  1: "#FDE68A",
  2: "#FBCFE8",
  3: "#C7F9CC",
  4: "#CFE8FF",
  5: "#FAD9C1",
  6: "#E6E6FA",
  7: "#FFE4E6",
  8: "#D9F7FF",
};

const NAV_BG = "#111827"; // match navbar/bg color

function clone(arr: number[]) {
  return arr.slice();
}

export default function EightPuzzleScreen() {
  const navigation = useNavigation();
  const solved = [1, 2, 3, 4, 5, 6, 7, 8, 0];

  const [tiles, setTiles] = useState<number[]>(solved);
  const [moves, setMoves] = useState(0);

  // animation refs for each tile number -> Animated.ValueXY
  const positionsRef = useRef<Record<number, Animated.ValueXY>>({});

  const BOARD_SIZE = 300;
  const BOARD_PADDING = 12;
  const GAP = 6;
  const TILE_SIZE = (BOARD_SIZE - BOARD_PADDING * 2 - GAP * 2) / 3;

  const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

  useEffect(() => {
    // initialize animated positions
    for (let n = 1; n <= 8; n++) {
      if (!positionsRef.current[n]) positionsRef.current[n] = new Animated.ValueXY({ x: 0, y: 0 });
    }
    // initial shuffle
    const arr = shuffleArray(120);
    setTiles(arr);
    // set initial positions without animation
    updatePositions(arr, false);
  }, []);

  const indexOfBlank = (arr: number[]) => arr.indexOf(0);

  const getAdjacent = (idx: number) => {
    const adj: number[] = [];
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    if (row > 0) adj.push(idx - 3);
    if (row < 2) adj.push(idx + 3);
    if (col > 0) adj.push(idx - 1);
    if (col < 2) adj.push(idx + 1);
    return adj;
  };

  const canMove = (idx: number, arr: number[]) => {
    const b = indexOfBlank(arr);
    const rowB = Math.floor(b / 3);
    const rowIdx = Math.floor(idx / 3);
    const colB = b % 3;
    const colIdx = idx % 3;
    return rowB === rowIdx || colB === colIdx;
  };

  // update Animated positions for tiles according to a tiles array
  const updatePositions = (arr: number[], animate = true) => {
    for (let n = 1; n <= 8; n++) {
      const idx = arr.indexOf(n);
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = BOARD_PADDING + col * (TILE_SIZE + GAP);
      const y = BOARD_PADDING + row * (TILE_SIZE + GAP);
      const pos = positionsRef.current[n];
      if (!pos) continue;
      if (animate) {
        Animated.timing(pos, { toValue: { x, y }, duration: 200, useNativeDriver: false }).start();
      } else {
        pos.setValue({ x, y });
      }
    }
  };

  const moveTile = (idx: number) => {
    const prev = tiles;
    const b = indexOfBlank(prev);
    if (b === idx) return;
    const rowB = Math.floor(b / 3);
    const rowIdx = Math.floor(idx / 3);
    const colB = b % 3;
    const colIdx = idx % 3;

    // must be in same row or column to slide
    if (rowB !== rowIdx && colB !== colIdx) return;

    const next = clone(prev);
    let stepsMoved = 0;

    if (rowB === rowIdx) {
      const start = Math.min(b, idx);
      const end = Math.max(b, idx);
      stepsMoved = end - start;
      if (idx > b) {
        // shift left
        for (let pos = start; pos < end; pos++) next[pos] = prev[pos + 1];
        next[end] = 0;
      } else {
        // shift right
        for (let pos = end; pos > start; pos--) next[pos] = prev[pos - 1];
        next[start] = 0;
      }
    } else if (colB === colIdx) {
      const start = Math.min(b, idx);
      const end = Math.max(b, idx);
      const step = 3;
      stepsMoved = (end - start) / 3;
      if ((end - start) % 3 !== 0) return; // not aligned properly
      if (idx > b) {
        // shift up
        for (let pos = start; pos < end; pos += step) next[pos] = prev[pos + step];
        next[end] = 0;
      } else {
        // shift down
        for (let pos = end; pos > start; pos -= step) next[pos] = prev[pos - step];
        next[start] = 0;
      }
    }

    setTiles(next);
    updatePositions(next, true);
    // update moves and alert using updater to avoid stale state
    const solvedNow = isSolved(next);
    setMoves((m) => {
      const nm = m + stepsMoved;
      if (solvedNow) setTimeout(() => Alert.alert("You solved it!", `Moves: ${nm}`), 120);
      return nm;
    });
  };

  const isSolved = (arr: number[]) => arr.every((v, i) => v === solved[i]);

  const shuffleArray = (steps = 100) => {
    let arr = clone(solved);
    let blank = indexOfBlank(arr);
    for (let i = 0; i < steps; i++) {
      const adj = getAdjacent(blank);
      const pick = adj[Math.floor(Math.random() * adj.length)];
      // swap
      const tmp = arr[blank];
      arr[blank] = arr[pick];
      arr[pick] = tmp;
      blank = pick;
    }
    return arr;
  };

  const shuffle = (steps = 100) => {
    const arr = shuffleArray(steps);
    setTiles(arr);
    updatePositions(arr, true);
    setMoves(0);
  };

  const reset = () => {
    setTiles(clone(solved));
    updatePositions(clone(solved), true);
    setMoves(0);
  };

  const textColorForBg = (hex: string) => {
    // compute luminance, return dark or white for contrast
    const c = hex.replace('#', '');
    const r = parseInt(c.substring(0,2),16)/255;
    const g = parseInt(c.substring(2,4),16)/255;
    const b = parseInt(c.substring(4,6),16)/255;
    const lum = 0.2126*r + 0.7152*g + 0.0722*b;
    return lum > 0.6 ? '#0F172A' : '#FFFFFF';
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={20} color="#FFF" />
        </Pressable>
        <Text style={styles.title}>8 Puzzle</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.boardWrap}>
        <View style={[styles.board, { width: BOARD_SIZE, height: BOARD_SIZE, padding: BOARD_PADDING }] }>
          {tiles.map((val, i) => {
            if (val === 0) return null;
            const pos = positionsRef.current[val];
            const textColor = textColorForBg(PASTEL[val]);
            return (
              <AnimatedPressable
                key={val}
                onPress={() => moveTile(tiles.indexOf(val))}
                style={[
                  styles.tile,
                  {
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    transform: pos ? [{ translateX: pos.x }, { translateY: pos.y }] : [],
                    backgroundColor: PASTEL[val],
                  },
                ]}
              >
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={[styles.tileText, { color: textColor }]}>{val}</Text>
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>

      <View style={styles.controls}>
        <Text style={styles.moves}>Moves: {moves}</Text>
        <View style={styles.buttonsRow}>
          <Pressable style={styles.controlButton} onPress={() => shuffle(120)}>
            <Text style={styles.controlText}>Shuffle</Text>
          </Pressable>
          <Pressable style={styles.controlButton} onPress={reset}>
            <Text style={styles.controlText}>Reset</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  header: {
    height: 72,
    backgroundColor: NAV_BG,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  boardWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  board: {
    width: 300,
    height: 300,
    backgroundColor: NAV_BG,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignContent: "space-between",
  },
  tile: {
    width: (300 - 12 * 2 - 12) / 3,
    height: (300 - 12 * 2 - 12) / 3,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  tileText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  controls: {
    padding: 20,
    alignItems: "center",
  },
  moves: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 12,
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  controlButton: {
    backgroundColor: "#111827",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 6,
  },
  controlText: {
    color: "#FFF",
    fontWeight: "700",
  },
});
