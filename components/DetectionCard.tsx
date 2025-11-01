import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Emotion,
  Gender,
  emotionColors,
  emotionEmojis,
  genderEmojis,
} from '@/types/detection';

interface DetectionCardProps {
  emotion: Emotion;
  gender: Gender;
  confidence: number;
  timestamp: string;
}

export function DetectionCard({
  emotion,
  gender,
  confidence,
  timestamp,
}: DetectionCardProps) {
  const colors = emotionColors[emotion];
  const date = new Date(timestamp);
  const formattedDate = date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}>
        <View style={styles.content}>
          <View style={styles.leftSection}>
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{emotionEmojis[emotion]}</Text>
              <Text style={styles.genderEmoji}>{genderEmojis[gender]}</Text>
            </View>
          </View>

          <View style={styles.middleSection}>
            <Text style={styles.emotionText}>
              {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
            </Text>
            <Text style={styles.genderText}>
              {gender.charAt(0).toUpperCase() + gender.slice(1)}
            </Text>
            <View style={styles.confidenceContainer}>
              <View style={styles.confidenceBar}>
                <View
                  style={[
                    styles.confidenceFill,
                    { width: `${confidence}%` },
                  ]}
                />
              </View>
              <Text style={styles.confidenceText}>{confidence}%</Text>
            </View>
          </View>

          <View style={styles.rightSection}>
            <Text style={styles.dateText}>{formattedDate}</Text>
            <Text style={styles.timeText}>{formattedTime}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  gradient: {
    padding: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSection: {
    marginRight: 16,
  },
  emojiContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 36,
  },
  genderEmoji: {
    fontSize: 20,
    marginLeft: 4,
  },
  middleSection: {
    flex: 1,
  },
  emotionText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confidenceBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    minWidth: 36,
  },
  rightSection: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 2,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
  },
});
