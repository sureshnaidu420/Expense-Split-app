import React, { useContext } from "react";
import { View, StyleSheet, Platform } from "react-native";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

export const MaterialCard = ({ children, style, outlined = false }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: themeMode === "dark" ? 1 : (outlined ? 1 : 0),
          shadowColor: themeMode === "light" ? colors.shadow : "#000000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: themeMode === "light" ? 0.06 : 0.25,
          shadowRadius: 6,
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20, // MD3 Medium Card Radius
    padding: 16,
    marginVertical: 8,
    ...Platform.select({
      android: {
        elevation: 2,
      },
    }),
  },
});
