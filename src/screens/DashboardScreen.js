import React, { useContext, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  TouchableOpacity,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";
import { MaterialCard } from "../components/MaterialCard";
import { CategoryIcon } from "../components/CategoryIcon";
import { FAB } from "../components/FAB";
import { LinearGradient } from "expo-linear-gradient";

export const DashboardScreen = () => {
  const {
    themeMode,
    expenses,
    getOutofPocket,
    getNetSplitBalance,
    getMyTotalSpend,
    getMyTotalSpendAllGroups,
    getPersonalTotalSpend,
    getPersonalCategorySpends,
    userProfile,
    setActiveTab,
    setShouldOpenAddModal,
    groupDetails,
  } = useContext(AppContext);

  const colors = themeMode === "light" ? lightTheme : darkTheme;

  const personalTotalSpend = getPersonalTotalSpend();
  const personalCategorySpends = getPersonalCategorySpends();
  const groupSplitShare = getMyTotalSpendAllGroups();
  const combinedTotalSpend = personalTotalSpend + groupSplitShare;
  const outOfPocket = getOutofPocket();
  const netSplit = getNetSplitBalance();
  
  const firstName = userProfile?.name ? userProfile.name.split(" ")[0] : "User";

  // Animations
  const headerFadeAnim = useRef(new Animated.Value(0)).current;
  const cardsScaleAnim = useRef(new Animated.Value(0.9)).current;
  const progressAnims = {
    Food: useRef(new Animated.Value(0)).current,
    Travel: useRef(new Animated.Value(0)).current,
    Shopping: useRef(new Animated.Value(0)).current,
    Bills: useRef(new Animated.Value(0)).current,
    Leisure: useRef(new Animated.Value(0)).current,
    Other: useRef(new Animated.Value(0)).current,
  };

  useEffect(() => {
    // Header & Cards entries
    Animated.parallel([
      Animated.timing(headerFadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(cardsScaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate progress bars
    const maxVal = Math.max(...Object.values(personalCategorySpends), 1);
    const anims = Object.keys(personalCategorySpends).map((cat) => {
      const percentage = (personalCategorySpends[cat] / maxVal) || 0;
      return Animated.timing(progressAnims[cat], {
        toValue: percentage,
        duration: 800,
        useNativeDriver: false, // width is not supported by native driver
      });
    });
    Animated.parallel(anims).start();
  }, [personalCategorySpends]);

  const formatRupees = (amount) => {
    const isNegative = amount < 0;
    const absVal = Math.abs(amount).toFixed(2);
    // Simple Indian number formatting helper for Rupee values
    const parts = absVal.split(".");
    let lastThree = parts[0].substring(parts[0].length - 3);
    const otherBits = parts[0].substring(0, parts[0].length - 3);
    if (otherBits !== "") {
      lastThree = "," + lastThree;
    }
    const formattedInt = otherBits.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
    return `${isNegative ? "-" : ""}₹${formattedInt}.${parts[1]}`;
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Header */}
        <Animated.View style={[styles.header, { opacity: headerFadeAnim }]}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Hello, {firstName} 👋</Text>
          </View>
        </Animated.View>

        <Animated.View style={{ transform: [{ scale: cardsScaleAnim }] }}>
          {/* Section 1: Personal Spending */}
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>Personal Spending</Text>
          
          <MaterialCard
            style={[
              styles.mainBalanceCard,
              {
                backgroundColor: colors.primaryContainer,
                borderColor: colors.primary + "20",
                borderWidth: 1,
                marginBottom: 16,
              },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              Total Personal Spend (Out of Pocket + Group Share)
            </Text>
            <Text style={[styles.mainSpendValue, { color: colors.text }]}>
              {formatRupees(combinedTotalSpend)}
            </Text>

            <View style={[styles.cardDivider, { backgroundColor: colors.primary + "30" }]} />

            <View style={styles.cardRow}>
              <View style={styles.cardCol}>
                <Text style={[styles.smallCardLabel, { color: colors.textSecondary }]}>
                  Personal Spends
                </Text>
                <Text style={[styles.smallCardValue, { color: colors.text }]}>
                  {formatRupees(personalTotalSpend)}
                </Text>
              </View>
              <View style={[styles.verticalDivider, { backgroundColor: colors.primary + "30" }]} />
              <View style={styles.cardCol}>
                <Text style={[styles.smallCardLabel, { color: colors.success }]}>
                  Group Split Share
                </Text>
                <Text style={[styles.smallCardValue, { color: colors.success }]}>
                  {formatRupees(groupSplitShare)}
                </Text>
              </View>
            </View>
          </MaterialCard>

          {/* Personal Spend Breakdown Progress bars */}
          <Text style={{ color: colors.textSecondary, marginBottom: 8, fontSize: 11, textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: 0.5 }}>Personal Category Breakdown</Text>
          <MaterialCard outlined style={{ marginBottom: 24 }}>
            {Object.keys(personalCategorySpends).map((cat) => {
              const spend = personalCategorySpends[cat];
              const maxSpend = Math.max(...Object.values(personalCategorySpends), 1);

              return (
                <View key={cat} style={styles.categoryProgressRow}>
                  <CategoryIcon category={cat} size={36} iconSize={18} />
                  <View style={styles.progressDetailContainer}>
                    <View style={styles.progressHeaderRow}>
                      <Text style={[styles.categoryLabel, { color: colors.text }]}>{cat}</Text>
                      <Text style={[styles.categorySpendText, { color: colors.text }]}>
                        {formatRupees(spend)}
                      </Text>
                    </View>
                    {/* Progress Bar Container */}
                    <View
                      style={[
                        styles.progressBarTrack,
                        { backgroundColor: colors.surfaceVariant },
                      ]}
                    >
                      <Animated.View
                        style={[
                          styles.progressBarFill,
                          {
                            backgroundColor: colors.categories[cat]?.icon || colors.primary,
                            width: progressAnims[cat].interpolate({
                              inputRange: [0, 1],
                              outputRange: ["0%", "100%"],
                            }),
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </MaterialCard>

          {/* Section 2: Split Group Status */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0, marginBottom: 0 }]}>Split Group Status</Text>
            {groupDetails?.name ? (
              <View style={{ backgroundColor: colors.primaryContainer, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 }}>
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: "bold" }}>{groupDetails.name}</Text>
              </View>
            ) : null}
          </View>

          <MaterialCard
            style={[
              styles.mainBalanceCard,
              {
                backgroundColor: colors.primaryContainer,
                borderColor: colors.primary + "20",
                borderWidth: 1,
                marginBottom: 20,
              },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              My Group Share (Actual Cost)
            </Text>
            <Text style={[styles.mainSpendValue, { color: colors.text }]}>
              {formatRupees(getMyTotalSpend())}
            </Text>

            <View style={[styles.cardDivider, { backgroundColor: colors.primary + "30" }]} />

            <View style={styles.cardRow}>
              <View style={styles.cardCol}>
                <Text style={[styles.smallCardLabel, { color: colors.textSecondary }]}>
                  Out of Pocket
                </Text>
                <Text style={[styles.smallCardValue, { color: colors.text }]}>
                  {formatRupees(outOfPocket)}
                </Text>
              </View>
              <View style={[styles.verticalDivider, { backgroundColor: colors.primary + "30" }]} />
              <View style={styles.cardCol}>
                <Text style={[styles.smallCardLabel, { color: colors.textSecondary }]}>
                  Net Split Status
                </Text>
                <Text
                  style={[
                    styles.smallCardValue,
                    { color: netSplit >= 0 ? colors.success : colors.error },
                  ]}
                >
                  {netSplit >= 0 ? "+" : ""}
                  {formatRupees(netSplit)}
                </Text>
              </View>
            </View>

            {/* Alert Status Info */}
            <Text
              style={[
                styles.statusText,
                { color: netSplit >= 0 ? colors.success : colors.error },
              ]}
            >
              {netSplit >= 0
                ? "✨ Others owe you money overall in this group."
                : "⚠️ You owe money to others overall in this group."}
            </Text>
          </MaterialCard>
        </Animated.View>

        {/* Recent Activity */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Group Transactions</Text>
        {expenses.slice(0, 3).map((exp) => {
          const isUserPayer = exp.paidBy === "You";
          let relativeSplitText = "";
          
          if (exp.isSplit) {
            const splitWithCount = exp.splitWith ? exp.splitWith.length : 1;
            const splitWithIncludesYou = exp.splitWith ? exp.splitWith.includes("You") : true;
            if (isUserPayer) {
              const othersCount = splitWithCount - (splitWithIncludesYou ? 1 : 0);
              relativeSplitText = `Paid by You • Split with ${othersCount} friend${othersCount > 1 ? "s" : ""}`;
            } else {
              relativeSplitText = `Paid by ${exp.paidBy} • You owe a share`;
            }
          } else {
            relativeSplitText = isUserPayer ? "Personal Expense" : `Paid by ${exp.paidBy} (non-split)`;
          }

          // What the user is actually responsible for paying
          let myShare = 0;
          if (exp.isSplit) {
            const splitWithCount = exp.splitWith ? exp.splitWith.length : 1;
            const splitWithIncludesYou = exp.splitWith ? exp.splitWith.includes("You") : true;
            if (splitWithIncludesYou) {
              myShare = exp.amount / splitWithCount;
            }
          } else {
            if (exp.paidBy === "You") {
              myShare = exp.amount;
            }
          }

          return (
            <MaterialCard key={exp.id} style={styles.recentItemCard} outlined>
              <View style={styles.recentItemRow}>
                <CategoryIcon category={exp.category} size={40} iconSize={20} />
                <View style={styles.recentItemMain}>
                  <Text
                    style={[styles.recentItemTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {exp.description}
                  </Text>
                  <Text style={[styles.recentItemDesc, { color: colors.textSecondary }]}>
                    {relativeSplitText}
                  </Text>
                </View>
                <View style={styles.recentItemRight}>
                  <Text style={[styles.recentItemAmount, { color: colors.text }]}>
                    {formatRupees(myShare)}
                  </Text>
                  {exp.isSplit && (
                    <Text
                      style={[
                        styles.recentItemBadge,
                        {
                          color: isUserPayer ? colors.success : colors.error,
                          backgroundColor: isUserPayer ? colors.success + "15" : colors.error + "15",
                        },
                      ]}
                    >
                      {isUserPayer ? "Owed" : "Owes"}
                    </Text>
                  )}
                </View>
              </View>
            </MaterialCard>
          );
        })}
        {expenses.length === 0 && (
          <Text style={[styles.noExpensesText, { color: colors.textSecondary }]}>
            No group expenses recorded yet.
          </Text>
        )}
      </ScrollView>



      <FAB
        onPress={() => {
          setActiveTab(1);
          setShouldOpenAddModal(true);
        }}
        icon="add"
        label="Add Spend"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 130, // Offset bottom tab bar
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  mainBalanceCard: {
    padding: 24,
    borderRadius: 24,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  mainSpendValue: {
    fontSize: 36,
    fontWeight: "bold",
    marginVertical: 8,
    letterSpacing: -1,
  },
  cardDivider: {
    height: 1,
    width: "100%",
    marginVertical: 16,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardCol: {
    flex: 1,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    marginHorizontal: 16,
  },
  smallCardLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  smallCardValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 10,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  categoryProgressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  progressDetailContainer: {
    flex: 1,
    marginLeft: 12,
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  categorySpendText: {
    fontSize: 13,
    fontWeight: "bold",
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    width: "100%",
    overflow: "hidden",
    flexDirection: "row", // Needed for animated flex to work
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  recentItemCard: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 16,
  },
  recentItemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  recentItemMain: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  recentItemTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  recentItemDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  recentItemRight: {
    alignItems: "flex-end",
  },
  recentItemAmount: {
    fontSize: 15,
    fontWeight: "bold",
  },
  recentItemBadge: {
    fontSize: 9,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    overflow: "hidden",
  },
  noExpensesText: {
    textAlign: "center",
    fontSize: 14,
    marginVertical: 24,
  },
  quickAddContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  quickAddCard: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  quickAddText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },

});
