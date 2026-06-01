import React, { useContext, useRef } from "react";
import { StyleSheet, Animated, Pressable, Platform } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

export const FAB = ({ onPress, icon = "add", label }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.fab,
          {
            backgroundColor: colors.buttonBackground,
            transform: [{ scale: scaleAnim }],
            shadowColor: colors.shadow,
            // MD3 FAB uses rounded corners
            borderRadius: label ? 16 : 16,
          },
        ]}
      >
        <MaterialIcons name={icon} size={24} color="#FFFFFF" />
        {label && (
          <Animated.Text style={styles.label}>{label}</Animated.Text>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 20,
    bottom: 102, // Positioned above the TabBar
    zIndex: 99,
  },
  fab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    minWidth: 56,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
      },
    }),
  },
  label: {
    color: "#FFFFFF",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 14,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
});
