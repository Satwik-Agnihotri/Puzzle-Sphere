import React, { useState, useMemo, useRef } from "react";
import { View, Text, StyleSheet, Pressable, Alert, Animated, PanResponder, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const NAV_BG = "#111827";

export default function NQueensScreen(){
  const navigation = useNavigation();
  const sizes = [4,8,10];
  const [n, setN] = useState(4);
  const [placed, setPlaced] = useState<boolean[]>(Array(4*4).fill(false));

  const boardSize = Math.min(320, Dimensions.get('window').width - 48);

  // slider setup
  const sliderWidth = 340;
  const positions = [40, 170, 300];
  const thumbX = useRef(new Animated.Value(positions[0])).current;
  const startX = useRef(positions[0]);
  const currentX = useRef(positions[0]);

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: ()=> true,
    onMoveShouldSetPanResponder: ()=> true,
    onPanResponderGrant: ()=> { startX.current = currentX.current; },
    onPanResponderMove: (_, gesture)=>{
      let nx = Math.min(Math.max(0, startX.current + gesture.dx), sliderWidth);
      thumbX.setValue(nx);
      currentX.current = nx;
    },
    onPanResponderRelease: ()=>{
      const nx = currentX.current;
      let best = 0; let bestd = Infinity;
      positions.forEach((p,i)=>{ const d = Math.abs(p-nx); if(d<bestd){ bestd=d; best=i; } });
      Animated.spring(thumbX, { toValue: positions[best], useNativeDriver:false, friction:7 }).start();
      // snap n
      const newN = sizes[best];
      if(newN !== n){ setN(newN); setPlaced(Array(newN*newN).fill(false)); }
      currentX.current = positions[best];
    }
  })).current;

  const changeN = (newN:number)=>{
    const idx = sizes.indexOf(newN);
    if(idx>=0){ Animated.spring(thumbX, { toValue: positions[idx], useNativeDriver:false, friction:7 }).start(); currentX.current = positions[idx]; }
    setN(newN);
    setPlaced(Array(newN*newN).fill(false));
  }

  const toggleSquare = (idx:number)=>{
    setPlaced(prev=>{
      const next = prev.slice();
      next[idx] = !next[idx];
      return next;
    });
  }

  const countPlaced = useMemo(()=> placed.filter(Boolean).length, [placed]);

  const coordsFromIndex = (index:number)=> ({ row: Math.floor(index / n), col: index % n });

  const conflicts = useMemo(()=>{
    const indices = placed.map((v,i)=> v? i : -1).filter(i=> i!==-1);
    const conflicted = new Set<number>();
    for(let i=0;i<indices.length;i++){
      for(let j=i+1;j<indices.length;j++){
        const a = coordsFromIndex(indices[i]);
        const b = coordsFromIndex(indices[j]);
        if(a.row===b.row || a.col===b.col || Math.abs(a.row-b.row)===Math.abs(a.col-b.col)){
          conflicted.add(indices[i]); conflicted.add(indices[j]);
        }
      }
    }
    return conflicted;
  }, [placed, n]);

  const checkSolution = ()=>{
    if(countPlaced !== n){ Alert.alert('Place all queens', `You have placed ${countPlaced}/${n} queens`); return; }
    if(conflicts.size>0){ Alert.alert('Conflicts', 'Some queens attack each other. Fix highlighted squares.'); return; }
    Alert.alert('Solved', `You placed ${n} non-attacking queens!`);
  }

  const reset = ()=> setPlaced(Array(n*n).fill(false));

  const cellSize = boardSize / n;
  const queenSize = Math.min(48, Math.max(18, Math.floor(cellSize * 0.65)));

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={()=>navigation.goBack()} style={styles.back}><MaterialCommunityIcons name="arrow-left" size={20} color="#FFF"/></Pressable>
        <Text style={styles.title}>N-Queens</Text>
        <View style={{width:40}} />
      </View>

      <View style={styles.boardWrap}>
        <View style={styles.sliderWrap}>
          {/* Numbers above */}
          <View style={{height:30, marginBottom:8, position:'relative', width:340}}>
            {sizes.map((s,i)=> (
              <Pressable key={s} onPress={()=> changeN(s)} style={[{position:'absolute', left: positions[i]-16, width:48, alignItems:'center'}]}> 
                <Text style={[styles.sliderLabel, n===s && styles.sliderLabelActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          {/* Vertical line indicators */}
          <View style={{height:8, position:'relative', width:340, marginBottom:4}}>
            {sizes.map((s,i)=> (
              <View key={`line${i}`} style={{position:'absolute', left: positions[i]-1, width:2, height:8, backgroundColor:n===s?'#7C3AED':'#D1D5DB'}} />
            ))}
          </View>

          {/* Slider track */}
          <Pressable style={styles.sliderTrack} onPress={(e)=>{
            const x = Math.max(0, Math.min(sliderWidth, e.nativeEvent.locationX));
            let best = 0; let bestd = Infinity;
            positions.forEach((p,i)=>{ const d = Math.abs(p-x); if(d<bestd){ bestd=d; best=i; } });
            Animated.spring(thumbX, { toValue: positions[best], useNativeDriver:false, friction:7 }).start();
            const newN = sizes[best];
            if(newN !== n){ setN(newN); setPlaced(Array(newN*newN).fill(false)); }
            currentX.current = positions[best];
          }}>
            <Animated.View {...pan.panHandlers} style={[styles.thumb, { transform: [{ translateX: thumbX }] }]} />
          </Pressable>
        </View>

        <View style={[styles.chessBoardContainer, { width: boardSize, height: boardSize }]}> 
          {/* squares absolute positioned */}
          {Array.from({length: n*n}).map((_,i)=>{
            const row = Math.floor(i/n); const col = i % n;
            const dark = (row+col)%2===1;
            const isPlaced = placed[i];
            const isConflict = conflicts.has(i);
            return (
              <Pressable key={i} onPress={()=> toggleSquare(i)} style={[styles.absSquare, { width: cellSize, height: cellSize, left: col*cellSize, top: row*cellSize, backgroundColor: dark? '#000000':'#FFFFFF' }]}> 
                {isPlaced && <Text style={[styles.queen, { color: dark? '#FFF':'#000', fontSize: queenSize } ]}>♕</Text>}
                {isConflict && <View style={[styles.conflictOverlay, { width: cellSize, height: cellSize }]} />}
              </Pressable>
            )
          })}

          {/* grid lines overlay */}
          {Array.from({length: n-1}).map((_,i)=> (
            <View key={`v${i}`} style={[styles.vLine, { left: (i+1)*cellSize - 1, height: boardSize }]} />
          ))}
          {Array.from({length: n-1}).map((_,i)=> (
            <View key={`h${i}`} style={[styles.hLine, { top: (i+1)*cellSize - 1, width: boardSize }]} />
          ))}
        </View>

        <View style={{flexDirection:'row', marginTop:12}}>
          <Pressable style={styles.btn} onPress={reset}><Text style={styles.btnText}>Reset</Text></Pressable>
          <Pressable style={styles.btn} onPress={checkSolution}><Text style={styles.btnText}>Check</Text></Pressable>
        </View>
        <Text style={{marginTop:10}}>Placed: {countPlaced} / {n}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen:{flex:1, backgroundColor:'#F3F4F6'},
  header:{height:72, backgroundColor: NAV_BG, paddingHorizontal:12, flexDirection:'row', alignItems:'center', justifyContent:'space-between'},
  back:{width:40,height:40,justifyContent:'center',alignItems:'center'},
  title:{color:'#FFF', fontSize:18, fontWeight:'700'},
  boardWrap:{flex:1, justifyContent:'center', alignItems:'center'},
  sliderWrap:{height:120, alignItems:'center', justifyContent:'center'},
  sliderTrack:{width:340, height:56, backgroundColor:'#E6E7EA', borderRadius:20, justifyContent:'center', position:'relative'},
  sliderLabel:{color:'#0F172A', fontWeight:'800', fontSize:14},
  sliderLabelActive:{color:'#7C3AED'},
  thumb:{position:'absolute', top:14, width:32, height:32, borderRadius:16, backgroundColor:'#7C3AED', borderWidth:2, borderColor:'#FFFFFF', elevation:4, justifyContent:'center', alignItems:'center'},
  difficultyBar:{flexDirection:'row', paddingHorizontal:12, marginBottom:12},
  diffBtn:{paddingHorizontal:12, paddingVertical:8, backgroundColor:'#FFFFFF', borderRadius:8, marginHorizontal:6, borderWidth:1, borderColor:'#E5E7EB'},
  diffBtnActive:{backgroundColor:'#7C3AED'},
  diffText:{color:'#0F172A', fontWeight:'700'},
  diffTextActive:{color:'#FFF'},
  chessBoard:{backgroundColor:'#FFF', borderRadius:12, padding:6, flexDirection:'row', flexWrap:'wrap', alignContent:'flex-start'},
  chessBoardContainer:{position:'relative', backgroundColor:'#DDD', borderRadius:8, overflow:'hidden'},
  absSquare:{position:'absolute', justifyContent:'center', alignItems:'center'},
  conflictOverlay:{position:'absolute', backgroundColor:'rgba(239,68,68,0.25)'},
  vLine:{position:'absolute', width:2, backgroundColor:'#000'},
  hLine:{position:'absolute', height:2, backgroundColor:'#000'},
  queen:{fontSize:18, color:'#111827'},
  btn:{backgroundColor:'#111827', paddingHorizontal:12, paddingVertical:8, borderRadius:8, marginHorizontal:6},
  btnText:{color:'#FFF', fontWeight:'700'},
});
