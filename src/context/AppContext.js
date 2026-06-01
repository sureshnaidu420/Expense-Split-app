import React, { createContext, useState, useEffect } from "react";
import { useColorScheme, Alert } from "react-native";

export const AppContext = createContext();

const initialGroups = [
  {
    id: "1",
    name: "Goa Trip 2026",
    dateRange: "May 15 - May 22, 2026",
    members: ["You", "Amit", "Priya", "Rahul"]
  },
  {
    id: "2",
    name: "Flatmates",
    dateRange: "June 2026",
    members: ["You", "Priya", "Rahul"]
  }
];

const initialExpenses = [
  {
    id: "1",
    description: "Dinner at Social",
    amount: 3000,
    category: "Food",
    date: "2026-05-20",
    paidBy: "You",
    isSplit: true,
    splitWith: ["You", "Amit", "Priya"],
    groupId: "1"
  },
  {
    id: "2",
    description: "Uber ride",
    amount: 800,
    category: "Travel",
    date: "2026-05-21",
    paidBy: "Amit",
    isSplit: true,
    splitWith: ["You", "Amit", "Priya", "Rahul"],
    groupId: "1"
  },
  {
    id: "3",
    description: "Weekly Grocery",
    amount: 1500,
    category: "Shopping",
    date: "2026-05-22",
    paidBy: "You",
    isSplit: false,
    splitWith: ["You"],
    groupId: "personal"
  },
  {
    id: "4",
    description: "Netflix Subscription",
    amount: 649,
    category: "Leisure",
    date: "2026-05-18",
    paidBy: "Priya",
    isSplit: true,
    splitWith: ["You", "Amit", "Priya", "Rahul"],
    groupId: "1"
  },
  {
    id: "5",
    description: "Electricity Bill",
    amount: 2400,
    category: "Bills",
    date: "2026-05-15",
    paidBy: "You",
    isSplit: false,
    splitWith: ["You"],
    groupId: "personal"
  }
];

export const AppProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState("light"); // Default is light, can toggle
  const [groups, setGroups] = useState(initialGroups);
  const [activeGroupId, setActiveGroupId] = useState("1");
  const [allExpenses, setAllExpenses] = useState(initialExpenses);

  const [userProfile, setUserProfile] = useState({
    name: "Suresh Kumar",
    phone: "+91 98765 43210",
    upiId: "suresh@oksbi"
  });

  const [appMode, setAppMode] = useState("demo"); // default is demo

  const [activeTab, setActiveTab] = useState(0);
  const [shouldOpenAddModal, setShouldOpenAddModal] = useState(false);
  const [shouldOpenSettleModal, setShouldOpenSettleModal] = useState(false);

  // Derive active group
  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0] || null;

  // Derive people & details for active group
  const people = activeGroup ? activeGroup.members : ["You"];
  const groupDetails = activeGroup ? {
    name: activeGroup.name,
    dateRange: activeGroup.dateRange
  } : null;

  // Filter expenses (used for compatibility, but we will filter in screens)
  const expenses = allExpenses.filter((exp) => exp.groupId === activeGroupId);
  const personalExpenses = allExpenses.filter((exp) => exp.groupId === "personal");

  const updateGroupDetails = (details) => {
    setGroups((prevGroups) =>
      prevGroups.map((g) => {
        if (g.id === activeGroupId) {
          return { ...g, ...details };
        }
        return g;
      })
    );
  };

  const changeAppMode = (mode) => {
    setAppMode(mode);
    if (mode === "fresh") {
      setAllExpenses([]);
      setGroups([]);
      setActiveGroupId("");
    } else {
      setAllExpenses(initialExpenses);
      setGroups(initialGroups);
      setActiveGroupId("1");
    }
  };

  const updateUserProfile = (profile) => {
    setUserProfile((prev) => ({ ...prev, ...profile }));
  };

  // Sync with system theme initially
  useEffect(() => {
    if (systemScheme) {
      setThemeMode(systemScheme);
    }
  }, [systemScheme]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  const addExpense = (expense) => {
    setAllExpenses((prev) => [
      {
        id: Date.now().toString(),
        groupId: expense.groupId || activeGroupId,
        ...expense,
        date: expense.date || new Date().toISOString().split("T")[0]
      },
      ...prev
    ]);
  };

  const deleteExpense = (id) => {
    setAllExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const addPerson = (name) => {
    if (name) {
      setGroups((prevGroups) =>
        prevGroups.map((g) => {
          if (g.id === activeGroupId) {
            if (!g.members.includes(name)) {
              return { ...g, members: [...g.members, name] };
            }
          }
          return g;
        })
      );
    }
  };

  const removePerson = (name) => {
    if (name === "You") return; // Cannot delete yourself
    setGroups((prevGroups) =>
      prevGroups.map((g) => {
        if (g.id === activeGroupId) {
          return { ...g, members: g.members.filter((p) => p !== name) };
        }
        return g;
      })
    );
    // Also remove from splits or adjust in allExpenses
    setAllExpenses((prev) =>
      prev.map((exp) => {
        if (exp.groupId !== activeGroupId) return exp;
        if (exp.paidBy === name) {
          return { ...exp, paidBy: "You" }; // Fallback to You
        }
        if (exp.splitWith.includes(name)) {
          const updatedSplit = exp.splitWith.filter((p) => p !== name);
          return {
            ...exp,
            splitWith: updatedSplit.length > 0 ? updatedSplit : ["You"]
          };
        }
        return exp;
      })
    );
  };

  const addGroup = (name, dateRange = "", members = ["You"]) => {
    const newGroup = {
      id: Date.now().toString(),
      name,
      dateRange,
      members
    };
    setGroups((prev) => [...prev, newGroup]);
    setActiveGroupId(newGroup.id);
    return newGroup;
  };

  const deleteGroup = (id) => {
    Alert.alert(
      "Delete Group",
      "Are you sure you want to delete this group? All its expenses and splits will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            const remainingGroups = groups.filter((g) => g.id !== id);
            setGroups(remainingGroups);
            setAllExpenses((prev) => prev.filter((e) => e.groupId !== id));
            if (activeGroupId === id) {
              setActiveGroupId(remainingGroups.length > 0 ? remainingGroups[0].id : "");
            }
          }
        }
      ]
    );
  };

  // 1. Personal Spend Calculations
  const getPersonalTotalSpend = () => {
    return allExpenses
      .filter((exp) => exp.groupId === "personal")
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
  };

  const getPersonalCategorySpends = () => {
    const categorySpends = {
      Food: 0,
      Travel: 0,
      Shopping: 0,
      Bills: 0,
      Leisure: 0,
      Other: 0
    };

    allExpenses
      .filter((exp) => exp.groupId === "personal")
      .forEach((exp) => {
        const category = categorySpends[exp.category] !== undefined ? exp.category : "Other";
        categorySpends[category] += Number(exp.amount);
      });

    return categorySpends;
  };

  // 2. Active Group Calculations
  const getOutofPocket = () => {
    return allExpenses
      .filter((exp) => exp.groupId === activeGroupId && exp.paidBy === "You")
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
  };

  const getNetSplitBalance = () => {
    let net = 0;
    allExpenses
      .filter((exp) => exp.groupId === activeGroupId)
      .forEach((exp) => {
        if (!exp.isSplit) return;
        const shareAmount = Number(exp.amount) / exp.splitWith.length;
        
        if (exp.paidBy === "You") {
          const othersShare = Number(exp.amount) - (exp.splitWith.includes("You") ? shareAmount : 0);
          net += othersShare;
        } else {
          if (exp.splitWith.includes("You")) {
            net -= shareAmount;
          }
        }
      });
    return net;
  };

  const getMyTotalSpend = () => {
    let total = 0;
    allExpenses
      .filter((exp) => exp.groupId === activeGroupId)
      .forEach((exp) => {
        if (exp.isSplit) {
          if (exp.splitWith.includes("You")) {
            total += Number(exp.amount) / exp.splitWith.length;
          }
        } else {
          if (exp.paidBy === "You") {
            total += Number(exp.amount);
          }
        }
      });
    return total;
  };

  const getMyTotalSpendAllGroups = () => {
    let total = 0;
    allExpenses
      .filter((exp) => exp.groupId !== "personal")
      .forEach((exp) => {
        if (exp.isSplit) {
          if (exp.splitWith && exp.splitWith.includes("You")) {
            total += Number(exp.amount) / exp.splitWith.length;
          }
        } else {
          if (exp.paidBy === "You") {
            total += Number(exp.amount);
          }
        }
      });
    return total;
  };

  // 3. Debt Simplification Engine (Splitwise algorithm)
  const getSimplifiedDebts = () => {
    const balances = {};
    people.forEach((p) => {
      balances[p] = 0;
    });

    allExpenses
      .filter((exp) => exp.groupId === activeGroupId)
      .forEach((exp) => {
        const amount = Number(exp.amount);
        if (exp.isSplit) {
          const shareAmount = amount / exp.splitWith.length;
          
          if (balances[exp.paidBy] !== undefined) {
            balances[exp.paidBy] += amount;
          }

          exp.splitWith.forEach((person) => {
            if (balances[person] !== undefined) {
              balances[person] -= shareAmount;
            }
          });
        }
      });

    const debtors = [];
    const creditors = [];

    Object.keys(balances).forEach((person) => {
      const bal = balances[person];
      const roundedBal = Math.round(bal * 100) / 100;
      if (roundedBal < -0.01) {
        debtors.push({ name: person, amount: -roundedBal });
      } else if (roundedBal > 0.01) {
        creditors.push({ name: person, amount: roundedBal });
      }
    });

    const transactions = [];

    let dIdx = 0;
    let cIdx = 0;

    const localDebtors = debtors.map((d) => ({ ...d }));
    const localCreditors = creditors.map((c) => ({ ...c }));

    while (dIdx < localDebtors.length && cIdx < localCreditors.length) {
      const debtor = localDebtors[dIdx];
      const creditor = localCreditors[cIdx];

      const settleAmount = Math.min(debtor.amount, creditor.amount);

      if (settleAmount > 0.01) {
        transactions.push({
          from: debtor.name,
          to: creditor.name,
          amount: Math.round(settleAmount * 100) / 100
        });
      }

      debtor.amount -= settleAmount;
      creditor.amount -= settleAmount;

      if (debtor.amount < 0.01) dIdx++;
      if (creditor.amount < 0.01) cIdx++;
    }

    return transactions;
  };

  const settleDebt = (from, to, amount, groupId = activeGroupId) => {
    addExpense({
      description: `Settlement: ${from} paid ${to}`,
      amount: Number(amount),
      category: "Other",
      paidBy: from,
      isSplit: true,
      splitWith: [to],
      date: new Date().toISOString().split("T")[0],
      groupId: groupId
    });
  };

  return (
    <AppContext.Provider
      value={{
        themeMode,
        toggleTheme,
        people,
        expenses,
        allExpenses,
        personalExpenses,
        addExpense,
        deleteExpense,
        addPerson,
        removePerson,
        getOutofPocket,
        getNetSplitBalance,
        getMyTotalSpend,
        getMyTotalSpendAllGroups,
        getPersonalTotalSpend,
        getPersonalCategorySpends,
        getSimplifiedDebts,
        settleDebt,
        appMode,
        changeAppMode,
        userProfile,
        updateUserProfile,
        groupDetails,
        updateGroupDetails,
        activeTab,
        setActiveTab,
        shouldOpenAddModal,
        setShouldOpenAddModal,
        shouldOpenSettleModal,
        setShouldOpenSettleModal,
        groups,
        activeGroupId,
        setActiveGroupId,
        addGroup,
        deleteGroup
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
