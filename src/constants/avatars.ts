// =============================================
// ARC HABIT TRACKER - AVATAR CONFIGURATION
// =============================================
// 
// Avatar assets will be provided later.
// This file maps avatar IDs to their asset paths.
// 
// Avatar IDs:
// 1-3: Male avatars
// 4-6: Female avatars
// =============================================

export interface AvatarInfo {
  id: number;
  name: string;
  gender: 'male' | 'female';
  // Asset path will be used when assets are provided
  // For now, we'll use placeholder colors
  placeholderColor: string;
}

export const AVATARS: AvatarInfo[] = [
  { id: 1, name: 'Alex', gender: 'male', placeholderColor: '#4ECDC4' },
  { id: 2, name: 'Jordan', gender: 'male', placeholderColor: '#45B7D1' },
  { id: 3, name: 'Sam', gender: 'male', placeholderColor: '#96CEB4' },
  { id: 4, name: 'Riley', gender: 'female', placeholderColor: '#DDA0DD' },
  { id: 5, name: 'Morgan', gender: 'female', placeholderColor: '#FF6B6B' },
  { id: 6, name: 'Casey', gender: 'female', placeholderColor: '#F7DC6F' },
];

export const getAvatarInfo = (id: number): AvatarInfo => {
  return AVATARS.find(a => a.id === id) || AVATARS[0];
};

export const getMaleAvatars = (): AvatarInfo[] => {
  return AVATARS.filter(a => a.gender === 'male');
};

export const getFemaleAvatars = (): AvatarInfo[] => {
  return AVATARS.filter(a => a.gender === 'female');
};

// Placeholder until real assets are provided
// Replace this with actual asset imports when available
export const getAvatarSource = (id: number): { uri: string } | number => {
  // When assets are provided, update this to return the actual image source
  // For example:
  // const avatarImages: Record<number, any> = {
  //   1: require('../../assets/avatars/male-1.png'),
  //   2: require('../../assets/avatars/male-2.png'),
  //   ...
  // };
  // return avatarImages[id] || avatarImages[1];
  
  // For now, return a placeholder
  return { uri: `https://api.dicebear.com/7.x/avataaars/png?seed=arc-avatar-${id}&backgroundColor=transparent` };
};

