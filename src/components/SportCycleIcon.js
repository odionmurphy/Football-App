import React, { useEffect, useState, useRef } from "react";
import { Text } from "react-native";
import { SPORT_META } from "../services/sportMeta";

const DEFAULT_SYMBOLS = ["⚽", "🥅", "🏀", "🎾", "🏏"];

const SportCycleIcon = ({ size = 18, color = "#000", intervalMs = 25000 }) => {
  const symbols = [
    SPORT_META.Football?.emoji || DEFAULT_SYMBOLS[0],
    SPORT_META.Hockey?.emoji || DEFAULT_SYMBOLS[1],
    SPORT_META.Basketball?.emoji || DEFAULT_SYMBOLS[2],
    SPORT_META.Tennis?.emoji || DEFAULT_SYMBOLS[3],
    SPORT_META.Cricket?.emoji || DEFAULT_SYMBOLS[4],
  ];

  const [index, setIndex] = useState(0);
  const saved = useRef(index);

  useEffect(() => {
    saved.current = index;
  }, [index]);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % symbols.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, symbols.length]);

  return <Text style={{ fontSize: size, color }}>{symbols[index]}</Text>;
};

export default SportCycleIcon;
