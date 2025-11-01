import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { History as HistoryIcon, Trash2, Search, X, Filter, Calendar } from 'lucide-react-native';
import { DetectionCard } from '@/components/DetectionCard';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { Detection, Emotion, Gender, emotionEmojis, genderEmojis } from '@/types/detection';
import { supabase } from '@/lib/supabase';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';

const { width: screenWidth } = Dimensions.get('window');

export default function HistoryScreen() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [filteredDetections, setFilteredDetections] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | null>(null);
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null);
  const [selectedAgeRange, setSelectedAgeRange] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilterType, setActiveFilterType] = useState<'emotion' | 'gender' | 'age' | null>(null);
  
  const emotions: Emotion[] = ['feliz', 'triste', 'enojado', 'sorprendido', 'neutral', 'miedo'];
  const genders: Gender[] = ['masculino', 'femenino'];
  const ageRanges = [
    { range: '15-25', label: '15-25', emoji: '👦' },
    { range: '26-35', label: '26-35', emoji: '👨' },
    { range: '36-45', label: '36-45', emoji: '🧔' },
    { range: '46+', label: '46+', emoji: '👴' }
  ];

  // Función para obtener el rango de edad basado en la edad numérica
  const getAgeRange = (age: number) => {
    if (age <= 25) return '15-25';
    if (age <= 35) return '26-35';
    if (age <= 45) return '36-45';
    return '46+';
  };

  const fetchDetections = async () => {
    try {
      const { data, error } = await supabase
        .from('detections')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching detections:', error);
        return;
      }

      if (data) {
        const formattedData: Detection[] = data.map((item) => ({
          id: item.id,
          emotion: item.emotion,
          gender: item.gender,
          age: item.age,
          confidence: item.confidence,
          timestamp: item.created_at,
        }));
        setDetections(formattedData);
        applyFilters(formattedData);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDetections();
  };

  const handleClearHistory = async () => {
    try {
      const { error } = await supabase.from('detections').delete().neq('id', '');

      if (error) {
        console.error('Error clearing history:', error);
        return;
      }

      setDetections([]);
      setFilteredDetections([]);
      clearAllFilters();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const applyFilters = (data: Detection[]) => {
    let filtered = data;

    if (selectedEmotion) {
      filtered = filtered.filter((d) => d.emotion === selectedEmotion);
    }

    if (selectedGender) {
      filtered = filtered.filter((d) => d.gender === selectedGender);
    }

    if (selectedAgeRange) {
      filtered = filtered.filter((d) => {
        if (!d.age) return false;
        const ageRange = getAgeRange(d.age);
        return ageRange === selectedAgeRange;
      });
    }

    if (searchText) {
      filtered = filtered.filter((d) =>
        d.emotion.toLowerCase().includes(searchText.toLowerCase()) ||
        d.gender.toLowerCase().includes(searchText.toLowerCase()) ||
        (d.age && d.age.toString().includes(searchText))
      );
    }

    setFilteredDetections(filtered);
  };

  const clearAllFilters = () => {
    setSelectedEmotion(null);
    setSelectedGender(null);
    setSelectedAgeRange(null);
    setSearchText('');
    setActiveFilterType(null);
  };

  const handleEmotionSelect = (emotion: Emotion) => {
    setSelectedEmotion(emotion);
    setSelectedGender(null);
    setSelectedAgeRange(null);
    setSearchText('');
    setActiveFilterType('emotion');
    setShowFilters(false);
  };

  const handleGenderSelect = (gender: Gender) => {
    setSelectedGender(gender);
    setSelectedEmotion(null);
    setSelectedAgeRange(null);
    setSearchText('');
    setActiveFilterType('gender');
    setShowFilters(false);
  };

  const handleAgeRangeSelect = (range: string) => {
    setSelectedAgeRange(range);
    setSelectedEmotion(null);
    setSelectedGender(null);
    setSearchText('');
    setActiveFilterType('age');
    setShowFilters(false);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedEmotion) count++;
    if (selectedGender) count++;
    if (selectedAgeRange) count++;
    if (searchText) count++;
    return count;
  };

  const getActiveFilterLabel = () => {
    if (selectedEmotion) {
      return `Emoción: ${selectedEmotion.charAt(0).toUpperCase() + selectedEmotion.slice(1)} ${emotionEmojis[selectedEmotion]}`;
    }
    if (selectedGender) {
      return `Género: ${selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)} ${genderEmojis[selectedGender]}`;
    }
    if (selectedAgeRange) {
      const ageRange = ageRanges.find(r => r.range === selectedAgeRange);
      return `Edad: ${ageRange?.label} ${ageRange?.emoji}`;
    }
    if (searchText) {
      return `Búsqueda: "${searchText}"`;
    }
    return null;
  };

  useEffect(() => {
    applyFilters(detections);
  }, [selectedEmotion, selectedGender, selectedAgeRange, searchText]);

  useEffect(() => {
    fetchDetections();

    const subscription = supabase
      .channel('detections_channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'detections',
        },
        () => {
          fetchDetections();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingAnimation />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <HistoryIcon size={28} color="#10b981" />
          <Text style={styles.title}>Historial</Text>
          {getActiveFiltersCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFiltersCount()}</Text>
            </View>
          )}
        </View>
        {detections.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearHistory}>
            <Trash2 size={20} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* Barra de búsqueda principal */}
      <Animated.View 
        entering={FadeIn.duration(400)}
        style={styles.searchSection}
      >
        <View style={styles.searchContainer}>
          <Search size={20} color="#9ca3af" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar emociones, género o edad..."
            placeholderTextColor="#6b7280"
            value={searchText}
            onChangeText={(text) => {
              setSearchText(text);
              if (text) {
                setSelectedEmotion(null);
                setSelectedGender(null);
                setSelectedAgeRange(null);
                setActiveFilterType('search');
              }
            }}
          />
          {searchText ? (
            <TouchableOpacity 
              onPress={() => setSearchText('')}
              style={styles.clearSearchButton}
            >
              <X size={18} color="#9ca3af" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              onPress={() => setShowFilters(!showFilters)}
              style={styles.filterToggle}
            >
              <Filter size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        {/* Indicador de filtro activo */}
        {getActiveFilterLabel() && (
          <Animated.View 
            entering={FadeIn.duration(300)}
            style={styles.activeFilterIndicator}
          >
            <Text style={styles.activeFilterText}>{getActiveFilterLabel()}</Text>
            <TouchableOpacity 
              onPress={clearAllFilters}
              style={styles.clearActiveFilter}
            >
              <X size={14} color="#ef4444" />
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>

      {/* Panel de filtros expandible */}
      {showFilters && (
        <Animated.View 
          entering={SlideInDown.duration(500)}
          style={styles.filtersPanel}
        >
          <View style={styles.filtersHeader}>
            <Text style={styles.filtersTitle}>Filtrar por</Text>
            <TouchableOpacity onPress={clearAllFilters}>
              <Text style={styles.clearFiltersText}>Limpiar todo</Text>
            </TouchableOpacity>
          </View>

          {/* Filtros de Emoción */}
          <View style={styles.filterCategory}>
            <Text style={styles.filterCategoryTitle}>Emociones</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
            >
              <View style={styles.filterRow}>
                {emotions.map((emotion) => (
                  <TouchableOpacity
                    key={emotion}
                    style={[
                      styles.emotionFilterChip,
                      selectedEmotion === emotion && styles.emotionFilterChipActive,
                    ]}
                    onPress={() => handleEmotionSelect(emotion)}>
                    <Text style={styles.filterChipEmoji}>{emotionEmojis[emotion]}</Text>
                    <Text style={[
                      styles.filterChipText,
                      selectedEmotion === emotion && styles.filterChipTextActive
                    ]}>
                      {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Filtros de Género */}
          <View style={styles.filterCategory}>
            <Text style={styles.filterCategoryTitle}>Género</Text>
            <View style={styles.filterRow}>
              {genders.map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.genderFilterChip,
                    selectedGender === gender && styles.genderFilterChipActive,
                  ]}
                  onPress={() => handleGenderSelect(gender)}>
                  <Text style={styles.filterChipEmoji}>{genderEmojis[gender]}</Text>
                  <Text style={[
                    styles.filterChipText,
                    selectedGender === gender && styles.filterChipTextActive
                  ]}>
                    {gender.charAt(0).toUpperCase() + gender.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Filtros de Edad */}
          <View style={styles.filterCategory}>
            <Text style={styles.filterCategoryTitle}>Rango de Edad</Text>
            <View style={styles.filterRow}>
              {ageRanges.map(({ range, label, emoji }) => (
                <TouchableOpacity
                  key={range}
                  style={[
                    styles.ageFilterChip,
                    selectedAgeRange === range && styles.ageFilterChipActive,
                  ]}
                  onPress={() => handleAgeRangeSelect(range)}>
                  <Text style={styles.filterChipEmoji}>{emoji}</Text>
                  <Text style={[
                    styles.filterChipText,
                    selectedAgeRange === range && styles.filterChipTextActive
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>
      )}

      {/* Estadísticas */}
      <Animated.View 
        entering={FadeIn.duration(600)}
        style={styles.statsContainer}
      >
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{detections.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{filteredDetections.length}</Text>
          <Text style={styles.statLabel}>Mostrados</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {detections.length > 0 
              ? Math.round(detections.reduce((sum, d) => sum + (d.age || 0), 0) / detections.length)
              : 0
            }
          </Text>
          <Text style={styles.statLabel}>Edad Prom.</Text>
        </View>
        <View style={styles.statCard}>
          <Calendar size={20} color="#10b981" />
          <Text style={styles.statLabel}>Edad</Text>
        </View>
      </Animated.View>

      {/* Lista de resultados */}
      {detections.length === 0 ? (
        <Animated.View 
          entering={FadeIn.duration(800)}
          style={styles.emptyContainer}
        >
          <HistoryIcon size={80} color="#374151" strokeWidth={1} />
          <Text style={styles.emptyTitle}>Sin Historial</Text>
          <Text style={styles.emptyText}>
            Realiza tu primer análisis para ver el historial aquí
          </Text>
        </Animated.View>
      ) : filteredDetections.length === 0 ? (
        <Animated.View 
          entering={FadeIn.duration(800)}
          style={styles.emptyContainer}
        >
          <Search size={80} color="#374151" strokeWidth={1} />
          <Text style={styles.emptyTitle}>Sin Resultados</Text>
          <Text style={styles.emptyText}>
            No hay detecciones que coincidan con los filtros aplicados
          </Text>
          <TouchableOpacity 
            style={styles.clearFiltersButton}
            onPress={clearAllFilters}
          >
            <Text style={styles.clearFiltersButtonText}>Mostrar Todo</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : (
        <FlatList
          data={filteredDetections}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeIn.delay(index * 100).duration(500)}
            >
              <DetectionCard
                emotion={item.emotion}
                gender={item.gender}
                age={item.age}
                confidence={item.confidence}
                timestamp={item.timestamp}
              />
            </Animated.View>
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#10b981"
              colors={['#10b981']}
            />
          }
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            getActiveFilterLabel() ? (
              <View style={styles.resultsHeader}>
                <Text style={styles.resultsCount}>
                  {filteredDetections.length} resultado{filteredDetections.length !== 1 ? 's' : ''} encontrado{filteredDetections.length !== 1 ? 's' : ''}
                </Text>
              </View>
            ) : null
          }
        />
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginLeft: 12,
  },
  filterBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ef4444',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  clearButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  searchSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#374151',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    padding: 0,
  },
  clearSearchButton: {
    padding: 4,
  },
  filterToggle: {
    padding: 4,
  },
  activeFilterIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  activeFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
    flex: 1,
  },
  clearActiveFilter: {
    padding: 4,
  },
  filtersPanel: {
    backgroundColor: '#1f2937',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#374151',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  filtersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filtersTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  clearFiltersText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  filterCategory: {
    marginBottom: 24,
  },
  filterCategoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterScroll: {
    maxHeight: 60,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  emotionFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  emotionFilterChipActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10b981',
  },
  genderFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
    minWidth: 100,
  },
  genderFilterChipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3b82f6',
  },
  ageFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
    minWidth: 70,
  },
  ageFilterChipActive: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderColor: '#a855f7',
  },
  filterChipEmoji: {
    fontSize: 16,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#d1d5db',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1f2937',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
    gap: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#10b981',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9ca3af',
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    marginBottom: 8,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 22,
  },
  clearFiltersButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  clearFiltersButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});