import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { emotionEmojis } from '@/types/detection';

interface StatisticCardProps {
  label: string;
  value: string | number;
  emoji?: string;
  colors?: string[];
  trend?: number;
}

export function StatisticCard({
  label,
  value,
  emoji,
  colors = ['#10b981', '#059669'],
  trend,
}: StatisticCardProps) {
  return (
    <LinearGradient
      colors={colors as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}>
      <View style={styles.content}>
        <View style={styles.topRow}>
          {emoji && <Text style={styles.emoji}>{emoji}</Text>}
          <Text style={styles.value}>{value}</Text>
        </View>
        <Text style={styles.label}>{label}</Text>
        {trend !== undefined && (
          <Text style={[styles.trend, trend > 0 && styles.trendPositive]}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs semana pasada
          </Text>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  content: {
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 32,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  trend: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  trendPositive: {
    color: 'rgba(255,255,255,0.9)',
  },
});
