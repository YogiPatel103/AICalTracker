import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { buildProvider } from '../services/nutritionService';
import LoadingSpinner from '../components/LoadingSpinner';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ScanPhotoScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { settings } = useApp();

  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = ImagePicker.useMediaLibraryPermissions();

  const [mode, setMode] = useState<'camera' | 'preview'>('camera');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const cameraRef = useRef<CameraView>(null);

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setCapturedUri(photo.uri);
        setMode('preview');
      }
    } catch {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickFromGallery = async () => {
    if (!mediaPermission?.granted) {
      const res = await requestMediaPermission();
      if (!res.granted) {
        Alert.alert('Permission needed', 'Please allow photo library access in Settings.');
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setCapturedUri(result.assets[0].uri);
      setMode('preview');
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!capturedUri) return;
    setIsAnalyzing(true);
    try {
      const provider = buildProvider(settings);
      const results = await provider.analyzePhoto(capturedUri);
      if (results.length === 0) {
        Alert.alert('No food detected', 'Could not identify food in this photo. Try a clearer image or use search instead.');
        return;
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('FoodResult', { foodItem: results[0], source: 'photo' });
    } catch (err) {
      Alert.alert('Analysis failed', 'Something went wrong. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [capturedUri, settings, navigation]);

  // ── Permission not determined yet ──────────────────────────────────────────
  if (!permission) {
    return <View style={styles.centered}><LoadingSpinner /></View>;
  }

  // ── Permission denied ──────────────────────────────────────────────────────
  if (!permission.granted) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="camera-outline" size={64} color={Colors.primaryLight} />
        <Text style={styles.permTitle}>Camera Access Needed</Text>
        <Text style={styles.permText}>
          AI Calorie Tracker needs camera access to scan your food.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.permBtn, styles.permBtnSecondary]} onPress={handlePickFromGallery}>
          <Ionicons name="images-outline" size={18} color={Colors.primary} />
          <Text style={[styles.permBtnText, { color: Colors.primary }]}>Pick from Gallery</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Preview mode ───────────────────────────────────────────────────────────
  if (mode === 'preview' && capturedUri) {
    return (
      <View style={styles.screen}>
        {isAnalyzing && <LoadingSpinner overlay message="AI is analyzing your food…" />}
        <Image source={{ uri: capturedUri }} style={styles.preview} resizeMode="cover" />
        <View style={[styles.previewActions, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Ready to analyze?</Text>
            <Text style={styles.previewSubtitle}>
              Our AI will identify the food and estimate nutrition info.
            </Text>
            <View style={styles.previewBadge}>
              <Ionicons name="sparkles" size={14} color={Colors.primary} />
              <Text style={styles.previewBadgeText}>
                {settings.nutritionProvider === 'demo' ? 'Demo AI' : 'AI Analysis'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.analyzeBtn}
              onPress={handleAnalyze}
              disabled={isAnalyzing}
            >
              <Ionicons name="nutrition" size={20} color="#fff" />
              <Text style={styles.analyzeBtnText}>Analyze Food</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.retakeBtn}
              onPress={() => { setCapturedUri(null); setMode('camera'); }}
            >
              <Text style={styles.retakeBtnText}>Retake Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ── Camera mode ────────────────────────────────────────────────────────────
  return (
    <View style={styles.screen}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back">
        {/* Viewfinder */}
        <View style={styles.viewfinder}>
          <View style={styles.vfCornerTL} />
          <View style={styles.vfCornerTR} />
          <View style={styles.vfCornerBL} />
          <View style={styles.vfCornerBR} />
        </View>
        <Text style={styles.hintText}>Point camera at your food</Text>
      </CameraView>

      {/* Controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <TouchableOpacity style={styles.galleryBtn} onPress={handlePickFromGallery}>
          <Ionicons name="images-outline" size={26} color="#fff" />
          <Text style={styles.galleryBtnText}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
          <View style={styles.captureBtnInner} />
        </TouchableOpacity>

        <View style={{ width: 72 }} />
      </View>
    </View>
  );
}

const CORNER_SIZE = 28;
const CORNER_THICKNESS = 3;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
    gap: Spacing.md,
  },

  permTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.text,
    textAlign: 'center',
  },
  permText: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightBase,
  },
  permBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    width: '100%',
    justifyContent: 'center',
  },
  permBtnSecondary: {
    backgroundColor: Colors.primaryBg,
  },
  permBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semiBold,
    color: '#fff',
  },

  // Viewfinder
  viewfinder: {
    position: 'absolute',
    top: '25%',
    left: '12%',
    right: '12%',
    aspectRatio: 1,
  },
  vfCornerTL: {
    position: 'absolute', top: 0, left: 0,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderColor: '#fff', borderTopLeftRadius: 4,
  },
  vfCornerTR: {
    position: 'absolute', top: 0, right: 0,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderColor: '#fff', borderTopRightRadius: 4,
  },
  vfCornerBL: {
    position: 'absolute', bottom: 0, left: 0,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderColor: '#fff', borderBottomLeftRadius: 4,
  },
  vfCornerBR: {
    position: 'absolute', bottom: 0, right: 0,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderColor: '#fff', borderBottomRightRadius: 4,
  },
  hintText: {
    position: 'absolute',
    bottom: '18%',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },

  // Controls bar
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  galleryBtn: { alignItems: 'center', width: 72 },
  galleryBtnText: { color: '#fff', fontSize: Typography.xs, marginTop: 4 },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  captureBtnInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#fff',
  },

  // Preview
  preview: {
    flex: 1,
  },
  previewActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.base,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadow.lg,
  },
  previewTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  previewSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: Typography.lineHeightBase,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryBg,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
  },
  previewBadgeText: {
    fontSize: Typography.xs,
    color: Colors.primaryDark,
    fontWeight: Typography.medium,
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    marginBottom: Spacing.sm,
  },
  analyzeBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semiBold,
    color: '#fff',
  },
  retakeBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  retakeBtnText: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
  },
});
