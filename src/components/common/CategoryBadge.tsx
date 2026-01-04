import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { HabitCategory } from '../../types';
import { getCategoryInfo } from '../../constants/categories';
import { useTheme } from '../../contexts/ThemeContext';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';

interface CategoryBadgeProps {
  category: HabitCategory;
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
  showName?: boolean;
  selected?: boolean;
  onPress?: () => void;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  size = 'medium',
  showIcon = true,
  showName = true,
  selected = false,
  onPress,
}) => {
  const { theme } = useTheme();
  const categoryInfo = getCategoryInfo(category);

  const getPadding = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: 4, paddingHorizontal: 8 };
      case 'large':
        return { paddingVertical: 12, paddingHorizontal: 16 };
      default:
        return { paddingVertical: 6, paddingHorizontal: 12 };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'small':
        return Typography.fontSizes.xs;
      case 'large':
        return Typography.fontSizes.base;
      default:
        return Typography.fontSizes.sm;
    }
  };

  const content = (
    <View
      style={[
        styles.container,
        getPadding(),
        {
          backgroundColor: selected
            ? categoryInfo.color
            : categoryInfo.color + '20',
          borderColor: categoryInfo.color,
          borderWidth: selected ? 0 : 1,
        },
      ]}
    >
      {showIcon && (
        <Text style={[styles.icon, { fontSize: getFontSize() + 2 }]}>
          {categoryInfo.icon}
        </Text>
      )}
      {showName && (
        <Text
          style={[
            styles.name,
            {
              color: selected ? '#FFFFFF' : categoryInfo.color,
              fontSize: getFontSize(),
              marginLeft: showIcon ? 4 : 0,
            },
          ]}
        >
          {categoryInfo.name}
        </Text>
      )}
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

interface CategorySelectorProps {
  selected: HabitCategory | null;
  onSelect: (category: HabitCategory | null) => void;
  showAll?: boolean;
  horizontal?: boolean;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selected,
  onSelect,
  showAll = true,
  horizontal = true,
}) => {
  const { theme } = useTheme();
  const categories: (HabitCategory | null)[] = showAll
    ? [null, 'health', 'fitness', 'productivity', 'wellness', 'learning', 'mindfulness', 'lifestyle']
    : ['health', 'fitness', 'productivity', 'wellness', 'learning', 'mindfulness', 'lifestyle'];

  return (
    <View style={[styles.selectorContainer, horizontal && styles.horizontalContainer]}>
      {categories.map((category) => (
        <TouchableOpacity
          key={category || 'all'}
          onPress={() => onSelect(category)}
          style={[
            styles.selectorItem,
            horizontal && styles.horizontalItem,
          ]}
        >
          {category ? (
            <CategoryBadge
              category={category}
              selected={selected === category}
              size="medium"
            />
          ) : (
            <View
              style={[
                styles.allBadge,
                {
                  backgroundColor: selected === null
                    ? theme.colors.primary
                    : theme.colors.backgroundSecondary,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.allText,
                  {
                    color: selected === null
                      ? '#FFFFFF'
                      : theme.colors.primary,
                  },
                ]}
              >
                All
              </Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  icon: {
    lineHeight: 20,
  },
  name: {
    fontWeight: Typography.fontWeights.medium,
  },
  selectorContainer: {
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  horizontalContainer: {
    flexDirection: 'row',
  },
  selectorItem: {},
  horizontalItem: {
    marginRight: Spacing.xs,
  },
  allBadge: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  allText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
  },
});

