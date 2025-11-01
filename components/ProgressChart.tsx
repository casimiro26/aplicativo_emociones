import { View, Text, StyleSheet } from 'react-native';
import { Emotion, emotionEmojis, emotionColors } from '@/types/detection';

interface ProgressChartProps {
  data: {
    emotion: Emotion;
    count: number;
    percentage: number;
  }[];
}

export function ProgressChart({ data }: ProgressChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <View style={styles.container}>
      {data.map((item, index) => {
        const colors = emotionColors[item.emotion];
        const barHeight = (item.count / maxCount) * 100;

        return (
          <View key={index} style={styles.chartItem}>
            <View style={styles.chartBar}>
              <View
                style={[
                  styles.barFill,
                  {
                    height: `${barHeight}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
            <View style={styles.chartInfo}>
              <Text style={styles.emoji}>{emotionEmojis[item.emotion]}</Text>
              <Text style={styles.label}>
                {item.emotion.charAt(0).toUpperCase() + item.emotion.slice(1)}
              </Text>
              <Text style={styles.value}>{item.count}</Text>
              <Text style={styles.percentage}>{item.percentage}%</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 180,
    paddingHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: '#1f2937',
    borderRadius: 16,
  },
  chartItem: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  chartBar: {
    width: 32,
    height: 120,
    backgroundColor: '#374151',
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  barFill: {
    width: '100%',
  },
  chartInfo: {
    alignItems: 'center',
    width: '100%',
  },
  emoji: {
    fontSize: 20,
    marginBottom: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  percentage: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 2,
  },
});
