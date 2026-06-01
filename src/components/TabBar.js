import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

const TAB_BAR_MARGIN = 20;

export const TabBar = ({ activeTab, onTabPress }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  
  const [containerWidth, setContainerWidth] = useState(0);
  const TAB_WIDTH = containerWidth / 3;
  
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (TAB_WIDTH > 0) {
      Animated.spring(slideAnim, {
        toValue: activeTab * TAB_WIDTH,
        useNativeDriver: true,
        friction: 8,
        tension: 50,
      }).start();
    }
  }, [activeTab, TAB_WIDTH]);

  const handleLayout = (event) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  const tabs = [
    { name: "Overview", icon: "dashboard" },
    { name: "Expenses", icon: "account-balance-wallet" },
    { name: "Split Group", icon: "group" },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          shadowColor: colors.shadow,
        },
        themeMode === "light" && styles.shadow,
      ]}
    >
      <View style={styles.tabWrapper} onLayout={handleLayout}>
        {/* Animated Background Pill */}
        {TAB_WIDTH > 0 && (
          <Animated.View
            style={[
              styles.activePill,
              {
                width: TAB_WIDTH - 12,
                backgroundColor: colors.primaryContainer,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          />
        )}

        {/* Tab Buttons */}
        {tabs.map((tab, index) => {
          const isActive = activeTab === index;
          return (
            <Pressable
              key={tab.name}
              onPress={() => onTabPress(index)}
              style={[styles.tabButton, { width: TAB_WIDTH > 0 ? TAB_WIDTH : "33.3%" }]}
            >
              <MaterialIcons
                name={tab.icon}
                size={22}
                color={isActive ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isActive ? colors.primary : colors.textSecondary,
                    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
                  },
                ]}
              >
                {tab.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 28 : 16,
    left: TAB_BAR_MARGIN,
    right: TAB_BAR_MARGIN,
    height: 64,
    borderRadius: 32,
    paddingHorizontal: 6,
    justifyContent: "center",
    zIndex: 10,
    elevation: 10,
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 10,
  },
  tabWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    height: "100%",
  },
  activePill: {
    position: "absolute",
    height: 48,
    borderRadius: 24,
    left: 6,
    zIndex: 0,
  },
  tabButton: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: "600",
  },
});
