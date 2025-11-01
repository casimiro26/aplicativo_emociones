import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart3, TrendingUp, Calendar } from 'lucide-react-native';
import { StatisticCard } from '@/components/StatisticCard';
import { ProgressChart } from '@/components/ProgressChart';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { Emotion, emotionEmojis } from '@/types/detection';
import { supabase } from '@/lib/supabase';
import Animated, { FadeIn } from 'react-native-reanimated';

interface EmotionStats {
  emotion: Emotion;
  count: number;
  percentage: number;
}

interface AgeStats {
  averageAge: number;
  ageRange: string;
  ageGroups: {
    adolescente: number;
    joven: number;
    adulto: number;
    mayor: number;
  };
}

export default function StatisticsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalDetections, setTotalDetections] = useState(0);
  const [emotionStats, setEmotionStats] = useState<EmotionStats[]>([]);
  const [avgConfidence, setAvgConfidence] = useState(0);
  const [mostCommonEmotion, setMostCommonEmotion] = useState<Emotion>('neutral');
  const [genderDistribution, setGenderDistribution] = useState({
    masculino: 0,
    femenino: 0,
  });
  const [ageStats, setAgeStats] = useState<AgeStats>({
    averageAge: 0,
    ageRange: 'N/A',
    ageGroups: {
      adolescente: 0,
      joven: 0,
      adulto: 0,
      mayor: 0,
    },
  });

  // Función para categorizar la edad
  const getAgeCategory = (age: number) => {
    if (age < 18) return 'adolescente';
    if (age < 30) return 'joven';
    if (age < 50) return 'adulto';
    return 'mayor';
  };

  // Función para obtener el emoji de la categoría de edad
  const getAgeCategoryEmoji = (category: string) => {
    switch (category) {
      case 'adolescente': return '👦';
      case 'joven': return '👨';
      case 'adulto': return '🧔';
      case 'mayor': return '👴';
      default: return '👤';
    }
  };

  // Función para obtener el nombre de la categoría de edad
  const getAgeCategoryName = (category: string) => {
    switch (category) {
      case 'adolescente': return 'Adolescente';
      case 'joven': return 'Joven';
      case 'adulto': return 'Adulto';
      case 'mayor': return 'Mayor';
      default: return 'Desconocido';
    }
  };

  const fetchStatistics = async () => {
    try {
      const { data, error } = await supabase
        .from('detections')
        .select('emotion, confidence, gender, age');

      if (error) {
        console.error('Error fetching stats:', error);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (data && data.length > 0) {
        const total = data.length;
        setTotalDetections(total);

        const emotionCounts: Record<Emotion, number> = {
          feliz: 0,
          triste: 0,
          enojado: 0,
          sorprendido: 0,
          neutral: 0,
          miedo: 0,
        };

        let totalConfidence = 0;
        let genderMasc = 0;
        let genderFem = 0;
        let totalAge = 0;
        let minAge = Infinity;
        let maxAge = 0;
        const ageGroupCounts = {
          adolescente: 0,
          joven: 0,
          adulto: 0,
          mayor: 0,
        };

        data.forEach((item) => {
          emotionCounts[item.emotion as Emotion]++;
          totalConfidence += item.confidence || 0;
          
          if (item.gender === 'masculino') genderMasc++;
          else if (item.gender === 'femenino') genderFem++;
          
          // Procesar datos de edad
          if (item.age) {
            const age = item.age;
            totalAge += age;
            minAge = Math.min(minAge, age);
            maxAge = Math.max(maxAge, age);
            
            const category = getAgeCategory(age);
            ageGroupCounts[category]++;
          }
        });

        setAvgConfidence(Math.round(totalConfidence / total));
        setGenderDistribution({
          masculino: genderMasc,
          femenino: genderFem,
        });

        // Calcular estadísticas de edad
        const averageAge = Math.round(totalAge / total);
        const ageRange = minAge !== Infinity ? `${minAge}-${maxAge} años` : 'N/A';
        
        setAgeStats({
          averageAge,
          ageRange,
          ageGroups: ageGroupCounts,
        });

        const stats: EmotionStats[] = Object.entries(emotionCounts).map(
          ([emotion, count]) => ({
            emotion: emotion as Emotion,
            count,
            percentage: Math.round((count / total) * 100),
          })
        );

        const sorted = stats.sort((a, b) => b.count - a.count);
        setEmotionStats(sorted);
        setMostCommonEmotion(sorted[0].emotion);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatistics();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingAnimation />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#10b981"
            colors={['#10b981']}
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <BarChart3 size={28} color="#10b981" />
            <Text style={styles.title}>Estadísticas</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Resumen General</Text>

          <View style={styles.statsGrid}>
            <Animated.View
              entering={FadeIn.duration(300).delay(0)}
              style={styles.statCard}>
              <StatisticCard
                label="Total de Análisis"
                value={totalDetections}
                emoji="📊"
                colors={['#10b981', '#059669']}
              />
            </Animated.View>

            <Animated.View
              entering={FadeIn.duration(300).delay(100)}
              style={styles.statCard}>
              <StatisticCard
                label="Confianza Promedio"
                value={`${avgConfidence}%`}
                emoji="🎯"
                colors={['#f59e0b', '#d97706']}
              />
            </Animated.View>
          </View>

          <View style={styles.statsGrid}>
            <Animated.View
              entering={FadeIn.duration(300).delay(200)}
              style={styles.statCard}>
              <StatisticCard
                label="Emoción Más Común"
                value={mostCommonEmotion.charAt(0).toUpperCase() +
                  mostCommonEmotion.slice(1)}
                emoji={emotionEmojis[mostCommonEmotion]}
                colors={['#8b5cf6', '#7c3aed']}
              />
            </Animated.View>

            <Animated.View
              entering={FadeIn.duration(300).delay(300)}
              style={styles.statCard}>
              <StatisticCard
                label="Edad Promedio"
                value={`${ageStats.averageAge} años`}
                emoji="🎂"
                colors={['#06b6d4', '#0891b2']}
              />
            </Animated.View>
          </View>

          <Text style={styles.sectionTitle}>Distribución de Emociones</Text>
          <Animated.View
            entering={FadeIn.duration(400).delay(400)}>
            <ProgressChart data={emotionStats} />
          </Animated.View>

          <Text style={styles.sectionTitle}>Estadísticas de Edad</Text>
          <Animated.View
            entering={FadeIn.duration(400).delay(500)}
            style={styles.ageContainer}>
            <View style={styles.ageSummaryCard}>
              <Calendar size={24} color="#10b981" />
              <View style={styles.ageSummaryInfo}>
                <Text style={styles.ageSummaryLabel}>Rango de Edad Detectado</Text>
                <Text style={styles.ageSummaryValue}>{ageStats.ageRange}</Text>
              </View>
            </View>

            <View style={styles.ageGroupsContainer}>
              {Object.entries(ageStats.ageGroups).map(([category, count], index) => (
                <View key={category} style={styles.ageGroupCard}>
                  <Text style={styles.ageGroupEmoji}>
                    {getAgeCategoryEmoji(category)}
                  </Text>
                  <Text style={styles.ageGroupLabel}>
                    {getAgeCategoryName(category)}
                  </Text>
                  <Text style={styles.ageGroupCount}>{count}</Text>
                  <Text style={styles.ageGroupPercentage}>
                    {totalDetections > 0
                      ? Math.round((count / totalDetections) * 100)
                      : 0}%
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>

          <Text style={styles.sectionTitle}>Desglose por Género</Text>
          <Animated.View
            entering={FadeIn.duration(400).delay(600)}
            style={styles.genderContainer}>
            <View style={styles.genderCard}>
              <Text style={styles.genderEmoji}>👨</Text>
              <Text style={styles.genderLabel}>Masculino</Text>
              <Text style={styles.genderValue}>
                {genderDistribution.masculino}
              </Text>
              <Text style={styles.genderPercentage}>
                {totalDetections > 0
                  ? Math.round(
                      (genderDistribution.masculino / totalDetections) * 100
                    )
                  : 0}
                %
              </Text>
            </View>

            <View style={styles.genderCard}>
              <Text style={styles.genderEmoji}>👩</Text>
              <Text style={styles.genderLabel}>Femenino</Text>
              <Text style={styles.genderValue}>
                {genderDistribution.femenino}
              </Text>
              <Text style={styles.genderPercentage}>
                {totalDetections > 0
                  ? Math.round(
                      (genderDistribution.femenino / totalDetections) * 100
                    )
                  : 0}
                %
              </Text>
            </View>
          </Animated.View>

          <Text style={styles.sectionTitle}>Detalles por Emoción</Text>
          {emotionStats.map((stat, index) => (
            <Animated.View
              key={stat.emotion}
              entering={FadeIn.duration(300).delay(700 + index * 50)}>
              <View style={styles.emotionDetailCard}>
                <Text style={styles.emotionEmoji}>
                  {emotionEmojis[stat.emotion]}
                </Text>
                <View style={styles.emotionInfo}>
                  <Text style={styles.emotionName}>
                    {stat.emotion.charAt(0).toUpperCase() +
                      stat.emotion.slice(1)}
                  </Text>
                  <View style={styles.emotionBar}>
                    <View
                      style={[
                        styles.emotionBarFill,
                        { width: `${stat.percentage}%` },
                      ]}
                    />
                  </View>
                </View>
                <View style={styles.emotionStats}>
                  <Text style={styles.emotionCount}>{stat.count}</Text>
                  <Text style={styles.emotionPercent}>{stat.percentage}%</Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111827',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 12,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
    marginTop: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
  },
  ageContainer: {
    marginBottom: 24,
  },
  ageSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
    gap: 12,
  },
  ageSummaryInfo: {
    flex: 1,
  },
  ageSummaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 4,
  },
  ageSummaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10b981',
  },
  ageGroupsContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  ageGroupCard: {
    flex: 1,
    minWidth: '48%',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 8,
  },
  ageGroupEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  ageGroupLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 4,
    textAlign: 'center',
  },
  ageGroupCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 2,
  },
  ageGroupPercentage: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  genderCard: {
    flex: 1,
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  genderEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 4,
  },
  genderValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 2,
  },
  genderPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  emotionDetailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  emotionEmoji: {
    fontSize: 28,
  },
  emotionInfo: {
    flex: 1,
  },
  emotionName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  emotionBar: {
    height: 6,
    backgroundColor: '#374151',
    borderRadius: 3,
    overflow: 'hidden',
  },
  emotionBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 3,
  },
  emotionStats: {
    alignItems: 'flex-end',
  },
  emotionCount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  emotionPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
  },
});