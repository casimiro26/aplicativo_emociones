import { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  interpolate,
  useDerivedValue,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Emotion,
  Gender,
  emotionColors,
  emotionEmojis,
  genderEmojis,
} from '@/types/detection';

const { width: screenWidth } = Dimensions.get('window');

interface AnimatedResultProps {
  emotion: Emotion;
  gender: Gender;
  age: number;
  confidence: number;
}

export function AnimatedResult({
  emotion,
  gender,
  age,
  confidence,
}: AnimatedResultProps) {
  // Valores animados
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotateY = useSharedValue(-90);
  const slideUp = useSharedValue(50);
  const emojiScale = useSharedValue(0);
  const progress = useSharedValue(0);
  const pulse = useSharedValue(1);
  const detailsOpacity = useSharedValue(0);

  // Colores para el gradiente
  const colors = emotionColors[emotion];

  // Función para obtener el emoji de edad
  const getAgeEmoji = (age: number) => {
    if (age < 20) return '👦';
    if (age < 30) return '👨';
    if (age < 50) return '🧔';
    return '👴';
  };

  // Función para obtener la categoría de edad
  const getAgeCategory = (age: number) => {
    if (age < 18) return 'Adolescente';
    if (age < 30) return 'Joven';
    if (age < 50) return 'Adulto';
    return 'Mayor';
  };

  useEffect(() => {
    // Resetear valores
    scale.value = 0;
    opacity.value = 0;
    rotateY.value = -90;
    slideUp.value = 50;
    emojiScale.value = 0;
    progress.value = 0;
    pulse.value = 1;
    detailsOpacity.value = 0;

    // Secuencia de animaciones
    const animationSequence = async () => {
      // Animación de entrada principal
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withSpring(1, {
        damping: 12,
        stiffness: 100,
      });
      rotateY.value = withTiming(0, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });

      // Deslizamiento hacia arriba
      slideUp.value = withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.back(1.5)),
      });

      // Animación del emoji con delay
      emojiScale.value = withDelay(
        200,
        withSequence(
          withSpring(1.3, { damping: 8, stiffness: 150 }),
          withSpring(1, { damping: 10, stiffness: 200 })
        )
      );

      // Animación de la barra de progreso
      progress.value = withDelay(
        400,
        withTiming(confidence, {
          duration: 1500,
          easing: Easing.out(Easing.cubic),
        })
      );

      // Animación de los detalles (edad y género)
      detailsOpacity.value = withDelay(
        600,
        withTiming(1, {
          duration: 800,
          easing: Easing.out(Easing.cubic),
        })
      );

      // Animación de pulso continua para el emoji
      pulse.value = withDelay(
        800,
        withSequence(
          withTiming(1.1, { duration: 800 }),
          withTiming(1, { duration: 800 })
        )
      );
    };

    animationSequence();
  }, [emotion, gender, age, confidence]);

  // Estilos animados
  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotateY: `${rotateY.value}deg` },
      { translateY: slideUp.value },
    ],
    opacity: opacity.value,
  }));

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: emojiScale.value },
      { scale: pulse.value },
    ],
  }));

  const genderEmojiStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: emojiScale.value * 0.8 },
    ],
    opacity: interpolate(emojiScale.value, [0, 1], [0, 1]),
  }));

  const ageEmojiStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: emojiScale.value * 0.7 },
    ],
    opacity: interpolate(emojiScale.value, [0, 1], [0, 1]),
  }));

  const detailsStyle = useAnimatedStyle(() => ({
    opacity: detailsOpacity.value,
    transform: [
      { translateY: interpolate(detailsOpacity.value, [0, 1], [20, 0]) },
    ],
  }));

  const confidenceBarStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const confidenceTextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 100], [0, 1]),
    transform: [
      { scale: interpolate(progress.value, [0, 100], [0.8, 1]) },
    ],
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <LinearGradient
        colors={colors.gradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}>
        
        {/* Efecto de brillo en el fondo */}
        <View style={styles.glowEffect} />
        
        <View style={styles.content}>
          {/* Encabezado con emojis */}
          <View style={styles.header}>
            <Animated.Text style={[styles.emoji, emojiStyle]}>
              {emotionEmojis[emotion]}
            </Animated.Text>
            <Animated.Text style={[styles.genderEmoji, genderEmojiStyle]}>
              {genderEmojis[gender]}
            </Animated.Text>
            <Animated.Text style={[styles.ageEmoji, ageEmojiStyle]}>
              {getAgeEmoji(age)}
            </Animated.Text>
          </View>

          {/* Texto de la emoción */}
          <Text style={[styles.emotionText, { color: colors.text }]}>
            {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
          </Text>

          {/* Detalles animados - Edad y Género */}
          <Animated.View style={[styles.detailsContainer, detailsStyle]}>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Género</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </Text>
              </View>
              
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Edad</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {age} años
                </Text>
                <Text style={styles.ageCategory}>
                  {getAgeCategory(age)}
                </Text>
              </View>
            </View>

            {/* Información adicional */}
            <View style={styles.additionalInfo}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Categoría de Edad</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {getAgeCategory(age)}
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Nivel de Confianza</Text>
                <Animated.Text 
                  style={[styles.confidenceValue, confidenceTextStyle]}
                >
                  {confidence}%
                </Animated.Text>
              </View>
            </View>

            {/* Barra de confianza animada */}
            <View style={styles.confidenceBarContainer}>
              <View style={styles.confidenceBarBg}>
                <Animated.View
                  style={[
                    styles.confidenceBarFill,
                    confidenceBarStyle,
                    { backgroundColor: colors.text }
                  ]}
                />
              </View>
              <View style={styles.confidenceLabels}>
                <Text style={styles.confidenceLabel}>0%</Text>
                <Text style={styles.confidenceLabel}>100%</Text>
              </View>
            </View>
          </Animated.View>

          {/* Indicador de estado */}
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: colors.text }]} />
            <Text style={styles.statusText}>
              Análisis completado • {age} años • {gender}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: Math.min(screenWidth * 0.9, 400),
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    marginHorizontal: 20,
  },
  gradient: {
    padding: 28,
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  content: {
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 12,
  },
  emoji: {
    fontSize: 64,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  genderEmoji: {
    fontSize: 40,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  ageEmoji: {
    fontSize: 36,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  emotionText: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 24,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  detailsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    backdropFilter: 'blur(10px)',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 2,
  },
  ageCategory: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  additionalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  confidenceValue: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  confidenceBarContainer: {
    width: '100%',
    gap: 8,
  },
  confidenceBarBg: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  confidenceBarFill: {
    height: '100%',
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  confidenceLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  confidenceLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
});