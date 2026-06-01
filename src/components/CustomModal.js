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

export const CustomModal = ({ visible, onClose, children }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  const { height } = useWindowDimensions();
  
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Animate open
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animate close
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, height]);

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

          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                transform: [{ translateY: slideAnim }],
                borderTopLeftRadius: 28, // MD3 Bottom Sheet standard
                borderTopRightRadius: 28,
                maxHeight: height * 0.85,
              },
            ]}
          >
            {/* Drag Handle Indicator */}
            <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
            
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        style={{ flex: 1 }}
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

          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                transform: [{ translateY: slideAnim }],
                borderTopLeftRadius: 28, // MD3 Bottom Sheet standard
                borderTopRightRadius: 28,
                maxHeight: height * 0.85,
              },
            ]}
          >
            {/* Drag Handle Indicator */}
            <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
            
            <View style={styles.content}>{children}</View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    width: "100%",
  },
  sheet: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 24,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  content: {
    width: "100%",
    flexShrink: 1,
  },
});
