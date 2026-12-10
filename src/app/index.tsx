import { Redirect } from 'expo-router';

// The installed app opens at "/", which has no screen: send it to the first tab.
export default function Index() {
  return <Redirect href="/refuels" />;
}
