import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Animated,
  StatusBar,
  LayoutAnimation,
  UIManager,
  Platform,
} from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Ionicons } from '@expo/vector-icons'; // <--- IMPORT ICONS

// Enable LayoutAnimation for Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ASSETS
import cannibalImage from '../../assets/puzzles/cannibal.png';
import missionImage from '../../assets/puzzles/missionary.png';
import boatImage from '../../assets/puzzles/boat.png';

const { width } = Dimensions.get('window');

const MissionCannibalScreen = ({ navigation }) => {
  // --- STATE ---
  const [leftBank, setLeftBank] = useState({ m: 3, c: 3 });
  const [rightBank, setRightBank] = useState({ m: 0, c: 0 });
  const [boat, setBoat] = useState({ m: 0, c: 0 });
  const [boatSide, setBoatSide] = useState('left');
  const [gameOver, setGameOver] = useState(false);
  const [eatingScene, setEatingScene] = useState({ active: false, side: null });
  const [moves, setMoves] = useState(0);

  // --- ANIMATION REFS ---
  const boatAnim = useRef(new Animated.Value(0)).current; 
  const eatAnim = useRef(new Animated.Value(0)).current;

  // --- SETUP ---
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);

  // --- GAME LOGIC ---
  useEffect(() => {
    if (gameOver || eatingScene.active) return;

    const leftTotalM = leftBank.m + (boatSide === 'left' ? boat.m : 0);
    const leftTotalC = leftBank.c + (boatSide === 'left' ? boat.c : 0);
    const rightTotalM = rightBank.m + (boatSide === 'right' ? boat.m : 0);
    const rightTotalC = rightBank.c + (boatSide === 'right' ? boat.c : 0);

    // LOSS CONDITION
    if (leftTotalM > 0 && leftTotalC > leftTotalM) {
      triggerEating('left');
    } else if (rightTotalM > 0 && rightTotalC > rightTotalM) {
      triggerEating('right');
    }

    // WIN CONDITION
    if (rightBank.m === 3 && rightBank.c === 3 && boat.m === 0 && boat.c === 0) {
      Alert.alert('VICTORY! 🎉', `You crossed safely in ${moves} moves!`, [
        { text: 'Replay', onPress: resetGame },
      ]);
      setGameOver(true);
    }
  }, [leftBank, rightBank, boat, boatSide]);

  const triggerEating = (side) => {
    setGameOver(true);
    setEatingScene({ active: true, side });
    Animated.timing(eatAnim, {
      toValue: 1,
      duration: 3000, 
      useNativeDriver: true,
    }).start(() => {
      Alert.alert('GAME OVER 💀', 'The missionaries were eaten!', [
        { text: 'Retry', onPress: resetGame },
      ]);
    });
  };

  const resetGame = () => {
    setLeftBank({ m: 3, c: 3 });
    setRightBank({ m: 0, c: 0 });
    setBoat({ m: 0, c: 0 });
    setBoatSide('left');
    setGameOver(false);
    setEatingScene({ active: false, side: null });
    setMoves(0);
    eatAnim.setValue(0);
    Animated.timing(boatAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  const handleBoard = (type) => {
    if (gameOver) return;
    const currentBank = boatSide === 'left' ? leftBank : rightBank;
    const setBank = boatSide === 'left' ? setLeftBank : setRightBank;

    if (boat.m + boat.c >= 2) return;

    if (currentBank[type] > 0) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      setBank((prev) => ({ ...prev, [type]: prev[type] - 1 }));
      setBoat((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    }
  };

  const handleUnboard = (type) => {
    if (gameOver) return;
    const setBank = boatSide === 'left' ? setLeftBank : setRightBank;

    if (boat[type] > 0) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      setBoat((prev) => ({ ...prev, [type]: prev[type] - 1 }));
      setBank((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    }
  };

  const toggleBoat = () => {
    if (gameOver) return;
    if (boat.m === 0 && boat.c === 0) {
      Alert.alert('Wait!', 'The boat needs a driver!');
      return;
    }

    setMoves((prev) => prev + 1);

    const newSide = boatSide === 'left' ? 'right' : 'left';
    setBoatSide(newSide);

    Animated.timing(boatAnim, {
      toValue: newSide === 'right' ? 1 : 0,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  // --- RENDER HELPERS ---
  const renderGroup = (count, image, onPress) =>
    Array.from({ length: count }).map((_, i) => (
      <TouchableOpacity key={i} onPress={onPress} activeOpacity={0.7}>
        <Image source={image} style={styles.charImage} />
      </TouchableOpacity>
    ));

  const renderEatingScene = () => {
    const missionaryMoveX = eatAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 40],
    });
     const missionaryMoveY = eatAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, -10, 10],
    });
    const missionaryScale = eatAnim.interpolate({
      inputRange: [0, 0.7, 1],
      outputRange: [1, 0.6, 0],
    });
    const missionaryOpacity = eatAnim.interpolate({
      inputRange: [0.8, 1],
      outputRange: [1, 0],
    });

    const cannibalScale = eatAnim.interpolate({
      inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
      outputRange: [1, 1.1, 1, 1.1, 1, 1.05],
    });

    return (
      <View style={styles.eatingContainer}>
        <Animated.Image
          source={cannibalImage}
          style={[
            styles.charImageEating,
            { transform: [{ scale: cannibalScale }], zIndex: 2 },
          ]}
        />
        <Animated.Image
          source={missionImage}
          style={[
            styles.charImageEating,
            {
              transform: [
                { translateX: missionaryMoveX },
                { translateY: missionaryMoveY },
                { scale: missionaryScale },
              ],
              opacity: missionaryOpacity,
              zIndex: 1,
              marginLeft: -20
            },
          ]}
        />
      </View>
    );
  };

  const boatTranslateX = boatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.39], 
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* --- HEADER --- */}
      <View style={styles.sky}>
        
        {/* BACK BUTTON (CIRCLE ICON) */}
        <TouchableOpacity 
          onPress={() => navigation?.goBack()} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        {/* CENTER TITLE & MOVES */}
        <View style={styles.centerContent}>
          <Text style={styles.title}>Missionaries & Cannibals</Text>
          <Text style={styles.movesText}>Moves: {moves}</Text>
        </View>
        
        {/* RESET BUTTON */}
        <TouchableOpacity onPress={resetGame} style={styles.resetBtn}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.gameStage}>
        {/* LEFT BANK */}
        <View style={styles.bankLeft}>
          {eatingScene.active && eatingScene.side === 'left' ? (
            renderEatingScene()
          ) : (
            <View style={styles.crowdArea}>
              {renderGroup(leftBank.m, missionImage, () =>
                boatSide === 'left' && handleBoard('m')
              )}
              {renderGroup(leftBank.c, cannibalImage, () =>
                boatSide === 'left' && handleBoard('c')
              )}
            </View>
          )}
        </View>

        {/* RIVER */}
        <View style={styles.riverArea}>
          <Animated.View
            style={[
              styles.boatContainer,
              { transform: [{ translateX: boatTranslateX }] },
            ]}
          >
            <View style={styles.passengerSeat}>
              {renderGroup(boat.m, missionImage, () => handleUnboard('m'))}
              {renderGroup(boat.c, cannibalImage, () => handleUnboard('c'))}
            </View>
            <TouchableOpacity onPress={toggleBoat} activeOpacity={0.9}>
              <Image
                source={boatImage}
                style={styles.boatImg}
                resizeMode="contain"
              />
              <Text style={styles.rowText}>ROW</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* RIGHT BANK */}
        <View style={styles.bankRight}>
          {eatingScene.active && eatingScene.side === 'right' ? (
            renderEatingScene()
          ) : (
            <View style={styles.crowdArea}>
              {renderGroup(rightBank.m, missionImage, () =>
                boatSide === 'right' && handleBoard('m')
              )}
              {renderGroup(rightBank.c, cannibalImage, () =>
                boatSide === 'right' && handleBoard('c')
              )}
            </View>
          )}
        </View>
      </View>

      <View style={styles.water} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2e1a47',
  },
  sky: {
    height: '20%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    position: 'relative', 
    paddingHorizontal: 20,
    marginTop: 10,
  },
  // --- NEW BACK BUTTON STYLE ---
  backBtn: {
    position: 'absolute',
    left: 20,
    width: 44, // Circle Size
    height: 44,
    borderRadius: 22, // Half of size to make it round
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // Glass effect
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  resetBtn: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#ef4444',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20, // Rounded pill shape
    zIndex: 10,
  },
  resetText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  centerContent: {
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  movesText: {
    color: '#fbbf24', 
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginTop: 4,
    textAlign: 'center',
  },
  gameStage: {
    flex: 1,
    flexDirection: 'row',
    zIndex: 10,
  },
  bankLeft: {
    flex: 1.2,
    backgroundColor: '#5c4033',
    borderTopRightRadius: 40,
    justifyContent: 'flex-end',
    paddingBottom: 40,
    alignItems: 'center',
    marginRight: -20,
    zIndex: 2,
  },
  bankRight: {
    flex: 1.2,
    backgroundColor: '#5c4033',
    borderTopLeftRadius: 40,
    justifyContent: 'flex-end',
    paddingBottom: 40,
    alignItems: 'center',
    marginLeft: -20,
    zIndex: 2,
  },
  riverArea: {
    flex: 3,
    justifyContent: 'flex-end',
    paddingBottom: 30,
    zIndex: 1,
  },
  crowdArea: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: 120,
  },
  eatingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 10
  },
  charImage: {
    width: 35,
    height: 60,
    margin: 2,
  },
  charImageEating: {
    width: 50,
    height: 85,
  },
  boatContainer: {
    width: 160, 
    height: 110, 
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginLeft: 10,
  },
  passengerSeat: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 40,
    zIndex: 20,
  },
  boatImg: {
    width: 300, 
    height: 150, 
  },
  rowText: {
    position: 'absolute',
    bottom: 15,
    alignSelf: 'center',
    color: 'rgba(255,255,255,0.5)',
    fontWeight: 'bold',
    fontSize: 14,
  },
  water: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 60,
    backgroundColor: '#38bdf8',
    opacity: 0.8,
  },
});

export default MissionCannibalScreen;