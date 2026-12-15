import type { ReactElement } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { ADD_ACTION_SPACE } from '@/components/add-action';
import { ThemedText } from '@/components/themed-text';
import { MAX_CONTENT_WIDTH, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import type { MonthSection } from '@/lib/group';

type Props<T> = {
  sections: MonthSection<T>[];
  renderItem: (item: T) => ReactElement;
  keyOf: (item: T) => string;
  /** Shown above the months (summary, stats). */
  header?: ReactElement;
  /** Whether the month header shows the money spent. */
  showTotals?: boolean;
};

/**
 * Records grouped by month ("December 2026 · 120,50 €"). A virtualised list, so long
 * histories stay smooth; insets work with the large title and the tab bar like `Screen`.
 */
export function RecordList<T>({ sections, renderItem, keyOf, header, showTotals = true }: Props<T>) {
  const theme = useTheme();
  const { f } = useI18n();

  return (
    <SectionList
      sections={sections}
      keyExtractor={keyOf}
      renderItem={({ item }) => renderItem(item)}
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader} accessibilityRole="header">
          <ThemedText type="smallBold" themeColor="textSecondary">
            {f.month(section.month)}
          </ThemedText>
          {showTotals && section.total > 0 && (
            <ThemedText type="smallBold" themeColor="textSecondary">
              {f.euro(section.total)}
            </ThemedText>
          )}
        </View>
      )}
      ListHeaderComponent={header ? <View style={styles.header}>{header}</View> : undefined}
      ItemSeparatorComponent={Separator}
      stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.three + ADD_ACTION_SPACE }]}
    />
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    // On a tablet the cards keep a readable width, centred.
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  header: {
    gap: Spacing.three,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  separator: {
    height: Spacing.three,
  },
});
