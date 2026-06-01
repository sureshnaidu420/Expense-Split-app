import React, { useContext, useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Animated,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";
import { MaterialCard } from "../components/MaterialCard";
import { CustomModal } from "../components/CustomModal";
import { LinearGradient } from "expo-linear-gradient";
import { CategoryIcon } from "../components/CategoryIcon";
import { CalendarPicker } from "../components/CalendarPicker";

const EXPENSE_CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Leisure", "Other"];

export const SplitScreen = () => {
  const {
    themeMode,
    people,
    addPerson,
    removePerson,
    getSimplifiedDebts,
    settleDebt,
    userProfile,
    groupDetails,
    shouldOpenSettleModal,
    setShouldOpenSettleModal,
    groups,
    activeGroupId,
    setActiveGroupId,
    addGroup,
    deleteGroup,
    updateGroupDetails,
    expenses,
    addExpense,
    getMyTotalSpend,
    getOutofPocket,
    getNetSplitBalance,
    setActiveTab,
    setShouldOpenAddModal,
  } = useContext(AppContext);

  const colors = themeMode === "light" ? lightTheme : darkTheme;
  const debts = getSimplifiedDebts();
  const netSplit = getNetSplitBalance();
  const outOfPocket = getOutofPocket();

  // Add Member form state
  const [memberModalVisible, setMemberModalVisible] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  // Add Group-Split Spend local modal state
  const [addSpendModalVisible, setAddSpendModalVisible] = useState(false);
  const [spendAmount, setSpendAmount] = useState("");
  const [spendDescription, setSpendDescription] = useState("");
  const [spendCategory, setSpendCategory] = useState("Food");
  const [spendGroupId, setSpendGroupId] = useState(activeGroupId);
  const [spendSplitWith, setSpendSplitWith] = useState(["You"]);
  const [spendDate, setSpendDate] = useState(() => new Date().toISOString().split("T")[0]);

  // Inline Add Group state (within local spend modal)
  const [spendShowNewGroupInput, setSpendShowNewGroupInput] = useState(false);
  const [spendNewGroupName, setSpendNewGroupName] = useState("");
  const [spendInlineMembers, setSpendInlineMembers] = useState(["You"]);
  const [spendInlineMemberInput, setSpendInlineMemberInput] = useState("");

  // Sync state values when modal is opened or activeGroupId changes
  useEffect(() => {
    if (activeGroupId && activeGroupId !== "") {
      setSpendGroupId(activeGroupId);
      const grp = groups.find(g => g.id === activeGroupId);
      setSpendSplitWith(grp ? [...grp.members] : ["You"]);
    }
  }, [activeGroupId, groups]);

  const handleSpendGroupChange = (id) => {
    setSpendGroupId(id);
    setSpendShowNewGroupInput(false);
    if (id === "personal") {
      setSpendSplitWith(["You"]);
    } else {
      const grp = groups.find(g => g.id === id);
      if (grp) {
        setSpendSplitWith([...grp.members]);
      } else {
        setSpendSplitWith(["You"]);
      }
    }
  };

  const handleSpendAddInlineMember = () => {
    const trimmed = spendInlineMemberInput.trim();
    if (!trimmed) {
      Alert.alert("Error", "Member name cannot be empty.");
      return;
    }
    if (spendInlineMembers.includes(trimmed)) {
      Alert.alert("Error", "Member already added.");
      return;
    }
    setSpendInlineMembers([...spendInlineMembers, trimmed]);
    setSpendInlineMemberInput("");
  };

  const handleSpendRemoveInlineMember = (name) => {
    if (name === "You") return;
    setSpendInlineMembers(spendInlineMembers.filter(m => m !== name));
  };

  const handleSpendCreateGroupInline = () => {
    const trimmed = spendNewGroupName.trim();
    if (!trimmed) {
      Alert.alert("Error", "Group Name cannot be empty.");
      return;
    }
    if (spendInlineMembers.length < 2) {
      Alert.alert("Requirement", "At least 2 members (including \"You\") are required to create a group.");
      return;
    }
    const newGrp = addGroup(trimmed, "June 2026", spendInlineMembers);
    setSpendGroupId(newGrp.id);
    setSpendSplitWith([...spendInlineMembers]);
    setSpendNewGroupName("");
    setSpendInlineMembers(["You"]);
    setSpendInlineMemberInput("");
    setSpendShowNewGroupInput(false);
  };

  const handleSpendTogglePersonInSplit = (person) => {
    if (spendSplitWith.includes(person)) {
      if (spendSplitWith.length > 1) {
        setSpendSplitWith(spendSplitWith.filter((p) => p !== person));
      } else {
        Alert.alert("Requirement", "At least one person must be involved in the expense.");
      }
    } else {
      setSpendSplitWith([...spendSplitWith, person]);
    }
  };

  const handleSpendSubmit = () => {
    if (!spendDescription.trim()) {
      Alert.alert("Error", "Please enter an expense description.");
      return;
    }
    const numAmount = parseFloat(spendAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Error", "Please enter a valid expense amount.");
      return;
    }

    const trimmedDate = spendDate.trim() || new Date().toISOString().split("T")[0];
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(trimmedDate)) {
      Alert.alert("Error", "Please enter a valid date in YYYY-MM-DD format.");
      return;
    }

    if (spendGroupId !== "personal" && spendSplitWith.length === 0) {
      Alert.alert("Error", "Please select at least one person to split the expense with.");
      return;
    }

    const isSplitExpense = spendGroupId === "personal" ? false : !(spendSplitWith.length === 1 && spendSplitWith[0] === "You");
    const finalSplit = spendGroupId === "personal" ? ["You"] : spendSplitWith;

    addExpense({
      description: spendDescription.trim(),
      amount: numAmount,
      category: spendCategory,
      paidBy: "You",
      isSplit: isSplitExpense,
      splitWith: finalSplit,
      date: trimmedDate,
      groupId: spendGroupId,
    });

    // Reset Form
    setSpendDescription("");
    setSpendAmount("");
    setSpendCategory("Food");
    setSpendDate(new Date().toISOString().split("T")[0]);
    setAddSpendModalVisible(false);

    // Switch active group if it was a group expense
    if (spendGroupId !== "personal" && spendGroupId !== activeGroupId) {
      setActiveGroupId(spendGroupId);
    }
    Alert.alert("Success", "Split group expense added successfully!");
  };

  const [fabExpanded, setFabExpanded] = useState(false);

  const fabAnim = useRef(new Animated.Value(0)).current;
  const menuAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (fabExpanded) {
      Animated.parallel([
        Animated.spring(fabAnim, {
          toValue: 1,
          useNativeDriver: true,
          bounciness: 4,
          speed: 12,
        }),
        Animated.spring(menuAnim, {
          toValue: 1,
          useNativeDriver: true,
          bounciness: 5,
          speed: 10,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(fabAnim, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
          speed: 12,
        }),
        Animated.spring(menuAnim, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
          speed: 14,
        })
      ]).start();
    }
  }, [fabExpanded]);

  const rotateInterpolate = fabAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  const makeRowStyle = (anim) => {
    return {
      opacity: anim,
      transform: [
        {
          translateY: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [30, 0],
          }),
        },
        {
          scale: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.85, 1],
          }),
        },
      ],
    };
  };

  const groupScrollRefVal = useRef(null);
  const scrollHintTimeoutRef = useRef(null);
  const animationTriggeredRef = useRef(false);

  const setGroupScrollRef = (node) => {
    groupScrollRefVal.current = node;
    if (node !== null && groups.length >= 2 && !animationTriggeredRef.current) {
      animationTriggeredRef.current = true;
      let count = 0;

      const triggerScrollHint = () => {
        if (count >= 3) return;
        if (groupScrollRefVal.current) {
          groupScrollRefVal.current.scrollTo({ x: 80, animated: true });
          
          scrollHintTimeoutRef.current = setTimeout(() => {
            if (groupScrollRefVal.current) {
              groupScrollRefVal.current.scrollTo({ x: 0, animated: true });
            }
            count++;
            if (count < 3) {
              scrollHintTimeoutRef.current = setTimeout(triggerScrollHint, 3000);
            }
          }, 800);
        }
      };

      scrollHintTimeoutRef.current = setTimeout(triggerScrollHint, 800);
    }
  };

  useEffect(() => {
    return () => {
      if (scrollHintTimeoutRef.current) {
        clearTimeout(scrollHintTimeoutRef.current);
      }
    };
  }, []);

  // Group Management Modals state
  const [createGroupModalVisible, setCreateGroupModalVisible] = useState(false);
  const [editGroupModalVisible, setEditGroupModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDate, setNewGroupDate] = useState("");
  const [editGroupName, setEditGroupName] = useState("");
  const [editGroupDate, setEditGroupDate] = useState("");
  const [newGroupMembers, setNewGroupMembers] = useState(["You"]);
  const [newMemberNameInput, setNewMemberNameInput] = useState("");

  // Settle Up form state
  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [settleFrom, setSettleFrom] = useState("");
  const [settleToMembers, setSettleToMembers] = useState([]);
  const [settleAmount, setSettleAmount] = useState("");
  const [settleGroupId, setSettleGroupId] = useState(activeGroupId);
  const [showSettleNewGroupInput, setShowSettleNewGroupInput] = useState(false);
  const [settleNewGroupName, setSettleNewGroupName] = useState("");
  const [settleInlineMembers, setSettleInlineMembers] = useState(["You"]);
  const [settleInlineMemberInput, setSettleInlineMemberInput] = useState("");

  const handleSelectSettleFrom = (person, selectedGrpId = settleGroupId) => {
    setSettleFrom(person);
    const grp = groups.find((g) => g.id === selectedGrpId) || groups[0];
    if (grp) {
      // Default to all members except the payer
      const otherMembers = grp.members.filter((m) => m !== person);
      setSettleToMembers(otherMembers);
    } else {
      setSettleToMembers([]);
    }
  };

  const handleToggleSettleToMember = (person) => {
    if (settleToMembers.includes(person)) {
      if (settleToMembers.length > 1) {
        setSettleToMembers(settleToMembers.filter((m) => m !== person));
      } else {
        Alert.alert("Requirement", "At least one person must be selected to split.");
      }
    } else {
      setSettleToMembers([...settleToMembers, person]);
    }
  };

  const handleSettleGroupChange = (id) => {
    setSettleGroupId(id);
    setSettleFrom("");
    setSettleToMembers([]);
    setShowSettleNewGroupInput(false);
  };

  const handleSettleAddNewInlineMember = () => {
    const trimmed = settleInlineMemberInput.trim();
    if (!trimmed) {
      Alert.alert("Error", "Member name cannot be empty.");
      return;
    }
    if (settleInlineMembers.includes(trimmed)) {
      Alert.alert("Error", "Member already added.");
      return;
    }
    setSettleInlineMembers([...settleInlineMembers, trimmed]);
    setSettleInlineMemberInput("");
  };

  const handleSettleRemoveInlineMember = (name) => {
    if (name === "You") return;
    setSettleInlineMembers(settleInlineMembers.filter(m => m !== name));
  };

  const handleSettleCreateGroupInline = () => {
    const trimmed = settleNewGroupName.trim();
    if (!trimmed) {
      Alert.alert("Error", "Group Name cannot be empty.");
      return;
    }
    if (settleInlineMembers.length < 2) {
      Alert.alert("Requirement", "At least 2 members (including \"You\") are required to create a group.");
      return;
    }
    const newGrp = addGroup(trimmed, "June 2026", settleInlineMembers);
    setSettleGroupId(newGrp.id);
    setSettleFrom("");
    setSettleToMembers([]);
    setSettleNewGroupName("");
    setSettleInlineMembers(["You"]);
    setSettleInlineMemberInput("");
    setShowSettleNewGroupInput(false);
  };

  const openCreateGroupModal = () => {
    setNewGroupName("");
    setNewGroupDate("");
    setNewGroupMembers(["You"]);
    setNewMemberNameInput("");
    setCreateGroupModalVisible(true);
  };

  const handleAddNewGroupMember = () => {
    const trimmed = newMemberNameInput.trim();
    if (!trimmed) {
      Alert.alert("Error", "Member name cannot be empty.");
      return;
    }
    if (newGroupMembers.includes(trimmed)) {
      Alert.alert("Error", "Member already added.");
      return;
    }
    setNewGroupMembers([...newGroupMembers, trimmed]);
    setNewMemberNameInput("");
  };

  const handleRemoveNewGroupMember = (name) => {
    if (name === "You") return;
    setNewGroupMembers(newGroupMembers.filter((m) => m !== name));
  };

  const handleCreateGroupSubmit = () => {
    if (!newGroupName.trim()) {
      Alert.alert("Error", "Group Name cannot be empty.");
      return;
    }
    if (newGroupMembers.length < 2) {
      Alert.alert("Requirement", "At least 2 members (including \"You\") are required to create a group.");
      return;
    }
    addGroup(newGroupName.trim(), newGroupDate.trim(), newGroupMembers);
    setCreateGroupModalVisible(false);
    Alert.alert("Group Created", `Group "${newGroupName.trim()}" has been created.`);
  };

  const openEditGroupModal = () => {
    setEditGroupName(groupDetails?.name || "");
    setEditGroupDate(groupDetails?.dateRange || "");
    setEditGroupModalVisible(true);
  };

  const handleEditGroupSubmit = () => {
    if (!editGroupName.trim()) {
      Alert.alert("Error", "Group Name cannot be empty.");
      return;
    }
    updateGroupDetails({
      name: editGroupName.trim(),
      dateRange: editGroupDate.trim()
    });
    setEditGroupModalVisible(false);
    Alert.alert("Saved", "Group details updated successfully!");
  };

  useEffect(() => {
    if (shouldOpenSettleModal) {
      if (people.length <= 1) {
        Alert.alert("No Members Found", "Please add members to continue.");
        setShouldOpenSettleModal(false);
        return;
      }
      setSettleModalVisible(true);
      setShouldOpenSettleModal(false);
    }
  }, [shouldOpenSettleModal, people]);

  const handleAddMemberSubmit = () => {
    const trimmed = newPersonName.trim();
    if (!trimmed) {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }
    if (people.includes(trimmed)) {
      Alert.alert("Error", "Person already exists in the split circle.");
      return;
    }
    addPerson(trimmed);
    setNewPersonName("");
    setMemberModalVisible(false);
  };

  const handleRemoveMember = (name) => {
    if (name === "You") {
      Alert.alert("Action Denied", "You cannot remove yourself from E-Split.");
      return;
    }
    Alert.alert(
      "Remove Member",
      `Are you sure you want to remove ${name}? Their payments will default to You, and split percentages will be recalculated.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removePerson(name),
        },
      ]
    );
  };

  const handlePressSettleUp = () => {
    if (groups.length === 0) {
      Alert.alert("No Groups Found", "Please create a group first to split expenses.");
      return;
    }
    setSettleGroupId(activeGroupId);
    setSettleFrom("");
    setSettleToMembers([]);
    setSettleAmount("");
    setShowSettleNewGroupInput(false);
    setSettleNewGroupName("");
    setSettleInlineMembers(["You"]);
    setSettleInlineMemberInput("");
    setSettleModalVisible(true);
  };

  const handleQuickSettle = (from, to, amount) => {
    setSettleGroupId(activeGroupId);
    setSettleFrom(from);
    setSettleToMembers([to]);
    setSettleAmount(amount.toString());
    setSettleModalVisible(true);
  };

  const handleSettleSubmit = () => {
    if (!settleFrom) {
      Alert.alert("Error", "Please select who paid.");
      return;
    }
    if (settleToMembers.length === 0) {
      Alert.alert("Error", "Please select who is included in the split.");
      return;
    }
    const numAmount = parseFloat(settleAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Error", "Please enter a valid payment amount.");
      return;
    }

    const finalSplitMembers = [settleFrom, ...settleToMembers];

    addExpense({
      description: `Settle Up: Split Spend`,
      amount: numAmount,
      category: "Other",
      paidBy: settleFrom,
      isSplit: true,
      splitWith: finalSplitMembers,
      date: new Date().toISOString().split("T")[0],
      groupId: settleGroupId,
    });

    // Reset Form
    setSettleFrom("");
    setSettleToMembers([]);
    setSettleAmount("");
    setSettleModalVisible(false);

    if (settleGroupId !== activeGroupId) {
      setActiveGroupId(settleGroupId);
    }
    
    Alert.alert("Settled", "Settlement split logged successfully. Balances have been updated!");
  };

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

  const selectedSettleGroup = groups.find((g) => g.id === settleGroupId) || groups[0] || { id: "1", members: ["You"] };
  const settleGroupPeople = selectedSettleGroup.members;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {groups.length === 0 ? (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 80, paddingHorizontal: 20 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: colors.primary + "15",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <MaterialIcons name="group" size={48} color={colors.primary} />
            </View>
            <Text style={{ fontSize: 22, fontWeight: "bold", color: colors.text, textAlign: "center", marginBottom: 10 }}>
              No Split Groups Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 22, marginBottom: 28 }}>
              Create a group for your flatmates, a weekend trip, or dinner splits. E-Split makes it easy to track who owes whom!
            </Text>
            <TouchableOpacity
              onPress={openCreateGroupModal}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.buttonBackground,
                paddingHorizontal: 24,
                height: 52,
                borderRadius: 26,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                shadowColor: colors.shadow || "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 4,
              }}
            >
              <MaterialIcons name="group-add" size={20} color={colors.buttonText} style={{ marginRight: 8 }} />
              <Text style={{ color: colors.buttonText, fontWeight: "bold", fontSize: 15 }}>
                Create First Group
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            {/* Split Group Status Card */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 12 }}>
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

            {/* Select Split Group Cards */}
            <View style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: colors.textSecondary, marginBottom: 10, letterSpacing: 0.5 }}>
                Your Split Groups
              </Text>
              <ScrollView ref={setGroupScrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
                {groups.map((g) => {
                  const isActive = g.id === activeGroupId;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      onPress={() => setActiveGroupId(g.id)}
                      activeOpacity={0.8}
                      style={{
                        width: 150,
                        height: 90,
                        padding: 14,
                        borderRadius: 16,
                        borderWidth: 1.5,
                        backgroundColor: isActive ? colors.primaryContainer : colors.surface,
                        borderColor: isActive ? colors.primary : colors.border,
                        marginRight: 10,
                        justifyContent: "space-between",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: isActive ? 0.1 : 0.03,
                        shadowRadius: 4,
                        elevation: isActive ? 3 : 1,
                      }}
                    >
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <View
                          style={{
                            padding: 6,
                            borderRadius: 8,
                            backgroundColor: isActive ? colors.primary + "15" : colors.surfaceVariant,
                          }}
                        >
                          <MaterialIcons name="group" size={20} color={isActive ? colors.primary : colors.textSecondary} />
                        </View>
                        {isActive && (
                          <MaterialIcons name="check-circle" size={16} color={colors.primary} />
                        )}
                      </View>
                      <Text
                        numberOfLines={2}
                        style={{
                          color: colors.text,
                          fontWeight: "bold",
                          fontSize: 14,
                          lineHeight: 18,
                        }}
                      >
                        {g.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                
                {/* Quick Add Group Card */}
                <TouchableOpacity
                  onPress={openCreateGroupModal}
                  activeOpacity={0.8}
                  style={{
                    width: 150,
                    height: 90,
                    padding: 14,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderStyle: "dashed",
                    backgroundColor: colors.surface,
                    borderColor: colors.primary,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MaterialIcons name="group-add" size={24} color={colors.primary} style={{ marginBottom: 6 }} />
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "bold",
                      fontSize: 13,
                    }}
                  >
                    New Group
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>

            {/* Group Info Header Card */}
            <MaterialCard style={{ padding: 16, marginBottom: 20, borderRadius: 20, backgroundColor: colors.surfaceVariant + "15", borderWidth: 1, borderColor: colors.border }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <Text style={{ fontSize: 18, fontWeight: "bold", color: colors.text }}>{groupDetails?.name || "Active Group"}</Text>
                  {groupDetails?.dateRange ? (
                    <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>{groupDetails.dateRange}</Text>
                  ) : null}
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <TouchableOpacity
                    onPress={openEditGroupModal}
                    style={{ padding: 8, backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, marginRight: 8 }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="edit" size={18} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => deleteGroup(activeGroupId)}
                    style={{ padding: 8, backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, marginRight: 8 }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="delete-outline" size={18} color={colors.error} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={openCreateGroupModal}
                    style={{ padding: 8, backgroundColor: colors.buttonBackground, borderRadius: 8 }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="group-add" size={18} color={colors.buttonText} />
                  </TouchableOpacity>
                </View>
              </View>
            </MaterialCard>

            {/* Debts Summary Card */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Who Owes Whom</Text>
            <MaterialCard style={styles.debtsCard}>
              {debts.length === 0 ? (
                <View style={styles.noDebtsContainer}>
                  <MaterialIcons name="done-all" size={48} color={colors.success} />
                  <Text style={[styles.noDebtsTitle, { color: colors.text }]}>All Settled Up!</Text>
                  <Text style={[styles.noDebtsDesc, { color: colors.textSecondary }]}>
                    No outstanding balances remain in your split circle.
                  </Text>
                </View>
              ) : (
                debts.map((debt, index) => {
                  const isUserDebtor = debt.from === "You";
                  const isUserCreditor = debt.to === "You";

                  return (
                    <View key={index}>
                      <View style={styles.debtRow}>
                        <View style={styles.debtMain}>
                          <View style={styles.avatarRow}>
                            <View
                              style={[
                                styles.avatar,
                                {
                                  backgroundColor: isUserDebtor
                                    ? colors.error + "15"
                                    : isUserCreditor
                                    ? colors.success + "15"
                                    : colors.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.avatarText,
                                  {
                                    color: isUserDebtor
                                      ? colors.error
                                      : isUserCreditor
                                      ? colors.success
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {(debt.from ? debt.from[0] : "?").toUpperCase()}
                              </Text>
                            </View>
                            <View style={styles.debtTextWrapper}>
                              <Text style={[styles.debtText, { color: colors.text }]}>
                                <Text style={styles.boldText}>{debt.from}</Text> owes{" "}
                                <Text style={styles.boldText}>{debt.to}</Text>
                              </Text>
                              <Text style={[styles.debtSubtext, { color: colors.textSecondary }]}>
                                {isUserDebtor
                                  ? "You need to pay"
                                  : isUserCreditor
                                  ? `You should receive ${userProfile?.upiId ? `• UPI: ${userProfile.upiId}` : ""}`
                                  : "Indirect debt"}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.debtRight}>
                          <Text
                            style={[
                              styles.debtAmount,
                              { color: isUserDebtor ? colors.error : isUserCreditor ? colors.success : colors.text },
                            ]}
                          >
                            {formatRupees(debt.amount)}
                          </Text>
                          <TouchableOpacity
                            onPress={() => handleQuickSettle(debt.from, debt.to, debt.amount)}
                            style={[
                              styles.quickSettleBtn,
                              {
                                backgroundColor: colors.primaryContainer,
                              },
                            ]}
                          >
                            <Text style={[styles.quickSettleText, { color: colors.primary }]}>
                              Settle
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      {index < debts.length - 1 && (
                        <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
                      )}
                    </View>
                  );
                })
              )}
            </MaterialCard>

            {/* Group Spends Log (Overall Expenses) */}
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
              Group Spends Log ({expenses.length})
            </Text>
            {expenses.length === 0 ? (
              <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 24 }}>
                <MaterialIcons name="receipt-long" size={48} color={colors.textSecondary + "40"} />
                <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>
                  No group expenses recorded yet.
                </Text>
              </View>
            ) : (
              expenses.map((exp) => {
                const isUserPayer = exp.paidBy === "You";
                const splitWithCount = exp.splitWith ? exp.splitWith.length : 1;
                const splitWithIncludesYou = exp.splitWith ? exp.splitWith.includes("You") : true;
                const othersCount = splitWithCount - (splitWithIncludesYou ? 1 : 0);
                let splitText = exp.isSplit ? `Split with ${othersCount} friend${othersCount > 1 ? "s" : ""}` : "Personal (non-split)";

                return (
                  <MaterialCard key={exp.id} outlined style={{ marginVertical: 6, padding: 12, borderRadius: 16 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 8 }}>
                        <CategoryIcon category={exp.category} size={36} iconSize={18} />
                        <View style={{ marginLeft: 12, flex: 1 }}>
                          <Text style={{ fontSize: 14, fontWeight: "600", color: colors.text }} numberOfLines={1}>
                            {exp.description}
                          </Text>
                          <Text style={{ fontSize: 11, color: colors.textSecondary }} numberOfLines={1}>
                            Paid by {exp.paidBy} • {splitText}
                          </Text>
                        </View>
                      </View>
                      <View style={{ alignItems: "flex-end", marginLeft: 8 }}>
                        <Text style={{ fontSize: 14, fontWeight: "bold", color: colors.text }}>
                          {formatRupees(exp.amount)}
                        </Text>
                        {exp.isSplit && (
                          <Text
                            style={{
                              fontSize: 9,
                              fontWeight: "bold",
                              paddingHorizontal: 6,
                              paddingVertical: 2,
                              borderRadius: 4,
                              marginTop: 4,
                              overflow: "hidden",
                              color: isUserPayer ? colors.success : colors.error,
                              backgroundColor: isUserPayer ? colors.success + "15" : colors.error + "15",
                            }}
                          >
                            {isUserPayer ? "Owed" : "Owes"}
                          </Text>
                        )}
                      </View>
                    </View>
                  </MaterialCard>
                );
              })
            )}

            {/* Group Members List (Moved below Spends Log) */}
            <View style={[styles.membersHeaderRow, { marginTop: 24 }]}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>
                Group Members ({people.length})
              </Text>
              <TouchableOpacity
                onPress={() => setMemberModalVisible(true)}
                style={styles.addMemberHeaderBtn}
              >
                <MaterialIcons name="person-add-alt" size={20} color={colors.primary} />
                <Text style={[styles.addMemberHeaderBtnText, { color: colors.primary }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>

            <MaterialCard outlined style={{ marginBottom: 40 }}>
              {people.map((person, index) => (
                <View key={person}>
                  <View style={styles.memberRow}>
                    <View style={styles.memberLeft}>
                      <View style={[styles.memberAvatar, { backgroundColor: colors.surfaceVariant }]}>
                        <MaterialIcons name="person" size={20} color={colors.textSecondary} />
                      </View>
                      <Text style={[styles.memberName, { color: colors.text }]}>{person}</Text>
                      {person === "You" && (
                        <View style={[styles.selfBadge, { backgroundColor: colors.primaryContainer }]}>
                          <Text style={[styles.selfBadgeText, { color: colors.primary }]}>You</Text>
                        </View>
                      )}
                    </View>

                    {person !== "You" && (
                      <TouchableOpacity
                        onPress={() => handleRemoveMember(person)}
                        style={styles.memberDeleteBtn}
                      >
                        <MaterialIcons name="remove-circle-outline" size={20} color={colors.error} />
                      </TouchableOpacity>
                    )}
                  </View>
                  {index < people.length - 1 && (
                    <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
                  )}
                </View>
              ))}
            </MaterialCard>
          </View>
        )}
      </ScrollView>

      {/* Floating Speed Dial Action Button (only visible when groups exist) */}
      {groups.length > 0 && (
        <>
          {/* Backdrop close overlay with soft dim */}
          {fabExpanded && (
            <Pressable
              style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(10, 5, 20, 0.25)" }]}
              onPress={() => setFabExpanded(false)}
            />
          )}

          {/* Speed Dial Actions Card */}
          <Animated.View
            pointerEvents={fabExpanded ? "auto" : "none"}
            style={[
              styles.speedDialCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              makeRowStyle(menuAnim)
            ]}
          >
            {/* Add Spend action */}
            <TouchableOpacity
              onPress={() => {
                setFabExpanded(false);
                setSpendAmount("");
                setSpendDescription("");
                setSpendCategory("Food");
                setSpendGroupId(activeGroupId || (groups[0] ? groups[0].id : ""));
                const activeGrp = groups.find(g => g.id === (activeGroupId || (groups[0] ? groups[0].id : "")));
                setSpendSplitWith(activeGrp ? [...activeGrp.members] : ["You"]);
                setSpendShowNewGroupInput(false);
                setSpendNewGroupName("");
                setSpendInlineMembers(["You"]);
                setSpendInlineMemberInput("");
                setSpendDate(new Date().toISOString().split("T")[0]);
                setAddSpendModalVisible(true);
              }}
              activeOpacity={0.7}
              style={styles.speedDialRow}
            >
              <View style={[styles.speedDialIconContainer, { backgroundColor: colors.primaryContainer }]}>
                <MaterialIcons name="add" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.speedDialText, { color: colors.text }]}>Add Spend</Text>
            </TouchableOpacity>

            <View style={[styles.menuDivider, { backgroundColor: colors.border + "50" }]} />

            {/* Settle Up action */}
            <TouchableOpacity
              onPress={() => {
                setFabExpanded(false);
                handlePressSettleUp();
              }}
              activeOpacity={0.7}
              style={styles.speedDialRow}
            >
              <View style={[styles.speedDialIconContainer, { backgroundColor: colors.primaryContainer }]}>
                <MaterialIcons name="payment" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.speedDialText, { color: colors.text }]}>Settle Up</Text>
            </TouchableOpacity>

            <View style={[styles.menuDivider, { backgroundColor: colors.border + "50" }]} />

            {/* New Group action */}
            <TouchableOpacity
              onPress={() => {
                setFabExpanded(false);
                openCreateGroupModal();
              }}
              activeOpacity={0.7}
              style={styles.speedDialRow}
            >
              <View style={[styles.speedDialIconContainer, { backgroundColor: colors.primaryContainer }]}>
                <MaterialIcons name="group-add" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.speedDialText, { color: colors.text }]}>New Group</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Main FAB Circle Button */}
          <View style={styles.mainFabContainer}>
            <TouchableOpacity
              onPress={() => setFabExpanded(!fabExpanded)}
              activeOpacity={0.8}
              style={[styles.mainFab, { backgroundColor: colors.buttonBackground }]}
            >
              <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                <MaterialIcons name="add" size={28} color="#FFFFFF" />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Add Group Member Modal */}
      <CustomModal visible={memberModalVisible} onClose={() => setMemberModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Add New Member</Text>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Person's Name</Text>
        <TextInput
          placeholder="Enter name (e.g. Amit, Priya)"
          placeholderTextColor={colors.textSecondary + "60"}
          value={newPersonName}
          onChangeText={setNewPersonName}
          style={[
            styles.textInput,
            { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
          ]}
          autoFocus
        />
        <TouchableOpacity
          onPress={handleAddMemberSubmit}
          style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground }]}
        >
          <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Add Member</Text>
        </TouchableOpacity>
      </CustomModal>

      {/* Settle Up Payment Modal */}
      <CustomModal visible={settleModalVisible} onClose={() => setSettleModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Record a Payment</Text>

        <ScrollView style={{ flexShrink: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Which split group is this settlement for?</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
            {groups.map((g) => {
              const isSelected = g.id === settleGroupId;
              return (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => handleSettleGroupChange(g.id)}
                  style={[
                    styles.personChip,
                    {
                      backgroundColor: isSelected ? colors.buttonBackground : colors.surfaceVariant,
                      marginRight: 8,
                      marginBottom: 0,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.personChipText,
                      {
                        color: isSelected ? "#FFFFFF" : colors.text,
                        fontWeight: isSelected ? "700" : "500",
                      },
                    ]}
                  >
                    {g.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              onPress={() => {
                if (showSettleNewGroupInput) {
                  setShowSettleNewGroupInput(false);
                  const fallbackId = groups[0]?.id || "";
                  handleSettleGroupChange(fallbackId);
                } else {
                  setShowSettleNewGroupInput(true);
                  setSettleGroupId("new_group");
                  setSettleFrom("");
                  setSettleToMembers([]);
                }
              }}
              style={[
                styles.personChip,
                {
                  backgroundColor: settleGroupId === "new_group" ? colors.buttonBackground : colors.surfaceVariant,
                  borderStyle: "dashed",
                  borderWidth: 1,
                  borderColor: colors.primary,
                  marginRight: 8,
                  marginBottom: 0,
                },
              ]}
            >
              <Text style={[styles.personChipText, { color: settleGroupId === "new_group" ? "#FFFFFF" : colors.primary, fontWeight: "700" }]}>
                + New Group
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {showSettleNewGroupInput ? (
            /* Inline Group Creation Form ONLY */
            <View style={{ marginTop: 8, marginBottom: 16 }}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>New Group Name</Text>
              <TextInput
                placeholder="e.g. Goa Trip, Shared Flat"
                placeholderTextColor={colors.textSecondary + "60"}
                value={settleNewGroupName}
                onChangeText={setSettleNewGroupName}
                style={[
                  styles.textInput,
                  { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border, marginBottom: 12 },
                ]}
              />

              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Add Members (At least 2 required)</Text>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <TextInput
                  placeholder="e.g. Amit, Priya"
                  placeholderTextColor={colors.textSecondary + "60"}
                  value={settleInlineMemberInput}
                  onChangeText={setSettleInlineMemberInput}
                  style={[
                    styles.textInput,
                    { flex: 1, marginBottom: 0, marginRight: 8, color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
                  ]}
                />
                <TouchableOpacity
                  onPress={handleSettleAddNewInlineMember}
                  style={{
                    backgroundColor: colors.buttonBackground,
                    paddingHorizontal: 16,
                    height: 48,
                    borderRadius: 12,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MaterialIcons name="add" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.peopleRow}>
                {settleInlineMembers.map((person) => (
                  <View
                    key={person}
                    style={[
                      styles.personChip,
                      {
                        backgroundColor: colors.primaryContainer,
                        flexDirection: "row",
                        alignItems: "center",
                        paddingRight: person !== "You" ? 6 : 14,
                        marginBottom: 8,
                      },
                    ]}
                  >
                    <Text style={[styles.personChipText, { color: colors.primary, fontWeight: "600" }]}>
                      {person}
                    </Text>
                    {person !== "You" && (
                      <TouchableOpacity
                        onPress={() => handleSettleRemoveInlineMember(person)}
                        style={{ marginLeft: 6 }}
                      >
                        <MaterialIcons name="cancel" size={16} color={colors.primary} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            </View>
          ) : settleGroupPeople.length <= 1 ? (
            /* No Members State */
            <View style={{ padding: 16, backgroundColor: colors.error + "10", borderRadius: 12, marginVertical: 16, alignItems: 'center' }}>
              <MaterialIcons name="info-outline" size={24} color={colors.error} style={{ marginBottom: 8 }} />
              <Text style={{ color: colors.error, fontSize: 13, textAlign: "center", fontWeight: "600", lineHeight: 18 }}>
                This group doesn't have other members yet.
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 11, textAlign: "center", marginTop: 4, lineHeight: 16 }}>
                Close this modal and use the "Add" button under Group Members in the Split Group tab to add friends first!
              </Text>
            </View>
          ) : (
            /* Regular Settlement fields */
            <View>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Who Paid?</Text>
              <View style={styles.peopleRow}>
                {settleGroupPeople.map((person) => {
                  const isSelected = settleFrom === person;
                  return (
                    <TouchableOpacity
                      key={person}
                      onPress={() => handleSelectSettleFrom(person)}
                        style={[
                          styles.personChip,
                          {
                            backgroundColor: isSelected ? colors.buttonBackground : colors.surfaceVariant,
                          },
                        ]}
                    >
                      <Text
                        style={[
                          styles.personChipText,
                          {
                            color: isSelected ? "#FFFFFF" : colors.text,
                            fontWeight: isSelected ? "700" : "500",
                          },
                        ]}
                      >
                        {person}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {settleFrom !== "" ? (
                <View style={{ marginTop: 8 }}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                    Who all are included in this split?
                  </Text>
                  {settleGroupPeople
                    .filter((p) => p !== settleFrom)
                    .map((person) => {
                      const isChecked = settleToMembers.includes(person);
                      return (
                        <TouchableOpacity
                          key={person}
                          onPress={() => handleToggleSettleToMember(person)}
                          style={[
                            styles.checkboxRow,
                            { borderColor: colors.border, backgroundColor: colors.surface },
                          ]}
                        >
                          <View style={styles.checkboxNameContainer}>
                            <View
                              style={[
                                styles.customCheckbox,
                                {
                                  borderColor: isChecked ? colors.primary : colors.textSecondary,
                                  backgroundColor: isChecked ? colors.primary : "transparent",
                                },
                              ]}
                            >
                              {isChecked && <MaterialIcons name="check" size={14} color="#FFFFFF" />}
                            </View>
                            <Text style={[styles.checkboxLabel, { color: colors.text }]}>
                              {person}
                            </Text>
                          </View>

                          {isChecked && settleAmount > 0 && (
                            <Text style={[styles.splitSharePreview, { color: colors.textSecondary }]}>
                              {formatRupees(parseFloat(settleAmount) / (settleToMembers.length + 1))}
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                </View>
              ) : null}

              {settleFrom !== "You" && settleFrom !== "" && userProfile?.upiId ? (
                <View style={[styles.upiHelperContainer, { backgroundColor: colors.surfaceVariant }]}>
                  <MaterialIcons name="payment" size={16} color={colors.primary} />
                  <Text style={[styles.upiHelperText, { color: colors.textSecondary }]}>
                    Payer UPI ID: <Text style={{ fontWeight: "bold", color: colors.text }}>{userProfile.upiId}</Text>
                  </Text>
                </View>
              ) : null}

              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Amount</Text>
              <View style={[styles.amountInputContainer, { borderBottomColor: colors.primary }]}>
                <Text style={[styles.rupeeSymbol, { color: colors.primary }]}>₹</Text>
                <TextInput
                  placeholder="0.00"
                  placeholderTextColor={colors.textSecondary + "60"}
                  keyboardType="decimal-pad"
                  value={settleAmount}
                  onChangeText={setSettleAmount}
                  style={[styles.amountInput, { color: colors.text }]}
                />
              </View>

            </View>
          )}
        </ScrollView>

        {showSettleNewGroupInput ? (
          <TouchableOpacity
            onPress={handleSettleCreateGroupInline}
            style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
          >
            <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Create Group</Text>
          </TouchableOpacity>
        ) : settleGroupPeople.length <= 1 ? (
          <TouchableOpacity
            onPress={() => setSettleModalVisible(false)}
            style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
          >
            <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Close</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleSettleSubmit}
            style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
          >
            <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Settle Debt</Text>
          </TouchableOpacity>
        )}
      </CustomModal>

      {/* Create Group Modal */}
      <CustomModal visible={createGroupModalVisible} onClose={() => setCreateGroupModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Create Split Group</Text>
        
        <ScrollView style={{ flexShrink: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Group Name</Text>
          <TextInput
            placeholder="e.g. Goa Trip, Shared Flat"
            placeholderTextColor={colors.textSecondary + "60"}
            value={newGroupName}
            onChangeText={setNewGroupName}
            style={[
              styles.textInput,
              { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
            ]}
          />
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Date</Text>
          <CalendarPicker
            selectedDate={newGroupDate}
            onSelectDate={(newDate) => setNewGroupDate(newDate)}
          />

          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Add Members (At least 2 required)</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <TextInput
              placeholder="e.g. Amit, Priya"
              placeholderTextColor={colors.textSecondary + "60"}
              value={newMemberNameInput}
              onChangeText={setNewMemberNameInput}
              style={[
                styles.textInput,
                { flex: 1, marginBottom: 0, marginRight: 8, color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
              ]}
            />
            <TouchableOpacity
              onPress={handleAddNewGroupMember}
              style={{
                backgroundColor: colors.buttonBackground,
                paddingHorizontal: 16,
                height: 48,
                borderRadius: 12,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <MaterialIcons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.peopleRow}>
            {newGroupMembers.map((person) => (
              <View
                key={person}
                style={[
                  styles.personChip,
                  {
                    backgroundColor: colors.primaryContainer,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingRight: person !== "You" ? 6 : 14,
                  },
                ]}
              >
                <Text style={[styles.personChipText, { color: colors.primary, fontWeight: "600" }]}>
                  {person}
                </Text>
                {person !== "You" && (
                  <TouchableOpacity
                    onPress={() => handleRemoveNewGroupMember(person)}
                    style={{ marginLeft: 6 }}
                  >
                    <MaterialIcons name="cancel" size={16} color={colors.primary} />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

        </ScrollView>

        <TouchableOpacity
          onPress={handleCreateGroupSubmit}
          style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
        >
          <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Create Group</Text>
        </TouchableOpacity>
      </CustomModal>

      {/* Edit Group Modal */}
      <CustomModal visible={editGroupModalVisible} onClose={() => setEditGroupModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Group Details</Text>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Group Name</Text>
        <TextInput
          placeholder="e.g. Goa Trip, Shared Flat"
          placeholderTextColor={colors.textSecondary + "60"}
          value={editGroupName}
          onChangeText={setEditGroupName}
          style={[
            styles.textInput,
            { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
          ]}
        />
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Date</Text>
        <CalendarPicker
          selectedDate={editGroupDate}
          onSelectDate={(newDate) => setEditGroupDate(newDate)}
        />
        <TouchableOpacity
          onPress={handleEditGroupSubmit}
          style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground }]}
        >
          <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Save Details</Text>
        </TouchableOpacity>
      </CustomModal>

      {/* Add Group-Split Expense Form Sheet */}
      <CustomModal visible={addSpendModalVisible} onClose={() => setAddSpendModalVisible(false)}>
        <Text style={[styles.modalTitle, { color: colors.text }]}>Add Spend (Split Circle)</Text>
        
        <ScrollView
          style={{ flexShrink: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Which Group?</Text>
          <View style={styles.peopleRow}>
            {/* Personal Expense Choice */}
            <TouchableOpacity
              onPress={() => handleSpendGroupChange("personal")}
              style={[
                styles.personChip,
                {
                  backgroundColor: spendGroupId === "personal" ? colors.buttonBackground : colors.surfaceVariant,
                },
              ]}
            >
              <Text
                style={[
                  styles.personChipText,
                  {
                    color: spendGroupId === "personal" ? "#FFFFFF" : colors.text,
                    fontWeight: spendGroupId === "personal" ? "700" : "500",
                  },
                ]}
              >
                Personal Expense (None)
              </Text>
            </TouchableOpacity>

            {groups.map((g) => {
              const isSelected = spendGroupId === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => handleSpendGroupChange(g.id)}
                  style={[
                    styles.personChip,
                    {
                      backgroundColor: isSelected ? colors.buttonBackground : colors.surfaceVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.personChipText,
                      {
                        color: isSelected ? "#FFFFFF" : colors.text,
                        fontWeight: isSelected ? "700" : "500",
                      },
                    ]}
                  >
                    {g.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              onPress={() => {
                if (spendShowNewGroupInput) {
                  setSpendShowNewGroupInput(false);
                  setSpendGroupId("personal");
                } else {
                  setSpendShowNewGroupInput(true);
                  setSpendGroupId("new_group");
                }
              }}
              style={[
                styles.personChip,
                {
                  backgroundColor: spendGroupId === "new_group" ? colors.buttonBackground : colors.surfaceVariant,
                  borderStyle: "dashed",
                  borderWidth: 1,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Text style={[styles.personChipText, { color: spendGroupId === "new_group" ? "#FFFFFF" : colors.primary, fontWeight: "700" }]}>
                + New Group
              </Text>
            </TouchableOpacity>
          </View>

          {spendShowNewGroupInput ? (
            /* Inline New Group Input ONLY */
            <View style={{ marginTop: 8, marginBottom: 16 }}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>New Group Name</Text>
              <TextInput
                placeholder="e.g. Work Lunch, Roommates"
                placeholderTextColor={colors.textSecondary + "60"}
                value={spendNewGroupName}
                onChangeText={setSpendNewGroupName}
                style={[
                  styles.textInput,
                  { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border, marginBottom: 12 },
                ]}
              />

              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Add Members (At least 2 required)</Text>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <TextInput
                  placeholder="e.g. Amit, Priya"
                  placeholderTextColor={colors.textSecondary + "60"}
                  value={spendInlineMemberInput}
                  onChangeText={setSpendInlineMemberInput}
                  style={[
                    styles.textInput,
                    { flex: 1, marginBottom: 0, marginRight: 8, color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
                  ]}
                />
                <TouchableOpacity
                  onPress={handleSpendAddInlineMember}
                  style={{
                    backgroundColor: colors.buttonBackground,
                    paddingHorizontal: 16,
                    height: 48,
                    borderRadius: 12,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MaterialIcons name="add" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.peopleRow}>
                {spendInlineMembers.map((person) => (
                  <View
                    key={person}
                    style={[
                      styles.personChip,
                      {
                        backgroundColor: colors.primaryContainer,
                        flexDirection: "row",
                        alignItems: "center",
                        paddingRight: person !== "You" ? 6 : 14,
                        marginBottom: 8,
                      },
                    ]}
                  >
                    <Text style={[styles.personChipText, { color: colors.primary, fontWeight: "600" }]}>
                      {person}
                    </Text>
                    {person !== "You" && (
                      <TouchableOpacity
                        onPress={() => handleSpendRemoveInlineMember(person)}
                        style={{ marginLeft: 6 }}
                      >
                        <MaterialIcons name="cancel" size={16} color={colors.primary} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

            </View>
          ) : (
            /* Regular Expense Input Fields */
            <View>
              {/* Amount input */}
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Amount</Text>
              <View style={[styles.amountInputContainer, { borderBottomColor: colors.primary }]}>
                <Text style={[styles.rupeeSymbol, { color: colors.primary }]}>₹</Text>
                <TextInput
                  placeholder="0.00"
                  placeholderTextColor={colors.textSecondary + "60"}
                  keyboardType="decimal-pad"
                  value={spendAmount}
                  onChangeText={setSpendAmount}
                  style={[styles.amountInput, { color: colors.text }]}
                  autoFocus
                />
              </View>

              {/* Description input */}
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>What was this for?</Text>
              <TextInput
                placeholder="e.g. Dinner, Rent, Grocery"
                placeholderTextColor={colors.textSecondary + "60"}
                value={spendDescription}
                onChangeText={setSpendDescription}
                style={[
                  styles.textInput,
                  { color: colors.text, backgroundColor: colors.surfaceVariant, borderColor: colors.border },
                ]}
              />

              {/* Date Selection */}
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Date</Text>
              <CalendarPicker
                selectedDate={spendDate}
                onSelectDate={(newDate) => setSpendDate(newDate)}
              />

              {/* Category Chip Selector */}
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Category</Text>
              <View style={styles.categoryGrid}>
                {EXPENSE_CATEGORIES.map((cat) => {
                  const isSelected = spendCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setSpendCategory(cat)}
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

              {/* Split Checkbox Selector */}
              {spendGroupId !== "personal" && (
                <View style={styles.splitSelectorContainer}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                    Who is in this expense? (Select to split)
                  </Text>
                  {(() => {
                    const selectedGroup = groups.find(g => g.id === spendGroupId);
                    const currentGroupMembers = selectedGroup ? selectedGroup.members : ["You"];
                    return currentGroupMembers.map((person) => {
                      const isChecked = spendSplitWith.includes(person);
                      return (
                        <TouchableOpacity
                          key={person}
                          onPress={() => handleSpendTogglePersonInSplit(person)}
                          style={[
                            styles.checkboxRow,
                            { borderColor: colors.border, backgroundColor: colors.surface },
                          ]}
                        >
                          <View style={styles.checkboxNameContainer}>
                            <View
                              style={[
                                styles.customCheckbox,
                                {
                                  borderColor: isChecked ? colors.primary : colors.textSecondary,
                                  backgroundColor: isChecked ? colors.primary : "transparent",
                                },
                              ]}
                            >
                              {isChecked && <MaterialIcons name="check" size={14} color="#FFFFFF" />}
                            </View>
                            <Text style={[styles.checkboxLabel, { color: colors.text }]}>
                              {person}
                            </Text>
                          </View>

                          {isChecked && spendAmount > 0 && (
                            <Text style={[styles.splitSharePreview, { color: colors.textSecondary }]}>
                              {formatRupees(parseFloat(spendAmount) / spendSplitWith.length)}
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    });
                  })()}
                </View>
              )}

            </View>
          )}
        </ScrollView>

        {spendShowNewGroupInput ? (
          <TouchableOpacity
            onPress={handleSpendCreateGroupInline}
            style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
          >
            <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Create Group</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleSpendSubmit}
            style={[styles.modalSubmitBtn, { backgroundColor: colors.buttonBackground, marginTop: 16 }]}
          >
            <Text style={[styles.modalSubmitBtnText, { color: colors.buttonText }]}>Add Spend</Text>
          </TouchableOpacity>
        )}
      </CustomModal>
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
    letterSpacing: -0.5,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  mainBalanceCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 20,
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
    marginTop: 16,
    marginBottom: 10,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  debtsCard: {
    padding: 16,
    borderRadius: 20,
    marginBottom: 20,
  },
  noDebtsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
  noDebtsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 12,
  },
  noDebtsDesc: {
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  debtRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  debtMain: {
    flex: 1,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  debtTextWrapper: {
    marginLeft: 12,
    flex: 1,
  },
  debtText: {
    fontSize: 14,
  },
  boldText: {
    fontWeight: "700",
  },
  debtSubtext: {
    fontSize: 11,
    marginTop: 2,
  },
  debtRight: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  debtAmount: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 6,
  },
  quickSettleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  quickSettleText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  rowDivider: {
    height: 1,
    width: "100%",
  },
  membersHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  addMemberHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 6,
  },
  addMemberHeaderBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 4,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  memberLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  memberName: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  selfBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  selfBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  memberDeleteBtn: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 14,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  textInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 16,
  },
  modalSubmitBtn: {
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
    shadowColor: "rgba(0, 0, 0, 0.15)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  modalSubmitBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  speedDialCard: {
    position: "absolute",
    right: 20,
    bottom: 170,
    width: 170,
    borderRadius: 20,
    borderWidth: 1,
    padding: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 99,
  },
  speedDialRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  speedDialIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  speedDialText: {
    fontSize: 14,
    fontWeight: "600",
  },
  menuDivider: {
    height: 1,
    marginHorizontal: 12,
  },
  mainFabContainer: {
    position: "absolute",
    right: 20,
    bottom: 102,
    zIndex: 100,
  },
  mainFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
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
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    marginBottom: 16,
    paddingBottom: 6,
  },
  rupeeSymbol: {
    fontSize: 28,
    fontWeight: "bold",
    marginRight: 8,
  },
  amountInput: {
    fontSize: 28,
    fontWeight: "bold",
    flex: 1,
    padding: 0,
  },
  upiHelperContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  upiHelperText: {
    fontSize: 13,
    marginLeft: 8,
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
});
