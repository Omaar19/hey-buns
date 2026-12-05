import { useEffect, useRef } from "react";
import { Animated } from "react-native";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

const M = "#16324F";

// Mascota hamburguesa saludando, flota suave de arriba a abajo
export default function Mascota({ tam = 130 }: { tam?: number }) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [t]);

  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ["-2deg", "2deg"] });

  return (
    <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>
      <Svg width={tam} height={tam} viewBox="0 0 140 140">
        <Path d="M18 32 L21 39 L28 42 L21 45 L18 52 L15 45 L8 42 L15 39 Z" fill="#FFB703" stroke={M} strokeWidth={2} />
        <Path d="M122 24 L124 29 L129 31 L124 33 L122 38 L120 33 L115 31 L120 29 Z" fill="#6EC6FF" stroke={M} strokeWidth={2} />
        <Ellipse cx={70} cy={129} rx={34} ry={5.5} fill={M} opacity={0.22} />
        <Path d="M57 93 Q50 108 44 119" stroke={M} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <Path d="M83 93 Q91 107 97 118" stroke={M} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <Path d="M30 121 C30 114 46 113 51 119 C53 123 47 126 37 126 C32 126 30 124 30 121 Z" fill="#FFFDF8" stroke={M} strokeWidth={2.8} />
        <Path d="M89 119 C93 113 109 114 109 121 C109 125 103 126 94 125 C89 124 87 122 89 119 Z" fill="#FFFDF8" stroke={M} strokeWidth={2.8} />
        <Path d="M35 67 Q17 57 22 40" stroke={M} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <Circle cx={22} cy={36} r={8.5} fill="#FFFDF8" stroke={M} strokeWidth={2.8} />
        <Path d="M18 34 L26 34" stroke={M} strokeWidth={2} strokeLinecap="round" />
        <Path d="M105 67 Q122 73 118 87" stroke={M} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <Circle cx={117} cy={90} r={8.5} fill="#FFFDF8" stroke={M} strokeWidth={2.8} />
        <Path d="M38 83 H102 C102 92 95 96 85 96 H55 C45 96 38 92 38 83 Z" fill="#FAF3E3" stroke={M} strokeWidth={3} />
        <Rect x={33} y={72} width={74} height={11.5} rx={5.5} fill="#3898EC" stroke={M} strokeWidth={2.5} />
        <Path d="M35 72 L52 82 L70 72 L88 82 L105 72" fill="#FFB703" stroke={M} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M34 65 Q43 60 52 65 Q61 70 70 65 Q79 60 88 65 Q97 70 106 65" stroke="#6EC6FF" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <Path d="M36 62 C36 37 51 28 70 28 C89 28 104 37 104 62 Z" fill="#FFFDF8" stroke={M} strokeWidth={3} strokeLinejoin="round" />
        <Ellipse cx={52} cy={36} rx={2} ry={1.2} fill="#3898EC" />
        <Ellipse cx={70} cy={33} rx={2} ry={1.2} fill="#3898EC" />
        <Ellipse cx={88} cy={36} rx={2} ry={1.2} fill="#3898EC" />
        <Ellipse cx={62} cy={48} rx={4} ry={6} fill={M} />
        <Path d="M62 48 L66 45 L66 50 Z" fill="#FFFDF8" />
        <Ellipse cx={77} cy={48} rx={4} ry={6} fill={M} />
        <Path d="M77 48 L81 45 L81 50 Z" fill="#FFFDF8" />
        <Path d="M58 55 Q70 62 82 55" stroke={M} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <Path d="M73 58 Q77 63 80 57" fill="#E63946" stroke={M} strokeWidth={1.8} />
      </Svg>
    </Animated.View>
  );
}
