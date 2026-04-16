import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const SplashScreen = memo(function SplashScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <View style={styles.logo}>
          <View style={styles.logoInner} />
          <View style={styles.logoDot} />
        </View>
      </View>

      <Text style={styles.title}>OffMaker</Text>
      <Text style={styles.subtitle}>똑똑한 일정 관리</Text>

      <Text style={styles.footer}>CLINICAL CLARITY SYSTEM</Text>
      <View style={styles.pagination}>
        <View style={[styles.pageDot, styles.pageDotActive]} />
        <View style={styles.pageDot} />
        <View style={styles.pageDot} />
      </View>
    </View>
  );
});

const BG = '#EEF2FF';
const INK = '#0F172A';
const MUTED = '#64748B';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BG,
  },
  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  logo: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#111827',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInner: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    opacity: 0.9,
  },
  logoDot: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#8B5CF6',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: INK,
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
    color: MUTED,
  },
  footer: {
    position: 'absolute',
    bottom: 32,
    fontSize: 11,
    letterSpacing: 1.4,
    color: '#94A3B8',
  },
  pagination: {
    position: 'absolute',
    bottom: 68,
    flexDirection: 'row',
    gap: 8,
  },
  pageDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
  },
  pageDotActive: {
    width: 18,
    backgroundColor: '#94A3B8',
  },
});

