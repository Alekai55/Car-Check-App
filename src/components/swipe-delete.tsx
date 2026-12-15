import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

/** Swipe left to reveal a red "Delete" button (shared by iOS and Android rows). */
export function SwipeDelete({ onDelete, children }: { onDelete: () => void; children: ReactNode }) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_progress, _translation, swipeable) => (
        <Pressable
          onPress={() => {
            swipeable.close();
            onDelete();
          }}
          accessibilityRole="button"
          accessibilityLabel={t('common.delete')}
          style={[styles.action, { backgroundColor: theme.danger }]}>
          <SymbolView name={{ ios: 'trash.fill', android: 'delete' }} size={22} tintColor="#FFFFFF" />
          <ThemedText type="smallBold" style={styles.label}>
            {t('common.delete')}
          </ThemedText>
        </Pressable>
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  action: {
    width: 96,
    marginLeft: Spacing.two,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  label: {
    color: '#FFFFFF',
  },
});
