import { StyleSheet } from 'react-native';

import { AuthColors, AuthFonts } from '@/constants/auth-theme';

export const styles = StyleSheet.create({
  fields: { gap: 12 },
  inputs: { gap: 8 },
  forgot: { alignSelf: 'flex-end' },
  forgotText: { fontFamily: AuthFonts.semiBold, fontSize: 16, color: AuthColors.primary },
});
