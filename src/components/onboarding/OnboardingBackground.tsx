import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ThemeColors } from '../../theme/colors';

interface OnboardingBackgroundProps {
  themeColors: ThemeColors;
  isDark: boolean;
}

export function OnboardingBackground({ themeColors, isDark }: OnboardingBackgroundProps) {
  const glowColor = themeColors.primary;
  const secondaryGlow = themeColors.accent;
  const centerOpacity = isDark ? 0.22 : 0.14;
  const bottomOpacity = isDark ? 0.2 : 0.16;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: themeColors.background }]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="centerGlow" cx="50%" cy="48%" rx="58%" ry="34%">
            <Stop offset="0%" stopColor={glowColor} stopOpacity={centerOpacity} />
            <Stop offset="65%" stopColor={secondaryGlow} stopOpacity={centerOpacity * 0.35} />
            <Stop offset="100%" stopColor={themeColors.background} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="bottomGlow" cx="50%" cy="96%" rx="64%" ry="24%">
            <Stop offset="0%" stopColor={glowColor} stopOpacity={bottomOpacity} />
            <Stop offset="100%" stopColor={themeColors.background} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#centerGlow)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#bottomGlow)" />
      </Svg>
    </View>
  );
}
