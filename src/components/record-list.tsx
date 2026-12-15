import type { ReactElement } from 'react';
import {
  ScrollView,
  SectionList,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { ADD_ACTION_SPACE } from '@/components/add-action';
import { ThemedText } from '@/components/themed-text';
import {
  MAX_CONTENT_WIDTH,
  MAX_TWO_COLUMN_WIDTH,
  SIDE_COLUMN_WIDTH,
  Spacing,
  TWO_COLUMN_MIN_WIDTH,
} from '@/constants/theme';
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
  /** Scroll position changes (to shrink the Android FAB, see `useCollapseOnScroll`). */
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

/**
 * Records grouped by month ("December 2026 · 120,50 €"). A virtualised list, so long
 * histories stay smooth; insets work with the large title and the tab bar like `Screen`.
 */
export function RecordList<T>({ sections, renderItem, keyOf, header, showTotals = true, onScroll }: Props<T>) {
  const theme = useTheme();
  const { f } = useI18n();
  // Tablet in landscape: the summary stays in a side column and only the list scrolls.
  const wide = useWindowDimensions().width >= TWO_COLUMN_MIN_WIDTH && header !== undefined;

  const list = (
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
      ListHeaderComponent={header && !wide ? <View style={styles.header}>{header}</View> : undefined}
      ItemSeparatorComponent={Separator}
      stickySectionHeadersEnabled={false}
      onScroll={onScroll}
      scrollEventThrottle={onScroll ? 16 : undefined}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.three + ADD_ACTION_SPACE }]}
    />
  );

  if (!wide) return list;
  return (
    <View style={[styles.columns, { backgroundColor: theme.background }]}>
      <View style={styles.columnsInner}>
        <ScrollView
          style={styles.side}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[styles.header, styles.sideContent]}>
          {header}
        </ScrollView>
        <View style={styles.main}>{list}</View>
      </View>
    </View>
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
  columns: {
    flex: 1,
    alignItems: 'center',
  },
  columnsInner: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    maxWidth: MAX_TWO_COLUMN_WIDTH,
  },
  side: {
    width: SIDE_COLUMN_WIDTH,
    flexGrow: 0,
  },
  sideContent: {
    padding: Spacing.three,
    paddingRight: 0,
  },
  main: {
    flex: 1,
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
