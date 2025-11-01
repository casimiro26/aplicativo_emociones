// app/(tabs)/index.tsx
import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Animated,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, SwitchCamera, Sparkles, ScanFace } from 'lucide-react-native';
import { AnimatedResult } from '@/components/AnimatedResult';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { Emotion, Gender, AgeRange, SkinTone, SkinQuality } from '@/types/detection';
import { supabase } from '@/lib/supabase';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function DetectorScreen() {
  const [facing, setFacing] = useState<CameraType>('front');
  const [permission, requestPermission] = useCameraPermissions();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    emotion: Emotion;
    gender: Gender;
    age: number; // Cambiado de AgeRange a number para edad específica
    skinTone: SkinTone;
    skinQuality: SkinQuality;
    confidence: number;
  } | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const cameraRef = useRef<CameraView>(null);
  const resultTimeoutRef = useRef<NodeJS.Timeout>();

  const emotions: Emotion[] = [
    'feliz',
    'triste',
    'enojado',
    'sorprendido',
    'neutral',
    'miedo',
  ];
  const genders: Gender[] = ['masculino', 'femenino'];
  const skinTones: SkinTone[] = ['muy_claro', 'claro', 'medio', 'oscuro', 'muy_oscuro'];
  const skinQualities: SkinQuality[] = ['excelente', 'buena', 'normal', 'mejorable'];

  // Efecto para limpiar el timeout cuando el componente se desmonte
  useEffect(() => {
    return () => {
      if (resultTimeoutRef.current) {
        clearTimeout(resultTimeoutRef.current);
      }
    };
  }, []);

  // Efecto para desaparecer el resultado después de 7 segundos
  useEffect(() => {
    if (result) {
      // Limpiar timeout anterior si existe
      if (resultTimeoutRef.current) {
        clearTimeout(resultTimeoutRef.current);
      }
      
      // Establecer nuevo timeout para desaparecer después de 7 segundos
      resultTimeoutRef.current = setTimeout(() => {
        setResult(null);
      }, 7000);
    }

    return () => {
      if (resultTimeoutRef.current) {
        clearTimeout(resultTimeoutRef.current);
      }
    };
  }, [result]);

  const simulateDetection = async () => {
    setIsAnalyzing(true);
    setResult(null);
    setAnalysisProgress(0);

    // Limpiar timeout anterior si existe
    if (resultTimeoutRef.current) {
      clearTimeout(resultTimeoutRef.current);
    }

    // Simular progreso de análisis
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    await new Promise((resolve) => setTimeout(resolve, 2500));

    clearInterval(progressInterval);
    setAnalysisProgress(100);

    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomGender = genders[Math.floor(Math.random() * genders.length)];
    // Generar edad específica entre 15 y 75 años
    const randomAge = Math.floor(Math.random() * 60) + 15;
    const randomSkinTone = skinTones[Math.floor(Math.random() * skinTones.length)];
    const randomSkinQuality = skinQualities[Math.floor(Math.random() * skinQualities.length)];
    const randomConfidence = Math.floor(Math.random() * 20) + 80;

    const detectionResult = {
      emotion: randomEmotion,
      gender: randomGender,
      age: randomAge,
      skinTone: randomSkinTone,
      skinQuality: randomSkinQuality,
      confidence: randomConfidence,
    };

    setResult(detectionResult);
    setIsAnalyzing(false);
    setAnalysisProgress(0);

    try {
      await supabase.from('detections').insert({
        emotion: randomEmotion,
        gender: randomGender,
        age: randomAge,
        skin_tone: randomSkinTone,
        skin_quality: randomSkinQuality,
        confidence: randomConfidence,
      });
    } catch (error) {
      console.error('Error saving detection:', error);
    }
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  if (!permission) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingAnimation />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <ScrollView 
          contentContainerStyle={styles.permissionScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.permissionContent}>
            <View style={styles.permissionIconContainer}>
              <Camera size={screenWidth * 0.2} color="#10b981" strokeWidth={1.5} />
            </View>
            <Text style={styles.permissionTitle}>
              Permiso de Cámara Requerido
            </Text>
            <Text style={styles.permissionText}>
              Necesitamos acceso a tu cámara para analizar emociones, género, edad y características de la piel de manera precisa.
            </Text>
            <View style={styles.permissionFeatures}>
              <View style={styles.featureItem}>
                <Sparkles size={20} color="#10b981" />
                <Text style={styles.featureText}>Detección en tiempo real</Text>
              </View>
              <View style={styles.featureItem}>
                <ScanFace size={20} color="#10b981" />
                <Text style={styles.featureText}>Análisis de emociones y edad específica</Text>
              </View>
              <View style={styles.featureItem}>
                <SwitchCamera size={20} color="#10b981" />
                <Text style={styles.featureText}>Evaluación de género y piel</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={requestPermission}>
              <Text style={styles.permissionButtonText}>Conceder Permiso</Text>
            </TouchableOpacity>
            <Text style={styles.permissionNote}>
              Tu privacidad es importante. No almacenamos imágenes, solo los resultados del análisis.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.logoContainer}>
            <Sparkles size={28} color="#10b981" />
          </View>
          <View style={styles.titleTextContainer}>
            <Text style={styles.title}>Detector Avanzado</Text>
            <Text style={styles.subtitle}>
              {result ? 'Análisis completado' : isAnalyzing ? 'Analizando...' : 'Enfoca un rostro para comenzar'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.cameraSection}>
          <View style={styles.cameraContainer}>
            <CameraView 
              ref={cameraRef} 
              style={styles.camera} 
              facing={facing}
            >
              <View style={styles.cameraOverlay}>
                <View style={styles.scanFrameContainer}>
                  <View style={styles.scanFrame} />
                  <View style={styles.scanFrameGlow} />
                </View>
                <View style={styles.scanInstructions}>
                  <ScanFace size={20} color="#fff" />
                  <Text style={styles.scanInstructionsText}>
                    Coloca el rostro dentro del círculo
                  </Text>
                </View>
              </View>
            </CameraView>

            <TouchableOpacity
              style={styles.flipButton}
              onPress={toggleCameraFacing}>
              <SwitchCamera size={22} color="#fff" />
            </TouchableOpacity>

            <View style={styles.cameraStats}>
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeText}>
                  {facing === 'front' ? 'Frontal' : 'Trasera'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Área de resultados */}
        <View style={styles.resultSection}>
          {isAnalyzing && (
            <View style={styles.analyzingContainer}>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${analysisProgress}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {Math.min(100, Math.round(analysisProgress))}%
                </Text>
              </View>
              <View style={styles.analyzingSteps}>
                <Text style={styles.analyzingStep}>
                  🔍 Detectando rostro...
                </Text>
                <Text style={styles.analyzingStep}>
                  📊 Analizando emociones...
                </Text>
                <Text style={styles.analyzingStep}>
                  🎯 Calculando edad exacta...
                </Text>
                <Text style={styles.analyzingStep}>
                  ✨ Evaluando género y piel...
                </Text>
              </View>
            </View>
          )}

          {result && !isAnalyzing && (
            <View style={styles.resultWrapper}>
              <AnimatedResult
                emotion={result.emotion}
                gender={result.gender}
                age={result.age}
                skinTone={result.skinTone}
                skinQuality={result.skinQuality}
                confidence={result.confidence}
              />
            </View>
          )}

          {!isAnalyzing && !result && (
            <View style={styles.instructionsContainer}>
              <View style={styles.instructionsIcon}>
                <Sparkles size={40} color="#6b7280" />
              </View>
              <Text style={styles.instructionsTitle}>
                Listo para Analizar
              </Text>
              <Text style={styles.instructionsSubtitle}>
                Detectaremos emociones, edad exacta, género y características de la piel
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Sección del botón */}
      <View style={styles.bottomSection}>
        <View style={styles.captureContainer}>
          <TouchableOpacity
            style={[
              styles.captureButton,
              isAnalyzing && styles.captureButtonDisabled,
            ]}
            onPress={simulateDetection}
            disabled={isAnalyzing}>
            <View style={styles.captureButtonInner}>
              {isAnalyzing ? (
                <View style={styles.loadingSpinner} />
              ) : (
                <Sparkles size={32} color="#fff" />
              )}
            </View>
            <View style={styles.captureButtonGlow} />
          </TouchableOpacity>
          
          {/* Texto al lado del botón */}
          <View style={styles.captureTextContainer}>
            <Text style={styles.captureText}>
              {isAnalyzing ? 'Analizando...' : 'Iniciar Análisis'}
            </Text>
            {!isAnalyzing && !result && (
              <Text style={styles.captureSubtext}>
                Detectaremos emociones, edad exacta, género y piel
              </Text>
            )}
          </View>
        </View>
      </View>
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
  permissionContainer: {
    flex: 1,
    backgroundColor: '#111827',
  },
  permissionScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  permissionContent: {
    paddingHorizontal: 32,
    paddingVertical: 40,
    alignItems: 'center',
  },
  permissionIconContainer: {
    padding: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 40,
    marginBottom: 32,
  },
  permissionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 34,
  },
  permissionText: {
    fontSize: 16,
    color: '#d1d5db',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  permissionFeatures: {
    width: '100%',
    marginBottom: 32,
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
  },
  permissionButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  permissionButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  permissionNote: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 16,
  },
  header: {
    paddingTop: screenHeight * 0.02,
    paddingBottom: screenHeight * 0.01,
    paddingHorizontal: 24,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    padding: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 12,
  },
  titleTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cameraSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    flex: 1,
    maxHeight: screenHeight * 0.5,
  },
  cameraContainer: {
    width: Math.min(screenWidth * 0.9, 400),
    aspectRatio: 3 / 4,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  scanFrameContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: Math.min(screenWidth * 0.6, 280),
    aspectRatio: 1,
    borderWidth: 4,
    borderColor: '#10b981',
    borderRadius: Math.min(screenWidth * 0.6, 280) / 2,
    borderStyle: 'dashed',
  },
  scanFrameGlow: {
    position: 'absolute',
    width: Math.min(screenWidth * 0.65, 300),
    aspectRatio: 1,
    borderRadius: Math.min(screenWidth * 0.65, 300) / 2,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  scanInstructions: {
    position: 'absolute',
    bottom: -60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scanInstructionsText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  flipButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cameraStats: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  statBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statBadgeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  resultSection: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 20,
    minHeight: screenHeight * 0.25,
    maxHeight: screenHeight * 0.35,
  },
  analyzingContainer: {
    alignItems: 'center',
    gap: 24,
    width: '100%',
    maxWidth: 400,
  },
  progressContainer: {
    width: '100%',
    gap: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
    textAlign: 'center',
  },
  analyzingSteps: {
    gap: 12,
    width: '100%',
  },
  analyzingStep: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    fontWeight: '500',
  },
  resultWrapper: {
    width: '100%',
    maxWidth: 400,
  },
  instructionsContainer: {
    alignItems: 'center',
    padding: 20,
    gap: 8,
  },
  instructionsIcon: {
    padding: 16,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    borderRadius: 24,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  instructionsSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
  },
  bottomSection: {
    paddingBottom: Math.max(30, screenHeight * 0.03),
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  captureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
    position: 'relative',
  },
  captureButtonDisabled: {
    backgroundColor: '#6b7280',
    shadowColor: '#6b7280',
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonGlow: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(16, 185, 129, 0.3)',
    zIndex: -1,
  },
  captureTextContainer: {
    flex: 1,
    maxWidth: 200,
  },
  captureText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  captureSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
    lineHeight: 16,
  },
  loadingSpinner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
    borderTopColor: 'transparent',
  },
});