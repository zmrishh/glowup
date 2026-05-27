import React from 'react';
import { View } from 'react-native';
import { Colors } from '../../constants/colors';

interface DividerProps {
  vertical?: number;
  inset?: number;
}

export function Divider({ vertical = 0, inset = 0 }: DividerProps) {
  return (
    <View
      style={{
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: vertical,
        marginLeft: inset,
      }}
    />
  );
}
