import React, { useContext } from "react";
import { View, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

export const CategoryIcon = ({ category, size = 40, iconSize = 20 }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  
  const catConfig = colors.categories[category] || colors.categories.Other;

  return (
    <View
      style={[
        styles.iconContainer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: catConfig.bg,
        },
      ]}
    >
      <MaterialIcons
        name={catConfig.iconName}
        size={iconSize}
        color={catConfig.icon}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
});
