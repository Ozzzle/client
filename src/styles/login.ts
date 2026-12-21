import { StyleSheet } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';

export const styles = StyleSheet.create({
  fields: { gap: 10 },
  inputs: { gap: 8 },
  forgot: { alignSelf: 'flex-end' },
  forgotText: { fontFamily: "InterMedium", fontSize: 16, lineHeight: 24, color: AuthColors.account },
});
