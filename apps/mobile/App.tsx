import { formatMoney } from '@sms/shared';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Placeholder screen for the POS app.
 *
 * Proves the app can import shared business logic from `@sms/shared`.
 * Replaced by the device setup and PIN lock flow in epic E2, and the Sell screen in E6.
 */
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SMS POS</Text>
      <Text>POS app is set up. Device setup and checkout come next.</Text>
      <Text>Shared maths check: {formatMoney(44_000, { currency: 'PHP', locale: 'en-PH' })}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
});
