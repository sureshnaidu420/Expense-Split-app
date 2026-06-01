import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Switch,
  Alert,
  Animated,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";
import { MaterialCard } from "../components/MaterialCard";
import { CategoryIcon } from "../components/CategoryIcon";
import { FAB } from "../components/FAB";
import { CustomModal } from "../components/CustomModal";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarPicker } from "../components/CalendarPicker";

const CATEGORIES = ["All", "Food", "Travel", "Shopping", "Bills", "Leisure", "Other"];
const EXPENSE_CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Leisure", "Other"];

export const ExpensesScreen = () => {
  const {
    themeMode,
    expenses,
    people,
    addExpense,
    deleteExpense,
    groupDetails,
    shouldOpenAddModal,
    setShouldOpenAddModal,
    groups,
    activeGroupId,
    setActiveGroupId,
    addGroup,
    personalExpenses,
    setActiveTab,
  } = useContext(AppContext);

  const colors = themeMode === "light" ? lightTheme : darkTheme;

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Add Expense form state
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);

  useEffect(() => {
    if (shouldOpenAddModal) {
      setModalVisible(true);
      setShouldOpenAddModal(false);
    }
  }, [shouldOpenAddModal]);

  const handleSubmit = () => {
    if (!description.trim()) {
      Alert.alert("Error", "Please enter an expense description.");
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Error", "Please enter a valid expense amount.");
      return;
    }

    const trimmedDate = date.trim() || new Date().toISOString().split("T")[0];
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(trimmedDate)) {
      Alert.alert("Error", "Please enter a valid date in YYYY-MM-DD format.");
      return;
    }

    addExpense({
      description: description.trim(),
      amount: numAmount,
      category,
      paidBy: "You",
      isSplit: false,
      splitWith: ["You"],
      date: trimmedDate,
      groupId: "personal",
    });

    // Reset Form
    setDescription("");
    setAmount("");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);
    setModalVisible(false);
  };

  // Filtered Expense list (only personal expenses shown on this screen)
  const filteredExpenses = personalExpenses.filter((exp) => {
    const matchesSearch = exp.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "All" || exp.category === activeCategory;
    return matchesSearch && matchesCategory;
  });


  const formatRupees = (amt) => {
    const parts = Number(amt).toFixed(2).split(".");
    let lastThree = parts[0].substring(parts[0].length - 3);
    const otherBits = parts[0].substring(0, parts[0].length - 3);
    if (otherBits !== "") {
      lastThree = "," + lastThree;
    }
    const formattedInt = otherBits.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
    return `₹${formattedInt}.${parts[1]}`;
  };

  const formatHeaderDate = (dateStr) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length !== 3) return dateStr;
      
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1;
      const day = parseInt(parts[2]);
      const dateObj = new Date(year, month, day);
      
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      
      const formattedDate = dateObj.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
      });

      if (dateStr === todayStr) {
        return `Today • ${formattedDate}`;
      } else if (dateStr === yesterdayStr) {
        return `Yesterday • ${formattedDate}`;
      } else {
        return formattedDate;
      }
    } catch (e) {
      return dateStr;
    }
  };

  // Grouped and sorted expenses by date
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.id.localeCompare(a.id);
  });

  const groupedExpenses = sortedExpenses.reduce((groups, exp) => {
    const dateVal = exp.date || new Date().toISOString().split("T")[0];
    if (!groups[dateVal]) {
      groups[dateVal] = [];
    }
    groups[dateVal].push(exp);
    return groups;
  }, {});

  // Create flat array for FlatList
  const flatListData = [];
  Object.keys(groupedExpenses)
    .sort((a, b) => b.localeCompare(a))
    .forEach((dateStr) => {
      flatListData.push({ type: "header", date: dateStr });
      groupedExpenses[dateStr].forEach((item) => {
        flatListData.push({ type: "item", item });
      });
    });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header bar */}
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
          <Text style={[styles.title, { color: colors.text }]}>Expenses</Text>
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Overview of your personal / independent expenses
        </Text>
      </View>

      {/* Search Bar Input */}
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <MaterialIcons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          placeholder="Search expenses..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <MaterialIcons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal Category Filters */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? colors.primaryContainer : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    {
                      color: isSelected ? colors.primary : colors.textSecondary,
                      fontWeight: isSelected ? "700" : "500",
                    },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Expenses Log List */}
      <FlatList
        data={flatListData}
        keyExtractor={(item, index) => item.type === "header" ? `h-${item.date}-${index}` : item.item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <View style={[styles.dateHeader, { borderBottomColor: colors.border }]}>
                <MaterialIcons name="date-range" size={16} color={colors.primary} />
                <Text style={[styles.dateHeaderText, { color: colors.textSecondary }]}>
                  {formatHeaderDate(item.date)}
                </Text>
              </View>
            );
          }

          const expItem = item.item;
          const isUserPayer = expItem.paidBy === "You";
          let splitShareText = "";
          
          if (expItem.isSplit) {
            const splitWithCount = expItem.splitWith ? expItem.splitWith.length : 1;
            const splitWithIncludesYou = expItem.splitWith ? expItem.splitWith.includes("You") : true;
            const othersCount = splitWithCount - (splitWithIncludesYou ? 1 : 0);
            splitShareText = `Paid by ${expItem.paidBy} • Shared with ${splitWithCount} people`;
          } else {
            splitShareText = `Paid by ${expItem.paidBy} • Personal`;
          }

          // Calculate how much the user paid out of pocket, and how much they owe or are owed
          let footerText = "";
          let footerColor = colors.textSecondary;
          if (expItem.isSplit) {
            const splitWithCount = expItem.splitWith ? expItem.splitWith.length : 1;
            const splitWithIncludesYou = expItem.splitWith ? expItem.splitWith.includes("You") : true;
            const shareAmount = expItem.amount / splitWithCount;
            if (isUserPayer) {
              const netOwed = expItem.amount - (splitWithIncludesYou ? shareAmount : 0);
              footerText = `You paid ${formatRupees(expItem.amount)} (You are owed ${formatRupees(netOwed)})`;
              footerColor = colors.success;
            } else {
              if (splitWithIncludesYou) {
                footerText = `You owe ${expItem.paidBy} ${formatRupees(shareAmount)}`;
                footerColor = colors.error;
              } else {
                footerText = "You are not involved in this split";
              }
            }
          } else {
            footerText = isUserPayer ? "Your personal expense" : `${expItem.paidBy}'s personal expense`;
          }

          return (
            <MaterialCard style={styles.card} outlined>
              <View style={styles.cardHeader}>
                <CategoryIcon category={expItem.category} size={42} iconSize={20} />
                <View style={styles.cardMain}>
                  <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                    {expItem.description}
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                    {splitShareText}
                  </Text>
                </View>
                <View style={styles.cardRight}>
                  <Text style={[styles.cardAmount, { color: colors.text }]}>
                    {formatRupees(expItem.amount)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => deleteExpense(expItem.id)}
                    style={styles.deleteButton}
                  >
                    <MaterialIcons name="delete-outline" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />
              <View style={styles.cardFooter}>
                <Text style={[styles.cardFooterText, { color: footerColor }]}>
                  {footerText}
                </Text>
                <Text style={[styles.cardDate, { color: colors.textSecondary }]}>
                  {expItem.date}
                </Text>
              </View>
            </MaterialCard>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="receipt-long" size={64} color={colors.textSecondary + "40"} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No transactions match your search/filter.
            </Text>
          </View>
        }
      />



      {/* Floating Action Button */}
      <FAB onPress={() => setModalVisible(true)} icon="add" label="Add Spend" />

      {/* Add Expense Form Sheet */}
      <CustomModal visible={modalVisible} onClose={() => setModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Add Expense</Text>
        
        <ScrollView
          style={styles.modalScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Regular Expense Input Fields */}
          <View>
            {/* Amount input */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Amount</Text>
            <View style={[styles.amountInputContainer, { borderBottomColor: colors.primary }]}>
              <Text style={[styles.rupeeSymbol, { color: colors.primary }]}>₹</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor={colors.textSecondary + "60"}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
                style={[styles.amountInput, { color: colors.text }]}
                autoFocus
              />
            </View>

            {/* Description input */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>What was this for?</Text>
            <TextInput
              placeholder="e.g. Dinner, Rent, Grocery"
              placeholderTextColor={colors.textSecondary + "60"}
              value={description}
              onChangeText={setDescription}
              style={[
                styles.textInput,
                { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
              ]}
            />

            {/* Date Selection */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Date</Text>
            <CalendarPicker
              selectedDate={date}
              onSelectDate={(newDate) => setDate(newDate)}
            />

            {/* Category Chip Selector */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Category</Text>
            <View style={styles.categoryGrid}>
              {EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.categoryGridChip,
                      {
                        backgroundColor: isSelected ? colors.primaryContainer : colors.surface,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <CategoryIcon category={cat} size={28} iconSize={14} />
                    <Text
                      style={[
                        styles.categoryGridText,
                        {
                          color: isSelected ? colors.primary : colors.text,
                          fontWeight: isSelected ? "700" : "500",
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

          </View>
        </ScrollView>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={[styles.saveButton, { backgroundColor: colors.buttonBackground }]}
        >
          <Text style={[styles.saveButtonText, { color: colors.buttonText }]}>Add Spend</Text>
        </TouchableOpacity>
      </CustomModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    letterSpacing: -0.5,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },
  categoriesWrapper: {
    marginBottom: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 130, // Offset bottom tab bar
  },
  dateHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    marginTop: 16,
    marginBottom: 6,
    borderBottomWidth: 1,
  },
  dateHeaderText: {
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  card: {
    padding: 14,
    marginVertical: 6,
    borderRadius: 18,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardMain: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  cardRight: {
    alignItems: "flex-end",
    flexDirection: "row",
  },
  cardAmount: {
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 10,
  },
  deleteButton: {
    padding: 4,
  },
  cardDivider: {
    height: 1,
    width: "100%",
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardFooterText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  cardDate: {
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 16,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  modalScroll: {
    maxHeight: "100%",
    flexShrink: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    marginBottom: 16,
    paddingBottom: 6,
  },
  rupeeSymbol: {
    fontSize: 32,
    fontWeight: "bold",
    marginRight: 8,
  },
  amountInput: {
    fontSize: 32,
    fontWeight: "bold",
    flex: 1,
    padding: 0,
  },
  textInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 8,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryGridChip: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 6,
  },
  categoryGridText: {
    fontSize: 13,
    marginLeft: 8,
  },
  peopleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 4,
  },
  personChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  personChipText: {
    fontSize: 13,
  },
  splitToggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 12,
  },
  splitToggleTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  splitToggleDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  splitSelectorContainer: {
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
  },
  checkboxNameContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  customCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  splitSharePreview: {
    fontSize: 13,
    fontWeight: "bold",
  },
  saveButton: {
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

});
