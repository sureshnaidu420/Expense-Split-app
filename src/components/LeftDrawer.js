import React, { useContext, useEffect, useRef } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Animated,
  useWindowDimensions,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

export const LeftDrawer = ({ visible, onClose, children }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  const { width, height } = useWindowDimensions();
  
  const drawerWidth = Math.min(320, width * 0.85);
  const slideAnim = useRef(new Animated.Value(-drawerWidth)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0.4,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -drawerWidth,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, drawerWidth]);

  if (Platform.OS === "web") {
    if (!visible) return null;
    return (
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1000,
          elevation: 24,
        }}
      >
        <View style={styles.overlay}>
          {/* Backdrop clickable to close */}
          <TouchableWithoutFeedback onPress={onClose}>
            <Animated.View
              style={[
                styles.backdrop,
                {
                  opacity: fadeAnim,
                  backgroundColor: "#000000",
                },
              ]}
            />
          </TouchableWithoutFeedback>

          {/* Sliding Drawer Container */}
          <Animated.View
            style={[
              styles.drawer,
              {
                backgroundColor: colors.surface,
                width: drawerWidth,
                transform: [{ translateX: slideAnim }],
                borderTopRightRadius: 24,
                borderBottomRightRadius: 24,
              },
            ]}
          >
            <View style={styles.content}>{children}</View>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <Modal
      transparent
      visible={visible}
      onRequestClose={onClose}
      animationType="none"
    >
      <View style={styles.overlay}>
        {/* Backdrop clickable to close */}
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View
            style={[
              styles.backdrop,
              {
                opacity: fadeAnim,
                backgroundColor: "#000000",
              },
            ]}
          />
        </TouchableWithoutFeedback>

        {/* Sliding Drawer Container */}
        <Animated.View
          style={[
            styles.drawer,
            {
              backgroundColor: colors.surface,
              width: drawerWidth,
              transform: [{ translateX: slideAnim }],
              borderTopRightRadius: 24,
              borderBottomRightRadius: 24,
            },
          ]}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
          >
            <View style={styles.content}>{children}</View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  drawer: {
    height: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 24,
    paddingTop: Platform.OS === "ios" ? 56 : 32,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    paddingHorizontal: 20,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
