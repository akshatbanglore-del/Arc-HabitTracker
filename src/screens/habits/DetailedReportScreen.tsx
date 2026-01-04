import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format, getDaysInMonth, subMonths, addMonths, isBefore, parseISO } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, DailyProgress } from '../../types';

type DetailedReportScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DetailedReport'>;
};

const { width } = Dimensions.get('window');
const BAR_WIDTH = (width - Spacing.lg * 2 - 40) / 31; // Max 31 days

export const DetailedReportScreen: React.FC<DetailedReportScreenProps> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const { getMonthlyReport } = useHabitStore();
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [report, setReport] = useState<DailyProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const userJoinDate = user?.created_at ? parseISO(user.created_at) : new Date();

  useEffect(() => {
    loadReport();
  }, [selectedDate, user]);

  const loadReport = async () => {
    if (!user) return;
    
    setIsLoading(true);
    const data = await getMonthlyReport(
      user.id,
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1
    );
    setReport(data);
    setIsLoading(false);
  };

  const canGoBack = () => {
    const prevMonth = subMonths(selectedDate, 1);
    return !isBefore(prevMonth, new Date(userJoinDate.getFullYear(), userJoinDate.getMonth(), 1));
  };

  const canGoForward = () => {
    const nextMonth = addMonths(selectedDate, 1);
    return isBefore(nextMonth, addMonths(new Date(), 1));
  };

  const handlePrevMonth = () => {
    if (canGoBack()) {
      setSelectedDate(subMonths(selectedDate, 1));
    }
  };

  const handleNextMonth = () => {
    if (canGoForward()) {
      setSelectedDate(addMonths(selectedDate, 1));
    }
  };

  const maxCompleted = Math.max(...report.map(d => d.completed_habits), 1);
  const totalCompleted = report.reduce((sum, d) => sum + d.completed_habits, 0);
  const totalPossible = report.reduce((sum, d) => sum + d.total_habits, 0);
  const averageCompletion = totalPossible > 0 
    ? Math.round((totalCompleted / totalPossible) * 100) 
    : 0;

  const hasData = report.some(d => d.total_habits > 0);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Detailed Report
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Month Selector */}
      <View style={styles.monthSelector}>
        <TouchableOpacity
          onPress={handlePrevMonth}
          disabled={!canGoBack()}
          style={[styles.navButton, !canGoBack() && styles.navButtonDisabled]}
        >
          <Text
            style={[
              styles.navButtonText,
              { color: canGoBack() ? theme.colors.primary : theme.colors.textTertiary },
            ]}
          >
            ‹
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.monthText, { color: theme.colors.text }]}>
          {format(selectedDate, 'MMMM yyyy')}
        </Text>
        
        <TouchableOpacity
          onPress={handleNextMonth}
          disabled={!canGoForward()}
          style={[styles.navButton, !canGoForward() && styles.navButtonDisabled]}
        >
          <Text
            style={[
              styles.navButtonText,
              { color: canGoForward() ? theme.colors.primary : theme.colors.textTertiary },
            ]}
          >
            ›
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!hasData ? (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataIcon}>📊</Text>
            <Text style={[styles.noDataText, { color: theme.colors.textSecondary }]}>
              No report generated for this period.
            </Text>
            <Text style={[styles.noDataSubtext, { color: theme.colors.textTertiary }]}>
              Start tracking habits to see your progress here.
            </Text>
          </View>
        ) : (
          <>
            {/* Summary Stats */}
            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {totalCompleted}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Completed
                </Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={[styles.statValue, { color: theme.colors.accent }]}>
                  {averageCompletion}%
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Average
                </Text>
              </Card>
            </View>

            {/* Chart */}
            <Card style={styles.chartCard}>
              <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
                Daily Completions
              </Text>
              
              <View style={styles.chartContainer}>
                {/* Y-axis labels */}
                <View style={styles.yAxis}>
                  <Text style={[styles.yLabel, { color: theme.colors.textTertiary }]}>
                    {maxCompleted}
                  </Text>
                  <Text style={[styles.yLabel, { color: theme.colors.textTertiary }]}>
                    {Math.round(maxCompleted / 2)}
                  </Text>
                  <Text style={[styles.yLabel, { color: theme.colors.textTertiary }]}>
                    0
                  </Text>
                </View>
                
                {/* Bars */}
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.barsScroll}
                >
                  <View style={styles.barsContainer}>
                    {report.map((day, index) => {
                      const barHeight = day.total_habits > 0
                        ? (day.completed_habits / maxCompleted) * 120
                        : 0;
                      const dayNum = parseInt(format(parseISO(day.date), 'd'));
                      
                      return (
                        <View key={index} style={styles.barWrapper}>
                          <View
                            style={[
                              styles.bar,
                              {
                                height: Math.max(barHeight, day.completed_habits > 0 ? 4 : 0),
                                backgroundColor:
                                  day.percentage === 100
                                    ? theme.colors.success
                                    : day.percentage > 0
                                    ? theme.colors.primary
                                    : theme.colors.border,
                              },
                            ]}
                          />
                          <Text style={[styles.xLabel, { color: theme.colors.textTertiary }]}>
                            {dayNum % 5 === 1 || dayNum === getDaysInMonth(selectedDate) ? dayNum : ''}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            </Card>

            {/* Legend */}
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.success }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
                  100% completed
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.primary }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
                  Partially completed
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.sm,
    marginLeft: -Spacing.sm,
  },
  backIcon: {
    fontSize: 28,
  },
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  placeholder: {
    width: 40,
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  navButton: {
    padding: Spacing.md,
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    fontSize: 32,
    fontWeight: Typography.fontWeights.medium,
  },
  monthText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginHorizontal: Spacing.xl,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  statValue: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.bold,
  },
  statLabel: {
    fontSize: Typography.fontSizes.sm,
    marginTop: Spacing.xs,
  },
  chartCard: {
    marginBottom: Spacing.lg,
  },
  chartTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.lg,
  },
  chartContainer: {
    flexDirection: 'row',
    height: 160,
  },
  yAxis: {
    width: 30,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: Spacing.sm,
    paddingBottom: 20,
  },
  yLabel: {
    fontSize: Typography.fontSizes.xs,
  },
  barsScroll: {
    flex: 1,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 140,
    paddingBottom: 20,
  },
  barWrapper: {
    alignItems: 'center',
    width: Math.max(BAR_WIDTH, 8),
    marginHorizontal: 1,
  },
  bar: {
    width: Math.max(BAR_WIDTH - 2, 6),
    borderRadius: BorderRadius.xs,
    minHeight: 0,
  },
  xLabel: {
    fontSize: 8,
    marginTop: 4,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  legendText: {
    fontSize: Typography.fontSizes.sm,
  },
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  noDataIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  noDataText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Spacing.sm,
  },
  noDataSubtext: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
  },
});

