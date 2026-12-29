import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from './icons';
import { Txt } from './ui';

import { colors, MAX_WIDTH } from '@/constants/theme';

export const COUNTRIES = [
  { code: '+234', name: 'Nigeria', flag: '🇳🇬' },
  { code: '+233', name: 'Ghana', flag: '🇬🇭' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪' },
  { code: '+27', name: 'South Africa', flag: '🇿🇦' },
  { code: '+20', name: 'Egypt', flag: '🇪🇬' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: '+1', name: 'United States / Canada', flag: '🇺🇸' },
  { code: '+353', name: 'Ireland', flag: '🇮🇪' },
  { code: '+33', name: 'France', flag: '🇫🇷' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
  { code: '+971', name: 'United Arab Emirates', flag: '🇦🇪' },
];

export function CountryCode({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const current = COUNTRIES.find(({ code }) => code === value) ?? COUNTRIES[0];
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Country code, ${current.name} ${current.code}`}
        onPress={() => setOpen(true)}
        style={styles.trigger}>
        <Txt variant="label">
          {current.flag} {current.code}
        </Txt>
        <Icon name="down" size={16} color={colors.text} />
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={styles.backdrop}
          accessibilityLabel="Close"
          onPress={() => setOpen(false)}
        />
        <View style={styles.sheet}>
          <FlatList
            data={COUNTRIES}
            keyExtractor={({ code }) => code}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                style={styles.country}
                onPress={() => {
                  onChange(item.code);
                  setOpen(false);
                }}>
                <Txt style={{ flex: 1 }}>
                  {item.flag} {item.name}
                </Txt>
                <Txt color={colors.muted}>{item.code}</Txt>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    maxHeight: '60%',
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: colors.white,
    paddingVertical: 12,
  },
  country: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 14 },
});
