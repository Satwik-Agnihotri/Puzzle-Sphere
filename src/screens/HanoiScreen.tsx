import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  LayoutAnimation,
  StatusBar,
  UIManager,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ScreenOrientation from 'expo-screen-orientation';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get('window');

// --- CONSTANTS ---
const MAX_DISKS = 7;
const COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#a855f7', // Purple
];

const TowerOfHanoiScreen = ({ navigation }) => {
  // --- STATE ---
  const [numDisks, setNumDisks] = useState(3);
  const [rods, setRods] = useState([[], [], []]);
  const [selectedRod, setSelectedRod] = useState(null); // Index of rod with lifted disk
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // --- SETUP ---
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    resetGame(numDisks); // Init game
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);

  // --- GAME LOGIC ---

  const resetGame = (n) => {
    // Create disks [1, 2, 3...] where 1 is smallest
    const newDisks = Array.from({ length: n }, (_, i) => i + 1); 
    
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setRods([newDisks, [], []]); // All disks on Rod 0
    setMoves(0);
    setSelectedRod(null);
    setGameOver(false);
  };

  const changeDifficulty = (delta) => {
    const newCount = numDisks + delta;
    if (newCount >= 3 && newCount <= MAX_DISKS) {
      setNumDisks(newCount);
      resetGame(newCount);
    }
  };

  const handleRodPress = (rodIndex) => {
    if (gameOver) return;

    // CASE 1: Selecting a rod to pick up from
    if (selectedRod === null) {
      if (rods[rodIndex].length === 0) return; // Empty rod
      
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      setSelectedRod(rodIndex);
      return;
    }

    // CASE 2: Deselecting the same rod (putting it back down)
    if (selectedRod === rodIndex) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      setSelectedRod(null);
      return;
    }

    // CASE 3: Trying to move to a different rod
    const sourceRod = rods[selectedRod];
    const targetRod = rods[rodIndex];
    
    const diskToMove = sourceRod[0]; // Top disk (smallest index is top)
    const topTargetDisk = targetRod.length > 0 ? targetRod[0] : 999;

    // VALID MOVE
    if (diskToMove < topTargetDisk) {
      // Trigger Animation
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);

      // Perform Move
      const newRods = [...rods];
      newRods[selectedRod] = sourceRod.slice(1); // Remove from source
      newRods[rodIndex] = [diskToMove, ...targetRod]; // Add to target top
      
      setRods(newRods);
      setMoves(m => m + 1);
      setSelectedRod(null);

      // Check Win (All disks on Rod 2)
      if (newRods[2].length === numDisks) {
        setGameOver(true);
        setTimeout(() => {
          Alert.alert("PUZZLE SOLVED! 🏯", `Perfect! You solved it in ${moves + 1} moves.`, [
            { text: "Play Again", onPress: () => resetGame(numDisks) }
          ]);
        }, 500);
      }
    } else {
      // INVALID MOVE
      Alert.alert("Invalid Move", "You cannot place a larger disk on a smaller one!");
    }
  };

  // --- RENDER HELPERS ---
  
  // Calculate width based on disk size (1 is small, 7 is big)
  const getDiskWidth = (size) => {
    const minWidth = 60;
    const maxWidth = 160;
    const step = (maxWidth - minWidth) / MAX_DISKS;
    return minWidth + (size * step);
  };

  const minMoves = Math.pow(2, numDisks) - 1;

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.circleBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Text style={styles.title}>Tower of Hanoi</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statText}>Moves: <Text style={{color:'#fbbf24'}}>{moves}</Text></Text>
            <Text style={styles.statText}> | </Text>
            <Text style={styles.statText}>Min: <Text style={{color:'#38bdf8'}}>{minMoves}</Text></Text>
          </View>
        </View>

        <View style={styles.controls}>
          {/* Difficulty Control */}
          <View style={styles.diffControl}>
            <TouchableOpacity onPress={() => changeDifficulty(-1)} style={styles.smallBtn}>
              <Text style={styles.btnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.diffText}>{numDisks} Disks</Text>
            <TouchableOpacity onPress={() => changeDifficulty(1)} style={styles.smallBtn}>
              <Text style={styles.btnText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => resetGame(numDisks)} style={styles.resetBtn}>
            <Ionicons name="refresh" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* GAME AREA */}
      <View style={styles.gameArea}>
        {/* RODS */}
        {rods.map((rodStack, rodIndex) => {
          const isSelected = selectedRod === rodIndex;
          
          return (
            <TouchableOpacity 
              key={rodIndex} 
              style={styles.rodContainer} 
              activeOpacity={1}
              onPress={() => handleRodPress(rodIndex)}
            >
              {/* The Vertical Peg */}
              <View style={[styles.peg, isSelected && styles.pegActive]} />
              
              {/* The Disks Stack */}
              <View style={styles.diskStack}>
                {/* We map in reverse so the base is at the bottom visually if using column-reverse, 
                    but here we use justifyContent: 'flex-end' so first item is top. 
                    Actually, standard flex col: item 0 is top. 
                    We want item 0 (smallest) to be at the TOP of the visual stack.
                */}
                {rodStack.map((diskSize, index) => {
                   // Is this the top disk of the selected rod?
                   const isTopDisk = index === 0;
                   const isLifted = isSelected && isTopDisk;

                   return (
                     <View 
                        key={diskSize}
                        style={[
                          styles.disk,
                          { 
                            width: getDiskWidth(diskSize),
                            backgroundColor: COLORS[diskSize - 1],
                            marginBottom: isLifted ? 40 : 2, // THE LIFT ANIMATION
                          }
                        ]}
                     >
                       {/* Optional: Number on disk */}
                       {/* <Text style={styles.diskText}>{diskSize}</Text> */} 
                     </View>
                   );
                })}
              </View>

              {/* The Base of the Rod */}
              <View style={styles.rodBase} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* FLOOR */}
      <View style={styles.floor} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e2e', // Dark slate background
  },
  // HEADER
  header: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    zIndex: 10,
  },
  circleBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  infoBox: { alignItems: 'center' },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: 'monospace' },
  statsRow: { flexDirection: 'row', marginTop: 4 },
  statText: { color: '#94a3b8', fontSize: 14, fontWeight: 'bold' },
  
  controls: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  diffControl: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, padding: 4 
  },
  smallBtn: { 
    width: 32, height: 32, backgroundColor: '#475569', borderRadius: 16, 
    justifyContent: 'center', alignItems: 'center' 
  },
  diffText: { color: '#fff', marginHorizontal: 10, fontWeight: 'bold', minWidth: 60, textAlign: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  resetBtn: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: '#ef4444',
    justifyContent: 'center', alignItems: 'center'
  },

  // GAME AREA
  gameArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingBottom: 20, // Sit on floor
    paddingHorizontal: 40,
  },
  rodContainer: {
    flex: 1,
    height: 250, // Height of the play area for each rod
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    // backgroundColor: 'rgba(255,0,0,0.1)', // Debug bounds
  },
  peg: {
    position: 'absolute',
    bottom: 0,
    width: 12,
    height: '100%',
    backgroundColor: '#475569',
    borderRadius: 6,
    zIndex: 0,
  },
  pegActive: {
    backgroundColor: '#94a3b8', // Light up peg when selected
    shadowColor: '#fff', shadowOpacity: 0.5, shadowRadius: 10,
  },
  rodBase: {
    position: 'absolute',
    bottom: -10,
    width: 140,
    height: 10,
    backgroundColor: '#334155',
    borderRadius: 5,
  },
  
  // DISKS
  diskStack: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end', // Stack from bottom
    alignItems: 'center',
    paddingBottom: 5, // Gap from base
    zIndex: 10,
  },
  disk: {
    height: 24, // Thickness of disk
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  
  // FLOOR
  floor: {
    height: 20,
    width: '100%',
    backgroundColor: '#0f172a',
    borderTopWidth: 2,
    borderColor: '#334155',
  },
});

export default TowerOfHanoiScreen;