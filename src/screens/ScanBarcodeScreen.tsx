import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Vibration,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { lookupBarcodeWithFallback } from '../services/nutritionService';
import LoadingSpinner from '../components/LoadingSpinner';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const SCAN_COOLDOWN_MS = 2500;

export default function ScanBarcodeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { settings } = useApp();

  const [permission, requestPermission] = useCameraPermissions();
  const [isLooking, setIsLooking] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const lastScanTime = useRef<number>(0);

  useFocusEffect(
    useCallback(() => {
      setIsActive(true);
      setLastScanned(null);
      setScannedCode(null);
      setIsLooking(false);
      return () => setIsActive(false);
    }, []),
  );

  const handleBarcode = useCallback(
    async ({ data }: { data: string }) => {
      if (!isActive || isLooking) return;

      const now = Date.now();
      if (data === lastScanned && now - lastScanTime.current < SCAN_COOLDOWN_MS) return;

      lastScanTime.current = now;
      setLastScanned(data);
      setScannedCode(data);
      setIsLooking(true);

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      try {
        const item = await lookupBarcodeWithFallback(data, settings);
        if (!item) {
          Alert.alert(
            'Product not found',
            `Barcode ${data} was not found in the database. Try scanning another product or search manually.`,
            [
              { text: 'Try Again', onPress: () => { setIsLooking(false); setLastScanned(null); } },
              { text: 'Cancel', onPress: () => navigation.goBack(), style: 'cancel' },
            ],
          );
          return;
        }
        navigation.replace('FoodResult', { foodItem: item, source: 'barcode' });
      } catch {
        Alert.alert('Error', 'Failed to look up barcode. Please try again.');
        setIsLooking(false);
        setLastScanned(null);
      }
    },
    [isActive, isLooking, lastScanned, settings, navigation],
  );

  if (!permission) return <View style={styles.centered}><LoadingSpinner /></View>;

  if (!permission.granted) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="barcode-outline" size={64} color={Colors.primaryLight} />
        <Text style={styles.permTitle}>Camera Access Needed</Text>
        <Text style={styles.permText}>
          We need camera access to scan barcodes on food packages.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={isLooking ? undefined : handleBarcode}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
        }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.overlayTop} />
        <View style={styles.overlayMiddle}>
          <View style={styles.overlaySide} />
          {/* Scan window */}
          <View style={styles.scanWindow}>
            {isLooking ? (
              <View style={styles.scanningIndicator}>
                <LoadingSpinner size="small" />
                <Text style={styles.scanningText}>Looking up product…</Text>
              </View>
            ) : (
              <>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
                <View style={styles.scanLine} />
              </>
            )}
          </View>
          <View style={styles.overlaySide} />
        </View>
        <View style={styles.overlayBottom}>
          {scannedCode && !isLooking ? (
            <Text style={styles.codeText}>Code: {scannedCode}</Text>
          ) : (
            <Text style={styles.hintText}>
              {isLooking ? 'Found barcode — fetching nutrition…' : 'Align the barcode within the frame'}
            </Text>
          )}
        </View>
      </View>

      {/* Bottom controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="close" size={20} color={Colors.text} />
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const WINDOW_SIZE = 260;
const CORNER = 24;
const THICKNESS = 3;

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
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
  },
  permBtnText: { fontSize: Typography.base, fontWeight: Typography.semiBold, color: '#fff' },

  overlay: { flex: 1 },
  overlayTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayMiddle: { flexDirection: 'row', height: WINDOW_SIZE },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    paddingTop: Spacing.lg,
  },

  scanWindow: {
    width: WINDOW_SIZE,
    height: WINDOW_SIZE,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: Colors.primary,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: THICKNESS, borderLeftWidth: THICKNESS, borderTopLeftRadius: 3 },
  cornerTR: { top: 0, right: 0, borderTopWidth: THICKNESS, borderRightWidth: THICKNESS, borderTopRightRadius: 3 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: THICKNESS, borderLeftWidth: THICKNESS, borderBottomLeftRadius: 3 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: THICKNESS, borderRightWidth: THICKNESS, borderBottomRightRadius: 3 },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: Colors.primary,
    opacity: 0.8,
  },

  hintText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  codeText: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },

  scanningIndicator: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.9)',
    margin: 4,
    borderRadius: Radius.md,
  },
  scanningText: {
    fontSize: Typography.sm,
    color: Colors.text,
    fontWeight: Typography.medium,
  },

  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    ...Shadow.md,
  },
  cancelBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.text,
  },
});
