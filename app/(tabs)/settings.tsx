import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Settings as SettingsIcon,
  Trash2,
  Download,
  Info,
  ChevronRight,
  User,
} from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import Animated, { FadeIn } from 'react-native-reanimated';

export default function SettingsScreen() {
  const [detectionCount, setDetectionCount] = useState(0);
  const [ageStats, setAgeStats] = useState({
    averageAge: 0,
    minAge: 0,
    maxAge: 0,
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetectionData();
  }, []);

  const fetchDetectionData = async () => {
    try {
      // Obtener conteo total de detecciones
      const { count, error: countError } = await supabase
        .from('detections')
        .select('id', { count: 'exact', head: true });

      if (countError) {
        console.error('Error:', countError);
        return;
      }

      setDetectionCount(count || 0);

      // Obtener estadísticas de edad
      const { data: ageData, error: ageError } = await supabase
        .from('detections')
        .select('age');

      if (ageError) {
        console.error('Error:', ageError);
        return;
      }

      if (ageData && ageData.length > 0) {
        const ages = ageData.map(item => item.age).filter(age => age > 0);
        if (ages.length > 0) {
          const average = Math.round(ages.reduce((a, b) => a + b, 0) / ages.length);
          const min = Math.min(...ages);
          const max = Math.max(...ages);
          
          setAgeStats({
            averageAge: average,
            minAge: min,
            maxAge: max,
          });
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Limpiar Todo',
      'Estás a punto de eliminar todos los datos. Esta acción no se puede deshacer.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('detections')
                .delete()
                .neq('id', '');

              if (error) {
                Alert.alert('Error', 'No se pudieron eliminar los datos');
                return;
              }

              setDetectionCount(0);
              setAgeStats({ averageAge: 0, minAge: 0, maxAge: 0 });
              Alert.alert('Éxito', 'Todos los datos han sido eliminados');
            } catch (error) {
              Alert.alert('Error', 'Algo salió mal');
            }
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const { data, error } = await supabase
        .from('detections')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        Alert.alert('Error', 'No se pudieron exportar los datos');
        return;
      }

      const csvContent = generateCSV(data);
      Alert.alert('Éxito', 'Datos listos para exportar. Copia el contenido.');
    } catch (error) {
      Alert.alert('Error', 'Algo salió mal');
    }
  };

  const generateCSV = (data: any[]) => {
    if (data.length === 0) return '';

    const headers = ['Emoción', 'Género', 'Edad', 'Confianza', 'Fecha'];
    const rows = data.map((item) => [
      item.emotion,
      item.gender,
      item.age,
      item.confidence,
      new Date(item.created_at).toLocaleString('es-ES'),
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <SettingsIcon size={28} color="#10b981" />
            <Text style={styles.title}>Ajustes</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Información</Text>

          <Animated.View
            entering={FadeIn.duration(300)}
            style={styles.infoCard}>
            <View style={styles.infoContent}>
              <View style={styles.infoHeader}>
                <Info size={24} color="#10b981" />
                <Text style={styles.infoTitle}>Estadísticas Generales</Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.infoLabel}>Total de Análisis:</Text>
                <Text style={styles.infoValue}>{detectionCount}</Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.infoLabel}>Versión de la App:</Text>
                <Text style={styles.infoValue}>1.0.0</Text>
              </View>
            </View>
          </Animated.View>

          {/* Nueva tarjeta de estadísticas de edad */}
          <Animated.View
            entering={FadeIn.duration(300).delay(50)}
            style={styles.infoCard}>
            <View style={styles.infoContent}>
              <View style={styles.infoHeader}>
                <User size={24} color="#10b981" />
                <Text style={styles.infoTitle}>Estadísticas de Edad</Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.infoLabel}>Edad Promedio:</Text>
                <Text style={styles.infoValue}>
                  {ageStats.averageAge > 0 ? `${ageStats.averageAge} años` : 'N/A'}
                </Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.infoLabel}>Edad Mínima Detectada:</Text>
                <Text style={styles.infoValue}>
                  {ageStats.minAge > 0 ? `${ageStats.minAge} años` : 'N/A'}
                </Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.infoLabel}>Edad Máxima Detectada:</Text>
                <Text style={styles.infoValue}>
                  {ageStats.maxAge > 0 ? `${ageStats.maxAge} años` : 'N/A'}
                </Text>
              </View>
            </View>
          </Animated.View>

          <Text style={styles.sectionTitle}>Preferencias</Text>

          <Animated.View
            entering={FadeIn.duration(300).delay(100)}
            style={styles.settingCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Notificaciones</Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#4b5563', true: '#10b981' }}
                thumbColor={notificationsEnabled ? '#fff' : '#d1d5db'}
              />
            </View>
          </Animated.View>

          <Animated.View
            entering={FadeIn.duration(300).delay(150)}
            style={styles.settingCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Vibración</Text>
              <Switch
                value={vibrationEnabled}
                onValueChange={setVibrationEnabled}
                trackColor={{ false: '#4b5563', true: '#10b981' }}
                thumbColor={vibrationEnabled ? '#fff' : '#d1d5db'}
              />
            </View>
          </Animated.View>

          <Text style={styles.sectionTitle}>Datos</Text>

          <Animated.View
            entering={FadeIn.duration(300).delay(200)}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleExportData}>
              <View style={styles.actionContent}>
                <Download size={24} color="#10b981" />
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Exportar Datos</Text>
                  <Text style={styles.actionDescription}>
                    Descarga todos tus datos en formato CSV (incluye edad)
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color="#6b7280" />
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            entering={FadeIn.duration(300).delay(250)}>
            <TouchableOpacity
              style={[styles.actionButton, styles.dangerButton]}
              onPress={handleClearAllData}>
              <View style={styles.actionContent}>
                <Trash2 size={24} color="#ef4444" />
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Limpiar Todo</Text>
                  <Text style={styles.actionDescription}>
                    Elimina todos los datos almacenados
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color="#6b7280" />
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>
              Detector de Emociones, Género y Edad v1.0
            </Text>
            <Text style={styles.footerSubtext}>
              Potenciado por Supabase y Reanimated
            </Text>
          </View>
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
  infoCard: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 16,
  },
  infoContent: {
    gap: 12,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  infoDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10b981',
  },
  settingCard: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  actionButton: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dangerButton: {
    borderColor: '#7f1d1d',
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9ca3af',
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
});