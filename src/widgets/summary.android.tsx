import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import { EMPTY_SUMMARY, type SummaryWidgetProps } from './types';

/**
 * Android home screen widget (Jetpack Compose through Expo UI). Runs outside the app:
 * no hooks, no imports at runtime, only the props the app sends.
 */
const SummaryWidget = (props: SummaryWidgetProps) => {
  'widget';
  return (
    <Column modifiers={[fillMaxSize(), background('#12351F'), paddingAll(16)]}>
      <Row>
        <Text color="#B7E4C7" maxLines={1} style={{ fontSize: 13, fontWeight: '600' }}>
          {props.vehicle}
        </Text>
      </Row>
      <Spacer modifiers={[weight(1)]} />
      <Text color="#B7E4C7" style={{ fontSize: 12 }}>
        {props.label}
      </Text>
      <Text color="#FFFFFF" maxLines={2} style={{ fontSize: 18, fontWeight: '700' }}>
        {props.title}
      </Text>
      <Text color={props.color} maxLines={2} style={{ fontSize: 14, fontWeight: '600' }}>
        {props.when}
      </Text>
      <Spacer modifiers={[weight(1)]} />
      <Text color="#B7E4C7" maxLines={1} style={{ fontSize: 12 }}>
        {props.footer}
      </Text>
    </Column>
  );
};

export default createWidget('Summary', SummaryWidget, EMPTY_SUMMARY);
