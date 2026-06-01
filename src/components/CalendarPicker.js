import React, { useState, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { lightTheme, darkTheme } from "../theme/colors";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export const CalendarPicker = ({ selectedDate, onSelectDate }) => {
  const { themeMode } = useContext(AppContext);
  const colors = themeMode === "light" ? lightTheme : darkTheme;
  const [expanded, setExpanded] = useState(false);

  // Parse the current selected date
  const parsedDate = selectedDate ? new Date(selectedDate) : new Date();
  const initialYear = isNaN(parsedDate.getTime()) ? new Date().getFullYear() : parsedDate.getFullYear();
  const initialMonth = isNaN(parsedDate.getTime()) ? new Date().getMonth() : parsedDate.getMonth();

  // Internal navigation state
  const [navMonth, setNavMonth] = useState(initialMonth);
  const [navYear, setNavYear] = useState(initialYear);

  // Helper to format date as YYYY-MM-DD
  const formatDateString = (year, month, day) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  // Helper to format date for display
  const getDisplayDate = (dateStr) => {
    if (!dateStr) return "Select Date";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const monthName = MONTHS[d.getMonth()].substring(0, 3);
    const year = d.getFullYear();
    return `${day} ${monthName} ${year}`;
  };

  // Days in month calculation
  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // First day of month weekday index (0 = Sun, 1 = Mon ... 6 = Sat)
  const getFirstDayOfMonthIndex = (month, year) => {
    const d = new Date(year, month, 1);
    // Adjust so Mon = 0, Sun = 6
    const day = d.getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(navMonth, navYear);
  const firstDayIdx = getFirstDayOfMonthIndex(navMonth, navYear);

  // Generate grid array
  const cells = [];
  // Add prefix empty cells
  for (let i = 0; i < firstDayIdx; i++) {
    cells.push({ type: "empty", key: `empty-${i}` });
  }
  // Add day cells
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateString(navYear, navMonth, day);
    const isSelected = dateStr === selectedDate;
    const isToday = formatDateString(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) === dateStr;
    cells.push({
      type: "day",
      day,
      dateStr,
      isSelected,
      isToday,
      key: `day-${day}`
    });
  }

  const handlePrevMonth = () => {
    if (navMonth === 0) {
      setNavMonth(11);
      setNavYear(navYear - 1);
    } else {
      setNavMonth(navMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (navMonth === 11) {
      setNavMonth(0);
      setNavYear(navYear + 1);
    } else {
      setNavMonth(navMonth + 1);
    }
  };

  const handleSelectDay = (dateStr) => {
    onSelectDate(dateStr);
    setExpanded(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setExpanded(!expanded)}
        style={[
          styles.selectorButton,
          {
            backgroundColor: colors.surfaceVariant,
            borderColor: expanded ? colors.primary : colors.border,
          },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <MaterialIcons
            name="calendar-today"
            size={20}
            color={colors.primary}
            style={{ marginRight: 10 }}
          />
          <Text style={{ color: colors.text, fontSize: 15, fontWeight: "500" }}>
            {getDisplayDate(selectedDate)}
          </Text>
        </View>
        <MaterialIcons
          name={expanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
          size={24}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Header Controls */}
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
              <MaterialIcons name="chevron-left" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              {MONTHS[navMonth]} {navYear}
            </Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
              <MaterialIcons name="chevron-right" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Weekday Row */}
          <View style={styles.weekdaysRow}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={[styles.weekdayText, { color: colors.textSecondary }]}>
                {day}
              </Text>
            ))}
          </View>

          {/* Grid of Days */}
          <View style={styles.daysGrid}>
            {cells.map((cell) => {
              if (cell.type === "empty") {
                return <View key={cell.key} style={styles.dayCellEmpty} />;
              }

              return (
                <TouchableOpacity
                  key={cell.key}
                  onPress={() => handleSelectDay(cell.dateStr)}
                  activeOpacity={0.7}
                  style={[
                    styles.dayCell,
                    cell.isSelected && { backgroundColor: colors.buttonBackground, borderRadius: 18 },
                    cell.isToday && !cell.isSelected && {
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                      borderRadius: 18
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: colors.text },
                      cell.isSelected && { color: "#FFFFFF", fontWeight: "bold" },
                      cell.isToday && !cell.isSelected && { color: colors.primary, fontWeight: "bold" }
                    ]}
                  >
                    {cell.day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 8,
  },
  selectorButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calendarCard: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  navBtn: {
    padding: 6,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  weekdaysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  weekdayText: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "bold",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCellEmpty: {
    width: "14.28%",
    height: 36,
  },
  dayCell: {
    width: "14.28%",
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 2,
  },
  dayText: {
    fontSize: 14,
  },
});
