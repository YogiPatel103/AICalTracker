import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../theme';

interface Props {
  label: string;
  value: number;
  unit?: string;
  color: string;
  bgColor: string;
  size?: 'sm' | 'md';
}

export default function MacroPill({ label, value, unit = 'g', color, bgColor, size = 'md' }: Props) {
  const isSmall = size === 'sm';
  return (
    <View style={[styles.pill, { backgroundColor: bgColor }, isSmall && styles.pillSm]}>
      <Text style={[styles.value, { color }, isSmall && styles.valueSm]}>
        {Math.round(value)}{unit}
      </Text>
      <Text style={[styles.label, isSmall && styles.labelSm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    minWidth: 68,
  },
  pillSm: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    minWidth: 52,
  },
  value: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  valueSm: {
    fontSize: Typography.sm,
  },
  label: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: Typography.medium,
  },
  labelSm: {
    fontSize: 10,
  },
});
