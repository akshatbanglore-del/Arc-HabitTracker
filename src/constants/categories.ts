import { HabitCategory, HabitCategoryInfo, PredefinedHabit } from '../types';
import { Colors } from './theme';

export const HABIT_CATEGORIES: HabitCategoryInfo[] = [
  {
    id: 'health',
    name: 'Health',
    icon: '❤️',
    color: Colors.categoryHealth,
    description: 'Physical health and wellness habits',
  },
  {
    id: 'fitness',
    name: 'Fitness',
    icon: '💪',
    color: Colors.categoryFitness,
    description: 'Exercise and physical activity',
  },
  {
    id: 'productivity',
    name: 'Productivity',
    icon: '⚡',
    color: Colors.categoryProductivity,
    description: 'Work and efficiency habits',
  },
  {
    id: 'wellness',
    name: 'Wellness',
    icon: '🌿',
    color: Colors.categoryWellness,
    description: 'Mental and emotional wellbeing',
  },
  {
    id: 'learning',
    name: 'Learning',
    icon: '📚',
    color: Colors.categoryLearning,
    description: 'Education and skill development',
  },
  {
    id: 'mindfulness',
    name: 'Mindfulness',
    icon: '🧘',
    color: Colors.categoryMindfulness,
    description: 'Meditation and self-awareness',
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    icon: '✨',
    color: Colors.categoryLifestyle,
    description: 'Daily life improvements',
  },
];

export const PREDEFINED_HABITS: Record<HabitCategory, PredefinedHabit[]> = {
  health: [
    { name: 'Drink 8 glasses of water', description: 'Stay hydrated throughout the day for optimal body function', category: 'health' },
    { name: 'Take vitamins', description: 'Support your immune system with daily supplements', category: 'health' },
    { name: 'Sleep 8 hours', description: 'Quality sleep is essential for physical and mental recovery', category: 'health' },
    { name: 'No sugar today', description: 'Reduce sugar intake for better energy and health', category: 'health' },
    { name: 'Eat vegetables', description: 'Get essential nutrients from fresh vegetables daily', category: 'health' },
    { name: 'Walk 10,000 steps', description: 'Keep active with daily movement', category: 'health' },
    { name: 'No alcohol', description: 'Give your body a break from alcohol', category: 'health' },
    { name: 'Stretch in morning', description: 'Start your day with gentle stretching', category: 'health' },
  ],
  fitness: [
    { name: '30 min workout', description: 'Build strength and endurance with daily exercise', category: 'fitness' },
    { name: '50 push-ups', description: 'Build upper body strength progressively', category: 'fitness' },
    { name: '100 squats', description: 'Strengthen your legs and core', category: 'fitness' },
    { name: 'Morning run', description: 'Start your day with cardiovascular exercise', category: 'fitness' },
    { name: 'Gym session', description: 'Dedicated time for strength training', category: 'fitness' },
    { name: 'Yoga practice', description: 'Improve flexibility and mind-body connection', category: 'fitness' },
    { name: 'Plank for 2 min', description: 'Build core strength and stability', category: 'fitness' },
    { name: 'HIIT workout', description: 'High intensity training for maximum results', category: 'fitness' },
  ],
  productivity: [
    { name: 'Complete top 3 tasks', description: 'Focus on your most important work first', category: 'productivity' },
    { name: 'No social media until noon', description: 'Protect your focus in the morning hours', category: 'productivity' },
    { name: 'Time block calendar', description: 'Plan your day in focused time blocks', category: 'productivity' },
    { name: 'Inbox zero', description: 'Process all emails and clear your inbox', category: 'productivity' },
    { name: 'Review goals', description: 'Stay aligned with your long-term objectives', category: 'productivity' },
    { name: 'Deep work session', description: '2+ hours of focused, distraction-free work', category: 'productivity' },
    { name: 'Plan tomorrow', description: 'End each day by planning the next', category: 'productivity' },
    { name: 'Weekly review', description: 'Reflect on progress and adjust plans', category: 'productivity' },
  ],
  wellness: [
    { name: 'Practice gratitude', description: 'Note 3 things you are grateful for', category: 'wellness' },
    { name: 'Self-care time', description: 'Dedicate time to activities that recharge you', category: 'wellness' },
    { name: 'Connect with loved ones', description: 'Maintain meaningful relationships', category: 'wellness' },
    { name: 'Digital detox (1 hour)', description: 'Unplug from screens for mental clarity', category: 'wellness' },
    { name: 'No complaining', description: 'Focus on solutions, not problems', category: 'wellness' },
    { name: 'Random act of kindness', description: 'Spread positivity to others', category: 'wellness' },
    { name: 'Limit news consumption', description: 'Protect your mental peace', category: 'wellness' },
    { name: 'Spend time in nature', description: 'Connect with the outdoors for calm', category: 'wellness' },
  ],
  learning: [
    { name: 'Read for 30 minutes', description: 'Expand your knowledge through reading', category: 'learning' },
    { name: 'Learn new vocabulary', description: 'Improve language skills daily', category: 'learning' },
    { name: 'Practice a language', description: 'Consistent practice for fluency', category: 'learning' },
    { name: 'Watch educational content', description: 'Learn something new each day', category: 'learning' },
    { name: 'Take an online course', description: 'Structured learning for new skills', category: 'learning' },
    { name: 'Solve a puzzle', description: 'Keep your mind sharp and agile', category: 'learning' },
    { name: 'Practice instrument', description: 'Develop musical skills through practice', category: 'learning' },
    { name: 'Write/journal', description: 'Improve writing and self-reflection', category: 'learning' },
  ],
  mindfulness: [
    { name: 'Meditate 10 minutes', description: 'Cultivate inner peace and clarity', category: 'mindfulness' },
    { name: 'Breathing exercises', description: 'Reduce stress through conscious breathing', category: 'mindfulness' },
    { name: 'Morning meditation', description: 'Start your day with mindful awareness', category: 'mindfulness' },
    { name: 'Body scan', description: 'Release tension through body awareness', category: 'mindfulness' },
    { name: 'Mindful eating', description: 'Eat with full presence and awareness', category: 'mindfulness' },
    { name: 'Evening reflection', description: 'Review your day with compassion', category: 'mindfulness' },
    { name: 'Loving-kindness practice', description: 'Cultivate compassion for self and others', category: 'mindfulness' },
    { name: 'Single-tasking', description: 'Focus on one thing at a time', category: 'mindfulness' },
  ],
  lifestyle: [
    { name: 'Make your bed', description: 'Start the day with a small accomplishment', category: 'lifestyle' },
    { name: 'Tidy space for 10 min', description: 'Maintain an organized environment', category: 'lifestyle' },
    { name: 'Prepare healthy meal', description: 'Nourish yourself with home-cooked food', category: 'lifestyle' },
    { name: 'Skincare routine', description: 'Take care of your skin daily', category: 'lifestyle' },
    { name: 'Review finances', description: 'Stay on top of your financial health', category: 'lifestyle' },
    { name: 'Plan weekly meals', description: 'Save time and eat healthier', category: 'lifestyle' },
    { name: 'Limit screen time', description: 'Balance technology use', category: 'lifestyle' },
    { name: 'Go to bed on time', description: 'Maintain a consistent sleep schedule', category: 'lifestyle' },
  ],
};

export const getCategoryInfo = (category: HabitCategory): HabitCategoryInfo => {
  return HABIT_CATEGORIES.find(c => c.id === category) || HABIT_CATEGORIES[0];
};

export const getCategoryColor = (category: HabitCategory): string => {
  return getCategoryInfo(category).color;
};

