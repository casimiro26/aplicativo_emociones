import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Emotion, Gender, emotionEmojis, genderEmojis } from '@/types/detection';

interface SimpleAnimatedResultProps {
  emotion: Emotion;
  gender: Gender;
  confidence: number;
}

export function SimpleAnimatedResult({ emotion, gender, confidence }: SimpleAnimatedResultProps) {
  return (
    <View style={styles.container}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>
          {emotionEmojis[emotion]} {genderEmojis[gender]}
        </Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.emotionText}>
          {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
        </Text>
        <Text style={styles.genderText}>
          {gender.charAt(0).toUpperCase() + gender.slice(1)}
        </Text>
        <Text style={styles.confidenceText}>
          {confidence}% de confianza
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1f2937',
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: '#10b981',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  emojiContainer: {
    marginBottom: 16,
  },
  emoji: {
    fontSize: 64,
  },
  details: {
    alignItems: 'center',
  },
  emotionText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 4,
  },
  genderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9ca3af',
  },
});