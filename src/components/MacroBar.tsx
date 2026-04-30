import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../theme';

interface Props {
  label: string;
  value: number;    // grams consumed
  goal?: number;    // grams goal
  color: string;
  bgColor: string;
  unit?: string;
}

export default function MacroBar({ label, value, goal, color, bgColor, unit = 'g' }: Props) {
  const pct = goal ? Math.min(value / goal, 1) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, { color }]}>
          {Math.round(value)}{unit}
          {goal ? <Text style={styles.goal}>/{Math.round(goal)}{unit}</Text> : null}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: bgColor }]}>
        <View
          style={[
            styles.fill,
            { width: `${pct * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  label: {
    flex: 1,
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  value: {
    fontSize: Typography.sm,
    fontWeight: Typography.semiBold,
  },
  goal: {
    fontWeight: Typography.regular,
    color: Colors.textMuted,
  },
  track: {
    height: 6,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
  },
});
