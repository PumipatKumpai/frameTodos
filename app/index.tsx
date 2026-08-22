import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AddTodo from "./addTodo";
import Card from "./components/card";

type Todo = {
  id: number;
  title: string;
  completed: number;
};

type Filter = "all" | "active" | "completed";

export default function Index() {
  const db = useSQLiteContext();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // Get Todos
  const getTodos = async () => {
    try {
      const results = await db.getAllAsync<Todo>(
        "SELECT * FROM todos ORDER BY id DESC",
      );

      setTodos(results);
    } catch (err) {
      Alert.alert("Error", "Cannot read todos.");
    }
  };

  useEffect(() => {
    getTodos();
  }, []);

  // Search + Filter
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesSearch = todo.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all"
          ? true
          : filter === "active"
            ? todo.completed === 0
            : todo.completed === 1;

      return matchesSearch && matchesFilter;
    });
  }, [todos, search, filter]);

  // Statistics
  const activeCount = todos.filter((todo) => todo.completed === 0).length;

  const completedCount = todos.filter((todo) => todo.completed === 1).length;

  const totalCount = todos.length;

  // Clear Completed
  const clearCompleted = async () => {
    if (completedCount === 0) {
      return;
    }

    Alert.alert("Clear Completed", "Delete all completed todos?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await db.runAsync("DELETE FROM todos WHERE completed = 1");

            getTodos();
          } catch (err: any) {
            Alert.alert("Error", err.message);
          }
        },
      },
    ]);
  };

  // Progress
  const progress = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>

        <Text style={styles.subtitle}>Keep track of your tasks</Text>
      </View>

      {/* Progress Dashboard */}
      <View style={styles.dashboard}>
        <View style={styles.dashboardHeader}>
          <View>
            <Text style={styles.dashboardTitle}>Your Progress</Text>

            <Text style={styles.dashboardSubtitle}>Task completion</Text>
          </View>

          <Text style={styles.progressNumber}>
            {completedCount}/{totalCount}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${progress}%`,
              },
            ]}
          />
        </View>

        {/* Statistics */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{activeCount}</Text>

            <Text style={styles.statLabel}>Active</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>{completedCount}</Text>

            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>{totalCount}</Text>

            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <FontAwesome
          name="search"
          size={16}
          color="#9CA3AF"
          style={styles.searchIcon}
        />

        <TextInput
          style={styles.search}
          placeholder="Search tasks"
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch("")}
            style={styles.clearSearch}
          >
            <FontAwesome name="times-circle" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Add Todo */}
      <AddTodo refresh={getTodos} />

      {/* Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === "all" && styles.activeFilter]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.activeFilterText,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "active" && styles.activeFilter,
          ]}
          onPress={() => setFilter("active")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "active" && styles.activeFilterText,
            ]}
          >
            Active
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "completed" && styles.activeFilter,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "completed" && styles.activeFilterText,
            ]}
          >
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task Information */}
      <View style={styles.infoRow}>
        <Text style={styles.counter}>
          {activeCount} {activeCount === 1 ? "task" : "tasks"} remaining
        </Text>

        {completedCount > 0 && (
          <TouchableOpacity onPress={clearCompleted}>
            <Text style={styles.clearText}>Clear completed</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Todo List */}
      <FlatList
        style={styles.list}
        data={filteredTodos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Card todo={item} refresh={getTodos} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredTodos.length === 0 ? styles.emptyList : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconContainer}>
              <FontAwesome name="tasks" size={30} color="#9CA3AF" />
            </View>

            <Text style={styles.emptyTitle}>No tasks found</Text>

            <Text style={styles.emptyText}>
              {search
                ? "Try searching for another task."
                : "Add a task to get started."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Main Container
  container: {
    flex: 1,
    backgroundColor: "#F6F7F9",
    paddingHorizontal: 16,
  },

  // Header
  header: {
    paddingTop: 18,
    paddingBottom: 12,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#20242A",
  },

  subtitle: {
    fontSize: 14,
    color: "#737A84",
    marginTop: 4,
  },

  // Dashboard
  dashboard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,

    borderWidth: 1,
    borderColor: "#E8EAED",
  },

  dashboardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dashboardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#20242A",
  },

  dashboardSubtitle: {
    fontSize: 12,
    color: "#8A919B",
    marginTop: 3,
  },

  progressNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: "#3B6FD8",
  },

  // Progress Bar
  progressBackground: {
    height: 7,
    backgroundColor: "#E8EBF0",
    borderRadius: 10,
    marginTop: 15,
    overflow: "hidden",
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#3B6FD8",
    borderRadius: 10,
  },

  // Statistics
  statsRow: {
    flexDirection: "row",
    marginTop: 15,
  },

  stat: {
    flex: 1,
  },

  statNumber: {
    fontSize: 17,
    fontWeight: "600",
    color: "#20242A",
  },

  statLabel: {
    fontSize: 12,
    color: "#8A919B",
    marginTop: 2,
  },

  // Search
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderWidth: 1,
    borderColor: "#E1E4E8",

    borderRadius: 12,

    height: 48,

    marginBottom: 10,
  },

  searchIcon: {
    marginLeft: 14,
  },

  search: {
    flex: 1,

    height: "100%",

    paddingHorizontal: 10,

    fontSize: 15,

    color: "#20242A",
  },

  clearSearch: {
    padding: 12,
  },

  // Filter
  filterContainer: {
    flexDirection: "row",

    backgroundColor: "#E9ECF1",

    borderRadius: 10,

    padding: 3,

    marginVertical: 10,
  },

  filterButton: {
    flex: 1,

    alignItems: "center",

    paddingVertical: 9,

    borderRadius: 8,
  },

  activeFilter: {
    backgroundColor: "#FFFFFF",

    elevation: 1,
  },

  filterText: {
    fontSize: 13,

    fontWeight: "500",

    color: "#737A84",
  },

  activeFilterText: {
    color: "#3B6FD8",

    fontWeight: "600",
  },

  // Task Information
  infoRow: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    marginBottom: 5,
  },

  counter: {
    color: "#737A84",

    fontSize: 13,
  },

  clearText: {
    color: "#D9534F",

    fontSize: 13,

    fontWeight: "500",
  },

  // List
  list: {
    flex: 1,
  },

  // Empty List
  emptyList: {
    flexGrow: 1,
  },

  empty: {
    flex: 1,

    alignItems: "center",

    justifyContent: "center",

    paddingHorizontal: 30,

    paddingBottom: 80,
  },

  emptyIconContainer: {
    width: 64,
    height: 64,

    borderRadius: 32,

    backgroundColor: "#E9ECF1",

    alignItems: "center",
    justifyContent: "center",

    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 18,

    fontWeight: "600",

    color: "#3A4048",
  },

  emptyText: {
    textAlign: "center",

    color: "#8A919B",

    fontSize: 13,

    marginTop: 6,

    lineHeight: 19,
  },
});
