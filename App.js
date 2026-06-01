import React, { useContext, useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
  useWindowDimensions,
  TextInput,
  ScrollView,
  Alert,
  Modal,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Image,
  Easing,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialIcons } from "@expo/vector-icons";

import { AppProvider, AppContext } from "./src/context/AppContext";

// Reusable custom vector LogoIcon representing the stylized "E"
const LogoIcon = ({ size = 32, color = "#B58DF1" }) => {
  const barHeight = size * 0.23;
  const barGap = size * 0.12;
  const midWidth = size * 0.70;
  const topWidth = size * 0.95;
  const delta = topWidth - midWidth;

  return (
    <View style={{ width: topWidth, height: size, justifyContent: "center" }}>
      {/* Top Bar (trapezoid, flat on left, slant on right) */}
      <View style={{ flexDirection: "row", height: barHeight, width: topWidth }}>
        <View style={{ width: midWidth, height: barHeight, backgroundColor: color }} />
        <View
          style={{
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderTopWidth: barHeight,
            borderTopColor: color,
            borderRightWidth: delta,
            borderRightColor: "transparent",
          }}
        />
      </View>

      {/* Gap */}
      <View style={{ height: barGap }} />

      {/* Middle Bar (rectangle) */}
      <View style={{ width: midWidth, height: barHeight, backgroundColor: color }} />

      {/* Gap */}
      <View style={{ height: barGap }} />

      {/* Bottom Bar (trapezoid, flat on left, slant on right) */}
      <View style={{ flexDirection: "row", height: barHeight, width: topWidth }}>
        <View style={{ width: midWidth, height: barHeight, backgroundColor: color }} />
        <View
          style={{
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderBottomWidth: barHeight,
            borderBottomColor: color,
            borderRightWidth: delta,
            borderRightColor: "transparent",
          }}
        />
      </View>
    </View>
  );
};
import { lightTheme, darkTheme } from "./src/theme/colors";
import { TabBar } from "./src/components/TabBar";
import { CustomModal } from "./src/components/CustomModal";
import { LeftDrawer } from "./src/components/LeftDrawer";
import { LinearGradient } from "expo-linear-gradient";

// Screens
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { ExpensesScreen } from "./src/screens/ExpensesScreen";
import { SplitScreen } from "./src/screens/SplitScreen";

// Simulated Android Device frame wrapper for desktop browser testing
const WebDeviceFrame = ({ children, themeMode, colors }) => {
  if (Platform.OS !== "web") {
    return <View style={{ flex: 1 }}>{children}</View>;
  }

  const { height: windowHeight } = useWindowDimensions();
  const [time, setTime] = useState("09:41");

  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      let hours = date.getHours();
      let minutes = date.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      minutes = minutes < 10 ? "0" + minutes : minutes;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const isLight = themeMode === "light";
  const workspaceBg = isLight ? "#f1f5f9" : "#0f172a";
  const frameBorder = isLight ? "#cbd5e1" : "#334155";

  // Calculate dynamic responsive frame size based on browser window height
  const frameHeight = Math.min(820, windowHeight * 0.95);
  const frameWidth = frameHeight * (390 / 820);

  return (
    <View style={[styles.webWorkspace, { backgroundColor: workspaceBg }]}>
      <View
        style={[
          styles.deviceFrame,
          {
            width: frameWidth,
            height: frameHeight,
            borderColor: frameBorder,
            shadowColor: "#000",
          },
        ]}
      >
        {/* Punch-hole camera notch */}
        <View style={styles.cameraPunch} />

        {/* Simulated Android Status Bar */}
        <View style={[styles.simulatedStatusBar, { backgroundColor: colors.background }]}>
          <Text style={[styles.statusBarTime, { color: colors.text }]}>{time}</Text>
          <View style={styles.statusBarIcons}>
            <MaterialIcons name="signal-cellular-4-bar" size={14} color={colors.textSecondary} style={{ marginRight: 6 }} />
            <MaterialIcons name="wifi" size={14} color={colors.textSecondary} style={{ marginRight: 6 }} />
            <MaterialIcons name="battery-full" size={16} color={colors.textSecondary} />
          </View>
        </View>

        {/* App Screen Content */}
        <View style={styles.deviceScreen}>{children}</View>

        {/* Simulated Bottom Navigation/Gesture Bar */}
        <View style={[styles.simulatedBottomBar, { backgroundColor: colors.background }]}>
          <View style={[styles.gesturePill, { backgroundColor: colors.textSecondary + "40" }]} />
        </View>
      </View>
    </View>
  );
};

const SplashScreen = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current; // For the entire screen fade-out
  const contentFadeAnim = useRef(new Animated.Value(0)).current; // For content fade-in
  const scaleAnim = useRef(new Animated.Value(0.85)).current; // For scaling up
  const textAnim = useRef(new Animated.Value(0)).current; // For the text transition 0 -> 1

  const [xpenseWidth, setXpenseWidth] = useState(null);
  const [hyphenWidth, setHyphenWidth] = useState(null);
  const [animationStarted, setAnimationStarted] = useState(false);

  useEffect(() => {
    // Only start the animation sequence after we have measured the widths
    if (xpenseWidth !== null && hyphenWidth !== null && !animationStarted) {
      setAnimationStarted(true);

      // Start the animation sequence
      Animated.sequence([
        // Step 1: Fade-in and scale-up the logo and text
        Animated.parallel([
          Animated.timing(contentFadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1.0,
            tension: 40,
            friction: 7,
            useNativeDriver: true,
          }),
        ]),
        // Step 2: Pause before text transition
        Animated.delay(600),
        // Step 3: Animate the transition from "Expense Split" to "E-Split"
        Animated.timing(textAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          useNativeDriver: false, // Animating layout properties requires JS thread
        }),
        // Step 4: Pause to let user appreciate the logo
        Animated.delay(800),
        // Step 5: Fade-out the entire splash screen
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onFinish();
      });
    }
  }, [xpenseWidth, hyphenWidth, animationStarted]);

  // Interpolated widths and opacities for the text transition
  const xpenseContainerWidth = xpenseWidth !== null 
    ? textAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [xpenseWidth, 0], // Exact width, no extra padding
      })
    : undefined;

  const xpenseOpacity = textAnim.interpolate({
    inputRange: [0, 0.5],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const hyphenContainerWidth = hyphenWidth !== null
    ? textAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, hyphenWidth], // Exact width, no extra padding
      })
    : 0;

  const hyphenOpacity = textAnim.interpolate({
    inputRange: [0.5, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      {/* Hidden measurement container */}
      <View style={{ position: "absolute", top: -9999, left: -9999, opacity: 0, flexDirection: "row" }}>
        <Text
          onLayout={(e) => setXpenseWidth(e.nativeEvent.layout.width)}
          style={styles.splashMeasurementText}
        >
          xpense{" "}
        </Text>
        <Text
          onLayout={(e) => setHyphenWidth(e.nativeEvent.layout.width)}
          style={styles.splashMeasurementText}
        >
          -
        </Text>
      </View>

      {/* Main Animated Content */}
      <Animated.View
        style={[
          styles.splashContent,
          {
            opacity: contentFadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Stylized Logo Icon */}
        <LogoIcon size={56} color="#B58DF1" />

        {/* Dynamic Logo Text */}
        <View style={styles.splashTextContainer}>
          <Text style={styles.splashTextFixed}>E</Text>
          
          <Animated.View
            style={{
              width: xpenseContainerWidth,
              opacity: xpenseOpacity,
              overflow: "hidden",
              flexDirection: "row",
            }}
          >
            <Text 
              style={[
                styles.splashTextSlide, 
                { width: 200 }
              ]} 
              numberOfLines={1}
              ellipsizeMode="clip"
            >
              xpense{" "}
            </Text>
          </Animated.View>

          <Animated.View
            style={{
              width: hyphenContainerWidth,
              opacity: hyphenOpacity,
              overflow: "hidden",
              flexDirection: "row",
            }}
          >
            <Text 
              style={[
                styles.splashTextSlide, 
                { width: 40, textAlign: "left" }
              ]} 
              numberOfLines={1}
              ellipsizeMode="clip"
            >
              -
            </Text>
          </Animated.View>

          <Text style={styles.splashTextFixed}>Split</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const MainAppContent = () => {
  const [showSplash, setShowSplash] = useState(true);
  const {
    themeMode,
    toggleTheme,
    userProfile,
    updateUserProfile,
    appMode,
    changeAppMode,
    activeTab,
    setActiveTab,
  } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  
  const [currentDate, setCurrentDate] = useState("");
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateDateTime = () => {
      const date = new Date();
      let hours = date.getHours();
      let minutes = date.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      minutes = minutes < 10 ? "0" + minutes : minutes;
      const timeStr = `${hours}:${minutes} ${ampm}`;

      const dateStr = date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });

      setCurrentDate(dateStr);
      setCurrentTime(timeStr);
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Profile settings / side-menu state
  const [menuVisible, setMenuVisible] = useState(false);
  const [tempName, setTempName] = useState("");
  const [tempPhone, setTempPhone] = useState("");
  const [tempUpi, setTempUpi] = useState("");
  const [activeDetailsMenu, setActiveDetailsMenu] = useState(null); // 'profile' | 'testing' | 'about' | null

  // Sync edit state values when profile is fetched, drawer is opened, or details modal is opened
  useEffect(() => {
    if (menuVisible || activeDetailsMenu !== null) {
      if (userProfile) {
        setTempName(userProfile.name || "");
        setTempPhone(userProfile.phone || "");
        setTempUpi(userProfile.upiId || "");
      }
    }
  }, [menuVisible, activeDetailsMenu, userProfile]);

  const openMenuDetail = (menuKey) => {
    setMenuVisible(false);
    setTimeout(() => {
      setActiveDetailsMenu(menuKey);
    }, 150);
  };

  const closeMenuDetail = () => {
    setActiveDetailsMenu(null);
  };

  const goBackToDrawer = () => {
    setActiveDetailsMenu(null);
    setTimeout(() => {
      setMenuVisible(true);
    }, 150);
  };

  const handleSaveProfileOnly = () => {
    if (!tempName.trim()) {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }
    updateUserProfile({
      name: tempName.trim(),
      phone: tempPhone.trim(),
      upiId: tempUpi.trim(),
    });
    setActiveDetailsMenu(null);
    Alert.alert("Saved", "Profile settings updated successfully!");
  };


  const handleModeChange = (mode) => {
    if (mode === appMode) return;
    
    const modeName = mode === "fresh" ? "Fresh App" : "Demo Mode";
    Alert.alert(
      "Switch App Mode",
      `Are you sure you want to switch to ${modeName}? Switching will overwrite or reset your current expenses and split groups.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Switch",
          style: "destructive",
          onPress: () => {
            changeAppMode(mode);
            setActiveDetailsMenu(null);
            Alert.alert("Mode Switched", `App is now in ${modeName}.`);
          },
        },
      ]
    );
  };

  const renderDetailModalContent = () => {
    return (
      <View style={styles.detailModalOverlay}>
        <TouchableWithoutFeedback onPress={closeMenuDetail}>
          <View style={styles.detailModalBackdrop} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.detailModalKeyboardView}
        >
          <View style={[styles.detailModalSheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.detailDragHandle, { backgroundColor: colors.border }]} />

            <View style={styles.detailModalHeader}>
              <TouchableOpacity
                onPress={goBackToDrawer}
                style={[styles.detailHeaderIconBtn, { backgroundColor: colors.surfaceVariant }]}
                activeOpacity={0.7}
              >
                <MaterialIcons name="arrow-back" size={20} color={colors.text} />
              </TouchableOpacity>

              <Text style={[styles.detailModalTitle, { color: colors.text }]}>
                {activeDetailsMenu === "profile" && "Profile Settings"}
                {activeDetailsMenu === "testing" && "App Testing Mode"}
                {activeDetailsMenu === "about" && "About E-Split"}
              </Text>

              <TouchableOpacity
                onPress={closeMenuDetail}
                style={[styles.detailHeaderIconBtn, { backgroundColor: colors.surfaceVariant }]}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.detailModalScroll}>
              {activeDetailsMenu === "profile" && (
                <View style={styles.detailModalContent}>
                  <Text style={[styles.detailModalSubtitle, { color: colors.textSecondary }]}>
                    Configure your user profile details for transactions and UPI settlements.
                  </Text>

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
                  <TextInput
                    placeholder="Your Name"
                    placeholderTextColor={colors.textSecondary + "60"}
                    value={tempName}
                    onChangeText={setTempName}
                    style={[
                      styles.textInput,
                      { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  />

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Phone Number</Text>
                  <TextInput
                    placeholder="+91 XXXXX XXXXX"
                    placeholderTextColor={colors.textSecondary + "60"}
                    value={tempPhone}
                    onChangeText={setTempPhone}
                    keyboardType="phone-pad"
                    style={[
                      styles.textInput,
                      { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  />

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>UPI ID (settlement destination)</Text>
                  <TextInput
                    placeholder="name@upi"
                    placeholderTextColor={colors.textSecondary + "60"}
                    value={tempUpi}
                    onChangeText={setTempUpi}
                    autoCapitalize="none"
                    style={[
                      styles.textInput,
                      { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  />
                </View>
              )}

              {activeDetailsMenu === "testing" && (
                <View style={styles.detailModalContent}>
                  <Text style={[styles.detailModalSubtitle, { color: colors.textSecondary }]}>
                    Toggle the active app mode. Switching overwrites the existing split ledger with either a blank slate or pre-populated sample expenses.
                  </Text>

                  <View style={[styles.menuSectionDetailsCard, { borderColor: colors.border, backgroundColor: colors.surfaceVariant + "10", marginTop: 8 }]}>
                    <Text style={[styles.modeDescription, { color: colors.textSecondary, marginBottom: 16 }]}>
                      Switch between a fresh app or a pre-populated dataset for easy testing.
                    </Text>

                    <View style={styles.modeBtnContainer}>
                      <TouchableOpacity
                        onPress={() => handleModeChange("fresh")}
                        style={[
                          styles.modeBtn,
                          {
                            backgroundColor: appMode === "fresh" ? colors.primary : colors.surfaceVariant,
                            borderColor: appMode === "fresh" ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <MaterialIcons
                          name="star-border"
                          size={18}
                          color={appMode === "fresh" ? "#FFFFFF" : colors.text}
                        />
                        <Text
                          style={[
                            styles.modeBtnText,
                            { color: appMode === "fresh" ? "#FFFFFF" : colors.text },
                          ]}
                        >
                          Fresh App
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleModeChange("demo")}
                        style={[
                          styles.modeBtn,
                          {
                            backgroundColor: appMode === "demo" ? colors.primary : colors.surfaceVariant,
                            borderColor: appMode === "demo" ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <MaterialIcons
                          name="insert-chart-outlined"
                          size={18}
                          color={appMode === "demo" ? "#FFFFFF" : colors.text}
                        />
                        <Text
                          style={[
                            styles.modeBtnText,
                            { color: appMode === "demo" ? "#FFFFFF" : colors.text },
                          ]}
                        >
                          Demo Mode
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {activeDetailsMenu === "about" && (
                <View style={styles.detailModalContent}>
                  <Text style={[styles.detailModalSubtitle, { color: colors.textSecondary }]}>
                    Application information.
                  </Text>

                  <View style={[styles.menuSectionDetailsCard, { borderColor: colors.border, backgroundColor: colors.surfaceVariant + "10", marginTop: 8 }]}>
                    <Text style={[styles.aboutDescription, { color: colors.textSecondary, fontSize: 14, lineHeight: 20 }]}>
                      E-Split is a premium Material M3 expense manager designed for easy group ledger splits, debt simplification, and real-time balance calculations.
                    </Text>
                    <Text style={[styles.aboutDescription, { color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 8 }]}>
                      Version 1.2.0 • Powered by React Native & Expo.
                    </Text>
                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
                    <Text style={[styles.designerSignature, { color: colors.primary, fontSize: 14, textAlign: 'center' }]}>
                      Designed by Suresh Sundarram
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Docked Action Button at the Bottom (Outside ScrollView) */}
            {activeDetailsMenu === "profile" && (
              <TouchableOpacity
                onPress={handleSaveProfileOnly}
                style={[styles.saveButton, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
              >
                <Text style={[styles.saveButtonText, { color: colors.buttonText }]}>Save Profile</Text>
              </TouchableOpacity>
            )}
            {activeDetailsMenu === "testing" && (
              <TouchableOpacity
                onPress={closeMenuDetail}
                style={[styles.saveButton, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
              >
                <Text style={[styles.saveButtonText, { color: colors.buttonText }]}>Done</Text>
              </TouchableOpacity>
            )}
            {activeDetailsMenu === "about" && (
              <TouchableOpacity
                onPress={closeMenuDetail}
                style={[styles.saveButton, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
              >
                <Text style={[styles.saveButtonText, { color: colors.buttonText }]}>Close</Text>
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  };

  // Animation values for screen transition
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  // Theme Toggle Button spin animation
  const spinValue = useRef(new Animated.Value(0)).current;

  // Handles smooth transition animation when tab switches
  const handleTabPress = (tabIndex) => {
    if (tabIndex === activeTab) return;

    fadeAnim.stopAnimation();
    scaleAnim.stopAnimation();

    // Out animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.98,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        // Set new state
        setActiveTab(tabIndex);

        // In animation
        Animated.parallel([
          Animated.spring(fadeAnim, {
            toValue: 1,
            friction: 9,
            tension: 50,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 9,
            tension: 50,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });
  };

  const handleThemeToggle = () => {
    // Spin icon 360 deg
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      spinValue.setValue(0);
      toggleTheme();
    });
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 0:
        return <DashboardScreen />;
      case 1:
        return <ExpensesScreen />;
      case 2:
        return <SplitScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <WebDeviceFrame themeMode={themeMode} colors={colors}>
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <StatusBar style={themeMode === "light" ? "dark" : "light"} />
        
        {/* Top Navbar */}
        <View style={[styles.navbar, { borderBottomColor: colors.border }]}>
          <View style={styles.leftNav}>
            <TouchableOpacity
              onPress={() => setMenuVisible(true)}
              style={[styles.menuBtn, { backgroundColor: colors.surfaceVariant, marginRight: 10 }]}
              activeOpacity={0.7}
            >
              <MaterialIcons name="menu" size={22} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.logoContainer}>
              <View style={{ marginRight: 8 }}>
                <LogoIcon size={22} color={colors.primary} />
              </View>
              <Text style={[styles.logoText, { color: colors.text }]}>E-Split</Text>
            </View>
          </View>

          <View style={styles.rightNav}>
            {/* Date and Time indicator */}
            {currentDate && currentTime ? (
              <View style={styles.belowLineDateTimeContainer}>
                <Text style={[styles.belowLineDateText, { color: colors.textSecondary }]}>
                  {currentDate}
                </Text>
                <Text style={[styles.belowLineTimeText, { color: colors.textSecondary }]}>
                  {currentTime}
                </Text>
              </View>
            ) : null}

            {/* Animated Theme Switcher Button */}
            <TouchableOpacity
              onPress={handleThemeToggle}
              style={[styles.themeBtn, { backgroundColor: colors.surfaceVariant }]}
              activeOpacity={0.7}
            >
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <MaterialIcons
                  name={themeMode === "light" ? "dark-mode" : "light-mode"}
                  size={20}
                  color={colors.text}
                />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>

        {/* E-Split Drawer / Settings Modal */}
        <LeftDrawer visible={menuVisible} onClose={() => setMenuVisible(false)}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <Text style={[styles.modalTitle, { color: colors.text, marginBottom: 0, textAlign: "left" }]}>Menu & Settings</Text>
            <TouchableOpacity
              onPress={() => setMenuVisible(false)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.surfaceVariant,
                justifyContent: "center",
                alignItems: "center"
              }}
              activeOpacity={0.7}
            >
              <MaterialIcons name="close" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {/* 1. Profile Settings Navigation Button */}
            <TouchableOpacity
              onPress={() => openMenuDetail("profile")}
              style={[
                styles.menuSectionButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.sectionButtonLeft}>
                <MaterialIcons name="person" size={20} color={colors.primary} />
                <Text style={[styles.sectionButtonText, { color: colors.text, fontWeight: "600" }]}>
                  Profile Settings
                </Text>
              </View>
              <MaterialIcons name="keyboard-arrow-right" size={22} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* 3. App Testing Mode Navigation Button */}
            <TouchableOpacity
              onPress={() => openMenuDetail("testing")}
              style={[
                styles.menuSectionButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.sectionButtonLeft}>
                <MaterialIcons name="science" size={20} color={colors.primary} />
                <Text style={[styles.sectionButtonText, { color: colors.text, fontWeight: "600" }]}>
                  App Testing Mode
                </Text>
              </View>
              <MaterialIcons name="keyboard-arrow-right" size={22} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* 4. About E-Split Navigation Button */}
            <TouchableOpacity
              onPress={() => openMenuDetail("about")}
              style={[
                styles.menuSectionButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.sectionButtonLeft}>
                <MaterialIcons name="info-outline" size={20} color={colors.primary} />
                <Text style={[styles.sectionButtonText, { color: colors.text, fontWeight: "600" }]}>
                  About E-Split
                </Text>
              </View>
              <MaterialIcons name="keyboard-arrow-right" size={22} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.footerContainer}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Version 1.2.0 • Built with Expo Go
              </Text>
              <Text style={[styles.designerSignature, { color: colors.primary }]}>
                Designed by Suresh Sundarram
              </Text>
            </View>
          </ScrollView>
        </LeftDrawer>

        {/* Details View Modal with Background Shadow */}
        {Platform.OS === "web" && activeDetailsMenu !== null ? (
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
            {renderDetailModalContent()}
          </View>
        ) : (
          <Modal
            transparent
            visible={activeDetailsMenu !== null}
            onRequestClose={closeMenuDetail}
            animationType="fade"
          >
            {renderDetailModalContent()}
          </Modal>
        )}

        {/* Screen Content Wrapper with slide/scale anims */}
        <Animated.View
          style={[
            styles.contentWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {renderActiveScreen()}
        </Animated.View>

        {/* Bottom Custom Tab Bar */}
        <TabBar activeTab={activeTab} onTabPress={handleTabPress} />
      </SafeAreaView>
      )}
    </WebDeviceFrame>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  webWorkspace: {
    flex: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  deviceFrame: {
    borderWidth: 10,
    borderRadius: 38,
    overflow: "hidden",
    backgroundColor: "#000000",
    position: "relative",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 20,
  },
  cameraPunch: {
    position: "absolute",
    top: 8,
    left: "50%",
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#111111",
    zIndex: 1000,
  },
  simulatedStatusBar: {
    height: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 2,
    zIndex: 999,
  },
  statusBarTime: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  statusBarIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  deviceScreen: {
    flex: 1,
    width: "100%",
  },
  simulatedBottomBar: {
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 4,
    zIndex: 999,
  },
  gesturePill: {
    width: 80,
    height: 4,
    borderRadius: 2,
  },
  navbar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 0,
    marginTop: 8, // Shift header down slightly on iOS and Web
    ...Platform.select({
      android: {
        marginTop: 40, // Increased from 32 to shift further down on Android
      },
    }),
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  logoText: {
    fontSize: 20,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
    letterSpacing: -0.5,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  contentWrapper: {
    flex: 1,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
    zIndex: 2,
  },
  leftNav: {
    flexDirection: "row",
    alignItems: "center",
  },
  rightNav: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  modalScroll: {
    maxHeight: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  textInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 12,
  },
  menuDivider: {
    height: 1,
    width: "100%",
    marginVertical: 16,
  },
  modeDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  modeBtnContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 6,
  },
  saveButton: {
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  aboutDescription: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  footerContainer: {
    marginTop: 24,
    alignItems: "center",
    paddingBottom: 24,
  },
  footerText: {
    fontSize: 10,
  },
  designerSignature: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 4,
  },
  bottomFadeOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
    zIndex: 6,
    elevation: 6,
  },
  menuSectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  menuSectionButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  sectionButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionButtonText: {
    fontSize: 14,
    marginLeft: 12,
  },
  menuSectionDetailsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    marginTop: -4,
  },
  detailModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  detailModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  detailModalKeyboardView: {
    width: "100%",
  },
  detailModalSheet: {
    width: "100%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 24,
  },
  detailDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  detailModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  detailHeaderIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  detailModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  detailModalScroll: {
    width: "100%",
    flexShrink: 1,
  },
  detailModalContent: {
    width: "100%",
    paddingBottom: 16,
  },
  detailModalSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  belowLineDateTimeContainer: {
    alignItems: "flex-end",
    marginRight: 10,
  },
  belowLineDateText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  belowLineTimeText: {
    fontSize: 9,
    fontWeight: "600",
    marginTop: 1,
    letterSpacing: 0.5,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: "#3F1F81",
    justifyContent: "center",
    alignItems: "center",
  },
  splashContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  splashTextContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 18,
  },
  splashTextFixed: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  splashTextSlide: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  splashMeasurementText: {
    fontSize: 34,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
});
