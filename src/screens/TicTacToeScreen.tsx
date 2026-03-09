import React, { useRef, useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Alert, Animated } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const NAV_BG = "#111827";

const initialBoard = Array(9).fill(null) as ("X"|"O"|null)[];

export default function TicTacToeScreen(){
  const navigation = useNavigation();
  const [board, setBoard] = useState<("X"|"O"|null)[]>(initialBoard);
  const [turn, setTurn] = useState<"X"|"O">("X");
  const [winner, setWinner] = useState<string | null>(null);
  const BOARD_SIZE = 300;
  const PADDING = 12;
  const GAP = 12;
  const CELL_SIZE = (BOARD_SIZE - PADDING * 2 - GAP * 2) / 3;

  const opacitiesRef = useRef<Animated.Value[]>(Array.from({ length: 9 }, () => new Animated.Value(0)));

  useEffect(() => {
    // ensure opacities match initial board
    board.forEach((v, i) => opacitiesRef.current[i].setValue(v ? 1 : 0));
  }, []);

  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  const checkWinner = (b: ("X"|"O"|null)[]) => {
    for(const [a,c,d] of lines){
      if(b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    if(b.every(v=>v!==null)) return "Draw";
    return null;
  };

  const press = (i:number) => {
    if(winner || board[i]) return;
    const nb = board.slice();
    nb[i] = turn;
    const w = checkWinner(nb);
    setBoard(nb);
    // fade in the placed mark
    Animated.timing(opacitiesRef.current[i], { toValue: 1, duration: 220, useNativeDriver: true }).start();
    if(w){ setWinner(w); setTimeout(()=>Alert.alert(w==="Draw"?"Draw":`${w} wins`),100); }
    setTurn(t=> t==="X"?"O":"X");
  };

  const reset = () => { setBoard(initialBoard.slice()); setTurn("X"); setWinner(null); };

  useEffect(() => {
    // when resetting board, reset opacities
    if (board.every(v => v === null)) {
      opacitiesRef.current.forEach(o => o.setValue(0));
    }
  }, [board]);

  const tileColor = (i:number) => {
    const v = board[i];
    // keep cell background light; marks themselves are colored
    if(!v) return '#FFFFFF';
    return '#FFFFFF';
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={()=>navigation.goBack()} style={styles.back}><MaterialCommunityIcons name="arrow-left" size={20} color="#FFF"/></Pressable>
        <Text style={styles.title}>Tic Tac Toe</Text>
        <View style={{width:40}} />
      </View>

      <View style={styles.boardWrap}>
        <View style={[styles.board, { width: BOARD_SIZE, height: BOARD_SIZE, borderRadius: 18, padding: PADDING, backgroundColor: '#FFFFFF' }] }>
          {/* grid lines */}
          <View style={[styles.gridLineVertical, { left: PADDING + CELL_SIZE + GAP/2 }]} />
          <View style={[styles.gridLineVertical, { left: PADDING + 2*(CELL_SIZE + GAP) - GAP/2 }]} />
          <View style={[styles.gridLineHorizontal, { top: PADDING + CELL_SIZE + GAP/2 }]} />
          <View style={[styles.gridLineHorizontal, { top: PADDING + 2*(CELL_SIZE + GAP) - GAP/2 }]} />

          {[0,1,2].map(row => (
            <View key={row} style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: row < 2 ? GAP : 0 }}>
              {[0,1,2].map(col => {
                const i = row * 3 + col;
                const v = board[i];
                return (
                  <Pressable
                    key={i}
                    onPress={() => press(i)}
                    style={[
                      styles.cell,
                      { width: CELL_SIZE, height: CELL_SIZE, borderRadius: 12, backgroundColor: '#FFFFFF' },
                    ]}
                  >
                    <Animated.Text style={[styles.cellText, { color: v ? (v === 'X' ? '#FBBF24' : '#FB923C') : '#9CA3AF', fontSize: 44, fontWeight: '900', opacity: opacitiesRef.current[i], textShadowColor: 'rgba(0,0,0,0.12)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }]}>
                      {v || ''}
                    </Animated.Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.controls}>
        <Text style={styles.info}>Turn: {turn} {winner?` • ${winner}`:''}</Text>
        <View style={styles.row}>
          <Pressable style={styles.btn} onPress={reset}><Text style={styles.btnText}>Reset</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:{flex:1, backgroundColor:'#F3F4F6'},
  header:{height:72, backgroundColor: NAV_BG, paddingHorizontal:12, flexDirection:'row', alignItems:'center', justifyContent:'space-between'},
  back:{width:40,height:40,justifyContent:'center',alignItems:'center'},
  title:{color:'#FFF', fontSize:18, fontWeight:'700'},
  boardWrap:{flex:1, justifyContent:'center', alignItems:'center'},
  board:{ /* size handled in-line */ flexDirection:'column', justifyContent:'center', alignItems:'center' },
  cell:{ borderRadius:12, justifyContent:'center', alignItems:'center' },
  gridLineVertical: {
    position: 'absolute',
    width: 8,
    top: 12,
    bottom: 12,
    backgroundColor: '#7C3AED',
    borderRadius: 6,
  },
  gridLineHorizontal: {
    position: 'absolute',
    height: 8,
    left: 12,
    right: 12,
    backgroundColor: '#7C3AED',
    borderRadius: 6,
  },
  cellText:{fontSize:36, fontWeight:'800'},
  controls:{padding:20, alignItems:'center'},
  info:{fontSize:14, color:'#374151', marginBottom:12},
  row:{flexDirection:'row'},
  btn:{backgroundColor:'#111827', paddingHorizontal:16, paddingVertical:10, borderRadius:10},
  btnText:{color:'#FFF', fontWeight:'700'},
});
