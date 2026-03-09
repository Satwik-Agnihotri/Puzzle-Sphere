import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Animated,
  StatusBar,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ScreenOrientation from 'expo-screen-orientation';

const { width } = Dimensions.get('window');

// --- MATH HELPERS ---
const gcd = (a, b) => (!b ? a : gcd(b, a % b));
const findArrayGCD = (arr) => {
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = gcd(arr[i], result);
    if (result === 1) return 1;
  }
  return result;
};

// --- COMPONENT: DYNAMIC JUG ---
const Jug = ({ 
  id,
  capacity, 
  amount, 
  maxCapacityInSet, 
  onFill, 
  onEmpty, 
  onPourStart, 
  onPourReceive,
  isPourSource,
  isPourTargetMode
}) => {
  const waterHeight = useRef(new Animated.Value(amount)).current;

  useEffect(() => {
    Animated.spring(waterHeight, {
      toValue: amount,
      useNativeDriver: false, 
      friction: 6,
      tension: 40,
    }).start();
  }, [amount]);

  // Visual scaling
  const scaleRatio = capacity / maxCapacityInSet;
  const visualHeight = Math.max(120, 180 * scaleRatio);
  
  const waterPercent = waterHeight.interpolate({
    inputRange: [0, capacity],
    outputRange: ['0%', '100%'],
  });

  return (
    <TouchableOpacity 
      activeOpacity={1} 
      style={[styles.jugWrapper, isPourTargetMode && styles.jugTargetZone]}
      onPress={() => isPourTargetMode && onPourReceive(id)}
    >
      {/* HEADER */}
      <View style={styles.jugHeader}>
        <Text style={styles.jugLabel}>{capacity}L Jug</Text>
        <Text style={styles.jugAmount}>{amount} / {capacity}L</Text>
      </View>

      {/* GLASS CONTAINER */}
      <View style={[styles.glassContainer, { height: visualHeight + 20 }]}>
        <View style={[styles.handle, { height: visualHeight * 0.6, top: visualHeight * 0.2 }]} />
        
        <View style={[
          styles.glassBody, 
          { height: visualHeight },
          isPourSource && styles.glassGlow 
        ]}>
          {/* Marks */}
          <View style={styles.marksContainer}>
            {Array.from({ length: capacity }).map((_, i) => (
               <View key={i} style={[styles.mark, { bottom: `${((i + 1) / capacity) * 100}%` }]} />
            ))}
          </View>

          {/* Water */}
          <Animated.View style={[styles.water, { height: waterPercent }]} />
        </View>
      </View>

      {/* CONTROLS */}
      <View style={styles.actionsRow}>
        {!isPourTargetMode && (
          <>
            <TouchableOpacity style={[styles.actionBtn, styles.fillBtn]} onPress={() => onFill(id)}>
              <Ionicons name="water" size={16} color="#fff" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionBtn, isPourSource ? styles.pourBtnActive : styles.pourBtn]} 
              onPress={() => onPourStart(id)}
            >
              <Text style={styles.btnText}>{isPourSource ? "Target?" : "Pour"}</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" style={{marginLeft:4}} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionBtn, styles.emptyBtn]} onPress={() => onEmpty(id)}>
              <Ionicons name="trash" size={16} color="#fff" />
            </TouchableOpacity>
          </>
        )}
        {isPourTargetMode && (
          <Text style={styles.tapToPourText}>TAP TO POUR HERE</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

// --- MAIN SCREEN ---
const WaterJugScreen = ({ navigation }) => {
  // GAME STATE
  const [jugs, setJugs] = useState([
    { id: 1, capacity: 5, amount: 0 },
    { id: 2, capacity: 3, amount: 0 }
  ]);
  const [target, setTarget] = useState(4);
  const [moves, setMoves] = useState(0);
  const [pourSourceId, setPourSourceId] = useState(null);
  
  // UI STATE
  const [showSettings, setShowSettings] = useState(false);
  const [customJugs, setCustomJugs] = useState([{ id: 1, cap: '5' }, { id: 2, cap: '3' }]);
  const [customTarget, setCustomTarget] = useState('4');

  // --- LIFECYCLE ---
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);

  // Check Win Condition
  useEffect(() => {
    const isWin = jugs.some(j => j.amount === target);
    if (isWin) {
      setTimeout(() => {
        Alert.alert("PUZZLE SOLVED! 🏆", `You found ${target}L in ${moves} moves!`, [
          { text: "Awesome", onPress: () => {} }
        ]);
      }, 500);
    }
  }, [jugs]);

  // --- GAME LOGIC ---

  const fillJug = (id) => {
    setMoves(m => m + 1);
    setJugs(prev => prev.map(j => j.id === id ? { ...j, amount: j.capacity } : j));
  };

  const emptyJug = (id) => {
    setMoves(m => m + 1);
    setJugs(prev => prev.map(j => j.id === id ? { ...j, amount: 0 } : j));
  };

  const startPour = (id) => {
    if (pourSourceId === id) {
      setPourSourceId(null);
    } else {
      setPourSourceId(id);
    }
  };

  const completePour = (targetId) => {
    if (!pourSourceId || pourSourceId === targetId) return;

    setMoves(m => m + 1);
    
    setJugs(currentJugs => {
      const sourceJug = currentJugs.find(j => j.id === pourSourceId);
      const targetJug = currentJugs.find(j => j.id === targetId);

      const spaceInTarget = targetJug.capacity - targetJug.amount;
      const amountToPour = Math.min(sourceJug.amount, spaceInTarget);

      return currentJugs.map(j => {
        if (j.id === pourSourceId) return { ...j, amount: j.amount - amountToPour };
        if (j.id === targetId) return { ...j, amount: j.amount + amountToPour };
        return j;
      });
    });

    setPourSourceId(null);
  };

  // --- ADVANCED RANDOMIZATION LOGIC ---
  const randomizeGame = () => {
    let newJugsConfig = [];
    let isValidPuzzle = false;
    let attempts = 0;

    while (!isValidPuzzle && attempts < 100) {
      attempts++;
      
      // 1. Randomize Number of Jugs (2 to 4)
      const numJugs = Math.floor(Math.random() * 3) + 2; 
      
      // 2. Generate Random Capacities (3L to 13L)
      let capacities = [];
      for(let i=0; i<numJugs; i++) {
         let cap = Math.floor(Math.random() * 11) + 3;
         // Avoid duplicates for better puzzles, unless we only have 2 jugs
         while(capacities.includes(cap) && attempts < 50) {
            cap = Math.floor(Math.random() * 11) + 3;
         }
         capacities.push(cap);
      }

      // 3. Solvability Math: Calculate GCD
      const puzzleGCD = findArrayGCD(capacities);
      const maxCap = Math.max(...capacities);

      // 4. Find Valid Targets
      // A target is valid if it is a multiple of GCD and <= Max Capacity
      // And strictly NOT equal to any existing jug (to make it a puzzle)
      let possibleTargets = [];
      for (let t = puzzleGCD; t < maxCap; t += puzzleGCD) {
        if (!capacities.includes(t)) {
          possibleTargets.push(t);
        }
      }

      // If we found valid targets, pick one and finalize
      if (possibleTargets.length > 0) {
        const selectedTarget = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
        
        newJugsConfig = capacities.map((cap, index) => ({
          id: index + 1,
          capacity: cap,
          amount: 0
        }));

        setJugs(newJugsConfig);
        setTarget(selectedTarget);
        
        // Sync Settings UI
        setCustomJugs(newJugsConfig.map(j => ({ id: j.id, cap: String(j.capacity) })));
        setCustomTarget(String(selectedTarget));
        
        isValidPuzzle = true;
      }
    }

    if (!isValidPuzzle) {
      // Fallback if random generation fails (rare)
      setJugs([ {id:1, capacity:5, amount:0}, {id:2, capacity:3, amount:0} ]);
      setTarget(4);
    }

    setMoves(0);
    setPourSourceId(null);
    setShowSettings(false);
  };

  // --- SETTINGS LOGIC ---
  const applyCustomSettings = () => {
    const newJugs = customJugs.map(j => ({
      id: j.id,
      capacity: parseInt(j.cap) || 2,
      amount: 0
    }));
    
    const newTarget = parseInt(customTarget) || 1;
    
    setJugs(newJugs);
    setTarget(newTarget);
    setMoves(0);
    setPourSourceId(null);
    setShowSettings(false);
  };

  const addCustomJug = () => {
    if (customJugs.length >= 4) {
      Alert.alert("Limit Reached", "Max 4 jugs allowed for screen space.");
      return;
    }
    const newId = customJugs.length > 0 ? customJugs[customJugs.length-1].id + 1 : 1;
    setCustomJugs([...customJugs, { id: newId, cap: '3' }]);
  };

  const removeCustomJug = (id) => {
    if (customJugs.length <= 1) return;
    setCustomJugs(customJugs.filter(j => j.id !== id));
  };

  const updateCustomJug = (id, text) => {
    setCustomJugs(customJugs.map(j => j.id === id ? { ...j, cap: text } : j));
  };

  const maxCap = Math.max(...jugs.map(j => j.capacity));

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* HEADER BAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.circleBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.objectiveBox}>
          <Text style={styles.objectiveTitle}>Target: {target} Liters</Text>
          <Text style={styles.movesText}>Moves: {moves}</Text>
        </View>

        <View style={{flexDirection: 'row', gap: 10}}>
          <TouchableOpacity onPress={() => setShowSettings(true)} style={[styles.rectBtn, {backgroundColor: '#6366f1'}]}>
             <Ionicons name="settings-sharp" size={16} color="#fff" style={{marginRight:5}} />
             <Text style={styles.btnText}>Setup</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setMoves(0); setJugs(jugs.map(j => ({...j, amount:0}))) }} style={styles.rectBtn}>
             <Ionicons name="refresh" size={16} color="#fff" style={{marginRight:5}} />
             <Text style={styles.btnText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* GAME AREA */}
      <View style={styles.tableArea}>
        <ScrollView 
          horizontal 
          contentContainerStyle={styles.scrollContent} 
          showsHorizontalScrollIndicator={false}
        >
          {jugs.map((jug) => (
            <Jug 
              key={jug.id}
              {...jug}
              maxCapacityInSet={maxCap}
              onFill={fillJug}
              onEmpty={emptyJug}
              onPourStart={startPour}
              onPourReceive={completePour}
              isPourSource={pourSourceId === jug.id}
              isPourTargetMode={pourSourceId !== null && pourSourceId !== jug.id}
            />
          ))}
        </ScrollView>
      </View>

      {/* TABLE SURFACE */}
      <View style={styles.tableSurface} />

      {/* --- SETTINGS MODAL --- */}
      <Modal visible={showSettings} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Puzzle Setup 🛠️</Text>
            
            <View style={styles.modalRow}>
              <Text style={styles.modalSubtitle}>Jugs Config:</Text>
              <TouchableOpacity onPress={addCustomJug} style={styles.addJugBtn}>
                <Text style={styles.btnText}>+ Add Jug</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{maxHeight: 150, marginBottom: 10}}>
              {customJugs.map((j, index) => (
                <View key={j.id} style={styles.configRow}>
                  <Text style={styles.configLabel}>Jug {index + 1} Cap:</Text>
                  <TextInput 
                    style={styles.input} 
                    keyboardType="numeric" 
                    value={j.cap}
                    onChangeText={(t) => updateCustomJug(j.id, t)}
                  />
                  {customJugs.length > 1 && (
                    <TouchableOpacity onPress={() => removeCustomJug(j.id)}>
                      <Ionicons name="close-circle" size={24} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </ScrollView>

            <View style={styles.configRow}>
              <Text style={styles.configLabel}>Target Amount:</Text>
              <TextInput 
                style={styles.input} 
                keyboardType="numeric" 
                value={customTarget}
                onChangeText={setCustomTarget}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={randomizeGame} style={[styles.modalBtn, {backgroundColor: '#d97706', flex: 1.5}]}>
                <Text style={styles.modalBtnText}>🎲 Shuffle (2-4 Jugs)</Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={applyCustomSettings} style={[styles.modalBtn, {backgroundColor: '#10b981', flex: 1}]}>
                <Text style={styles.modalBtnText}>Start</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setShowSettings(false)} style={[styles.modalBtn, {backgroundColor: '#64748b', flex: 0.8}]}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>

          </View>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1e293b' },
  
  // HEADER
  header: {
    height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, marginTop: 10, zIndex: 20
  },
  circleBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  rectBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ef4444',
    paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8
  },
  objectiveBox: { alignItems: 'center' },
  objectiveTitle: { color: '#38bdf8', fontSize: 18, fontWeight: 'bold', fontFamily: 'monospace' },
  movesText: { color: '#fbbf24', fontSize: 14, fontWeight: 'bold' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  // GAME AREA
  tableArea: { flex: 1, justifyContent: 'flex-end', zIndex: 10 },
  scrollContent: { 
    flexGrow: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end',
    paddingBottom: 20, paddingHorizontal: 20, gap: 40 
  },
  tableSurface: {
    position: 'absolute', bottom: 0, width: '100%', height: 40,
    backgroundColor: '#78350f', borderTopWidth: 4, borderColor: '#451a03'
  },

  // JUG COMPONENT
  jugWrapper: { alignItems: 'center', width: 140, marginBottom: 0 },
  jugTargetZone: { 
    backgroundColor: 'rgba(56, 189, 248, 0.1)', 
    borderRadius: 15, 
    borderWidth: 2, 
    borderColor: '#38bdf8',
    borderStyle: 'dashed'
  },
  jugHeader: { marginBottom: 10, alignItems: 'center' },
  jugLabel: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold' },
  jugAmount: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  glassContainer: { alignItems: 'center', justifyContent: 'flex-end', width: 140 },
  handle: {
    position: 'absolute', right: 10, width: 30, borderWidth: 5, borderColor: 'rgba(255,255,255,0.3)',
    borderTopRightRadius: 15, borderBottomRightRadius: 15, borderLeftWidth: 0
  },
  glassBody: {
    width: 100, borderLeftWidth: 4, borderRightWidth: 4, borderBottomWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.05)',
    borderBottomLeftRadius: 15, borderBottomRightRadius: 15, overflow: 'hidden', justifyContent: 'flex-end'
  },
  glassGlow: {
    borderColor: '#fbbf24', backgroundColor: 'rgba(251, 191, 36, 0.1)', shadowColor: '#fbbf24', shadowRadius: 10, elevation: 10
  },
  marksContainer: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 10 },
  mark: { position: 'absolute', left: 0, width: 10, height: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  water: { width: '100%', backgroundColor: '#38bdf8', opacity: 0.8 },

  // ACTIONS
  actionsRow: { flexDirection: 'row', marginTop: 15, gap: 5, justifyContent: 'center' },
  actionBtn: { 
    height: 36, paddingHorizontal: 10, borderRadius: 6, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' 
  },
  fillBtn: { backgroundColor: '#0ea5e9', width: 36 },
  pourBtn: { backgroundColor: '#8b5cf6', flex: 1 },
  pourBtnActive: { backgroundColor: '#fbbf24', flex: 1 },
  emptyBtn: { backgroundColor: '#ef4444', width: 36 },
  tapToPourText: { color: '#38bdf8', fontWeight: 'bold', marginTop: 10 },

  // MODAL
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '70%', backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b', marginBottom: 15, textAlign: 'center' },
  modalSubtitle: { fontSize: 16, fontWeight: '600', color: '#475569' },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  addJugBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  configRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  configLabel: { width: 80, fontSize: 14, fontWeight: '600', color: '#64748b' },
  input: { 
    flex: 1, height: 40, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, 
    paddingHorizontal: 10, marginRight: 10, fontSize: 16 
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20, justifyContent: 'center' },
  modalBtn: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  modalBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});

export default WaterJugScreen;