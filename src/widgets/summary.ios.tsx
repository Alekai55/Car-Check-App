import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

import { EMPTY_SUMMARY, type SummaryWidgetProps } from './types';

/**
 * iOS home screen widget (SwiftUI through Expo UI). Runs inside the widget extension:
 * no hooks, no imports at runtime, only the props the app sends.
 */
const SummaryWidget = (props: SummaryWidgetProps) => {
  'widget';
  return (
    <VStack alignment="leading" spacing={2} modifiers={[containerBackground('#12351F', 'widget')]}>
      <HStack spacing={6}>
        <Image systemName="car.fill" size={13} color="#4ADE80" />
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#B7E4C7'), lineLimit(1)]}>
          {props.vehicle}
        </Text>
      </HStack>
      <Spacer />
      <Text modifiers={[font({ size: 12 }), foregroundStyle('#B7E4C7')]}>{props.label}</Text>
      <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle('#FFFFFF'), lineLimit(2)]}>{props.title}</Text>
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(props.color), lineLimit(2)]}>
        {props.when}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 11 }), foregroundStyle('#B7E4C7'), lineLimit(1)]}>{props.footer}</Text>
    </VStack>
  );
};

export default createWidget('Summary', SummaryWidget, EMPTY_SUMMARY);
