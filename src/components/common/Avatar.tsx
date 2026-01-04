import React from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getAvatarInfo, getAvatarSource } from '../../constants/avatars';
import { useTheme } from '../../contexts/ThemeContext';
import { BorderRadius } from '../../constants/theme';

interface AvatarProps {
  avatarId: number;
  size?: number;
  showBorder?: boolean;
  onPress?: () => void;
  borderColor?: string;
  isSelected?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  avatarId,
  size = 48,
  showBorder = false,
  onPress,
  borderColor,
  isSelected = false,
}) => {
  const { theme } = useTheme();
  const avatarInfo = getAvatarInfo(avatarId);
  const avatarSource = getAvatarSource(avatarId);

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: avatarInfo.placeholderColor + '30',
    borderWidth: showBorder || isSelected ? 3 : 0,
    borderColor: isSelected 
      ? theme.colors.primary 
      : borderColor || theme.colors.border,
  };

  const content = (
    <View style={[styles.container, containerStyle]}>
      <Image
        source={avatarSource}
        style={[
          styles.image,
          { width: size - 6, height: size - 6, borderRadius: (size - 6) / 2 },
        ]}
        resizeMode="cover"
      />
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

interface AvatarSelectorProps {
  selectedId: number;
  onSelect: (id: number) => void;
  size?: number;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  selectedId,
  onSelect,
  size = 64,
}) => {
  const { theme } = useTheme();
  const avatarIds = [1, 2, 3, 4, 5, 6];

  return (
    <View style={styles.selectorContainer}>
      <Text style={[styles.selectorLabel, { color: theme.colors.textSecondary }]}>
        Male
      </Text>
      <View style={styles.avatarRow}>
        {avatarIds.slice(0, 3).map((id) => (
          <Avatar
            key={id}
            avatarId={id}
            size={size}
            isSelected={selectedId === id}
            onPress={() => onSelect(id)}
          />
        ))}
      </View>
      
      <Text style={[styles.selectorLabel, { color: theme.colors.textSecondary, marginTop: 16 }]}>
        Female
      </Text>
      <View style={styles.avatarRow}>
        {avatarIds.slice(3, 6).map((id) => (
          <Avatar
            key={id}
            avatarId={id}
            size={size}
            isSelected={selectedId === id}
            onPress={() => onSelect(id)}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    backgroundColor: 'transparent',
  },
  selectorContainer: {
    alignItems: 'center',
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: 16,
  },
});

