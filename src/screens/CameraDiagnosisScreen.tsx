import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CameraView,
  useCameraPermissions,
  type CameraType,
} from 'expo-camera';
import { Icon } from '../components/Icon';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';

interface CameraDiagnosisScreenProps {
  deviceName: string;
  onClose: () => void;
  onUsePhoto: (uri: string) => void;
}

export function CameraDiagnosisScreen({
  deviceName,
  onClose,
  onUsePhoto,
}: CameraDiagnosisScreenProps) {
  const { colors, shadows } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [cameraReady, setCameraReady] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleRequestPermission = async () => {
    try {
      const result = await requestPermission();
      if (!result.granted && !result.canAskAgain) {
        Alert.alert(
          'Izin Kamera Ditolak',
          'Aktifkan izin kamera Spective melalui pengaturan perangkat.',
        );
      }
    } catch {
      Alert.alert('Gagal Meminta Izin', 'Coba buka kembali halaman kamera.');
    }
  };

  const handleOpenSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Pengaturan Tidak Tersedia',
        'Buka pengaturan aplikasi dari menu pengaturan perangkat.',
      );
    }
  };

  const handleSwitchCamera = () => {
    setCameraReady(false);
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const handleTakePicture = async () => {
    if (!cameraRef.current || !cameraReady || isCapturing) return;

    setIsCapturing(true);
    try {
      const result = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (result?.uri) {
        setPhotoUri(result.uri);
      } else {
        Alert.alert('Foto Tidak Tersimpan', 'Silakan coba ambil foto kembali.');
      }
    } catch {
      Alert.alert(
        'Gagal Mengambil Foto',
        'Pastikan kamera siap digunakan, lalu coba kembali.',
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setPhotoUri(null);
    setCameraReady(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke halaman diagnosa"
          style={[
            styles.backButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.backChevron}>
            <Icon name="chevron" size={18} color={colors.textPrimary} />
          </View>
          <Text style={[styles.backText, { color: colors.textPrimary }]}>Diagnosa</Text>
        </Pressable>
        <View
          style={[
            styles.headerIcon,
            { backgroundColor: colors.accentSoftBg, borderColor: colors.borderAccent },
          ]}
        >
          <Icon name="camera" size={19} color={colors.accent} />
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>SPECTIVE SCAN</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Foto Kondisi Laptop</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Perangkat: {deviceName}
        </Text>
      </View>

      {!permission ? (
        <View
          style={[
            styles.permissionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={[styles.permissionTitle, { color: colors.textPrimary }]}>
            Memeriksa izin kamera...
          </Text>
        </View>
      ) : !permission.granted ? (
        <View
          style={[
            styles.permissionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.soft,
          ]}
        >
          <View style={[styles.permissionIcon, { backgroundColor: colors.accentSoftBg }]}>
            <Icon name="camera" size={30} color={colors.accent} />
          </View>
          <Text style={[styles.permissionTitle, { color: colors.textPrimary }]}>
            Izinkan Akses Kamera
          </Text>
          <Text style={[styles.permissionDescription, { color: colors.textMuted }]}>
            Spective membutuhkan kamera untuk memotret bagian laptop yang mengalami kendala.
          </Text>
          <Pressable
            onPress={permission.canAskAgain ? handleRequestPermission : handleOpenSettings}
            style={[styles.primaryButton, { backgroundColor: colors.accentButtonBg }]}
          >
            <Icon name="camera" size={17} color={colors.accentButtonText} />
            <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
              {permission.canAskAgain ? 'Izinkan Kamera' : 'Buka Pengaturan'}
            </Text>
          </Pressable>
          <Text style={[styles.permissionFootnote, { color: colors.textEyebrow }]}>
            Kamera hanya aktif saat halaman pemindaian dibuka.
          </Text>
        </View>
      ) : (
        <>
          <View style={[styles.cameraFrame, { borderColor: colors.border }]}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.cameraPreview} resizeMode="cover" />
            ) : (
              <CameraView
                key={facing}
                ref={cameraRef}
                style={styles.cameraPreview}
                facing={facing}
                onCameraReady={() => setCameraReady(true)}
              />
            )}

            {!photoUri ? (
              <View pointerEvents="none" style={styles.cameraOverlay}>
                <View style={styles.focusFrame} />
                <View style={styles.cameraHint}>
                  <Text style={styles.cameraHintText}>Posisikan bagian laptop di dalam bingkai</Text>
                </View>
              </View>
            ) : (
              <View style={styles.photoBadge}>
                <Icon name="check" size={13} color="#ffffff" />
                <Text style={styles.photoBadgeText}>Foto berhasil diambil</Text>
              </View>
            )}
          </View>

          <View
            style={[
              styles.instructionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.instructionIcon, { backgroundColor: colors.accentSoftBg }]}>
              <Icon name="laptop" size={18} color={colors.accent} />
            </View>
            <View style={styles.instructionCopy}>
              <Text style={[styles.instructionTitle, { color: colors.textPrimary }]}>
                Tips mengambil foto
              </Text>
              <Text style={[styles.instructionText, { color: colors.textMuted }]}>
                Ambil foto layar, keyboard, port, engsel, atau bagian laptop yang bermasalah. Pastikan objek terlihat jelas.
              </Text>
            </View>
          </View>

          {photoUri ? (
            <View style={styles.actionRow}>
              <Pressable
                onPress={handleRetake}
                style={[
                  styles.secondaryButton,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Icon name="refresh" size={16} color={colors.textPrimary} />
                <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
                  Foto Ulang
                </Text>
              </Pressable>
              <Pressable
                onPress={() => onUsePhoto(photoUri)}
                style={[styles.primaryButton, styles.usePhotoButton, { backgroundColor: colors.accentButtonBg }]}
              >
                <Icon name="check" size={17} color={colors.accentButtonText} />
                <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
                  Gunakan Foto
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.actionRow}>
              <Pressable
                onPress={handleSwitchCamera}
                style={[
                  styles.secondaryButton,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Icon name="refresh" size={16} color={colors.textPrimary} />
                <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
                  Balik Kamera
                </Text>
              </Pressable>
              <Pressable
                onPress={handleTakePicture}
                disabled={!cameraReady || isCapturing}
                style={[
                  styles.primaryButton,
                  styles.usePhotoButton,
                  {
                    backgroundColor: colors.accentButtonBg,
                    opacity: !cameraReady || isCapturing ? 0.55 : 1,
                  },
                ]}
              >
                {isCapturing ? (
                  <ActivityIndicator color={colors.accentButtonText} size="small" />
                ) : (
                  <Icon name="camera" size={17} color={colors.accentButtonText} />
                )}
                <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
                  {isCapturing ? 'Mengambil...' : cameraReady ? 'Ambil Foto' : 'Menyiapkan Kamera'}
                </Text>
              </Pressable>
            </View>
          )}

          <Text style={[styles.disclaimer, { color: colors.textEyebrow }]}>
            Foto menjadi referensi saat sesi diagnosis. Spective belum menganalisis gambar secara otomatis.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  backChevron: {
    transform: [{ rotate: '180deg' }],
  },
  backText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  headerIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 23,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    marginTop: 4,
  },
  permissionCard: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
  },
  permissionIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  permissionTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    textAlign: 'center',
    marginTop: 12,
  },
  permissionDescription: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  permissionFootnote: {
    fontFamily: fonts.medium,
    fontSize: 10,
    marginTop: 13,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 13,
  },
  primaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  cameraFrame: {
    flex: 1,
    minHeight: 260,
    maxHeight: 430,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#020617',
    position: 'relative',
  },
  cameraPreview: {
    flex: 1,
    width: '100%',
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusFrame: {
    width: '78%',
    height: '54%',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.88)',
    borderRadius: 20,
  },
  cameraHint: {
    position: 'absolute',
    bottom: 16,
    left: 12,
    right: 12,
    alignItems: 'center',
  },
  cameraHintText: {
    overflow: 'hidden',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
    backgroundColor: 'rgba(2,6,23,0.72)',
    color: '#ffffff',
    fontFamily: fonts.semibold,
    fontSize: 10,
    textAlign: 'center',
  },
  photoBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: 'rgba(5,150,105,0.95)',
    borderRadius: 10,
  },
  photoBadgeText: {
    color: '#ffffff',
    fontFamily: fonts.bold,
    fontSize: 10,
  },
  instructionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 15,
    padding: 12,
    marginTop: 13,
  },
  instructionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionCopy: {
    flex: 1,
  },
  instructionTitle: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
    marginBottom: 3,
  },
  instructionText: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 15,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 13,
  },
  secondaryButton: {
    flex: 0.9,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 8,
  },
  secondaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  usePhotoButton: {
    flex: 1.2,
  },
  disclaimer: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 12,
  },
});
