import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Keyboard, InputAccessoryView, Platform
} from 'react-native';
import { COLORS } from '../constants/categories';

// A "Done" button that appears above the keyboard on iOS
// On Android, the back button dismisses the keyboard natively
export default function KeyboardDismissBar() {
  if (Platform.OS !== 'ios') return null;

  return (
    <InputAccessoryView nativeID="keyboard-dismiss">
      <View style={styles.bar}>
        <TouchableOpacity onPress={Keyboard.dismiss} style={styles.doneBtn}>
          <Text style={styles.doneText}>Done ✓</Text>
        </TouchableOpacity>
      </View>
    </InputAccessoryView>
  );
}

export const INPUT_ACCESSORY_ID = 'keyboard-dismiss';

const styles = StyleSheet.create({
  bar: {
    backgroundColor: '#f1f3f4',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  doneBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  doneText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
});
