import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';

interface AppLogoProps {
  size?: number;
  style?: ViewStyle;
}

const LOGO_SOURCE = require('../../../assets/icon.png');

export function AppLogo({ size = 54, style }: AppLogoProps) {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
        },
        style,
      ]}
    >
      <Image
        source={LOGO_SOURCE}
        style={{
          width: size,
          height: size,
        }}
        resizeMode="contain"
        accessibilityLabel="Logo LearnEFD"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
