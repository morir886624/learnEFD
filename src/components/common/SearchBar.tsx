import React, { useState } from 'react';
import { Platform, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useApp } from '../../context/AppContext';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder,
  autoFocus = false,
}) => {
  const { themeColors, isEn } = useApp();
  const [isFocused, setIsFocused] = useState(false);
  const resolvedPlaceholder =
    placeholder ??
    (isEn ? 'Search in English or Dari...' : 'Rechercher en français ou dari...');

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: themeColors.surface,
          borderColor: isFocused ? themeColors.primary : themeColors.cardBorder,
          borderWidth: isFocused ? 1.5 : 1,
        },
      ]}
    >
      <Search
        size={18}
        color={isFocused ? themeColors.primary : themeColors.textMuted}
        style={styles.icon}
      />
      <TextInput
        style={[
          styles.input,
          { color: themeColors.textPrimary },
          Platform.select({ web: { outlineStyle: 'none' } as any }),
        ]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={resolvedPlaceholder}
        placeholderTextColor={themeColors.textMuted}
        autoCorrect={false}
        autoFocus={autoFocus}
        clearButtonMode="while-editing"
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => onChangeText('')}
          style={styles.clearBtn}
          accessibilityLabel={isEn ? 'Clear search' : 'Effacer la recherche'}
        >
          <X size={16} color={themeColors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 46,
    marginVertical: 8,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
});
