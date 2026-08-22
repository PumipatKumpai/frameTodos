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

  const activeCount = todos.filter((todo) => todo.completed === 0).length;

  const completedCount = todos.filter((todo) => todo.completed === 1).length;

  const totalCount = todos.length;

  const progress = totalCount === 0 ? 0 : completedCount / totalCount;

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

  const clearCompleted = () => {
    if (completedCount === 0) {
      return;
    }

    Alert.alert("Clear completed tasks", "Delete all completed tasks?", [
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

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Card todo={item} refresh={getTodos} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          filteredTodos.length === 0 && styles.emptyList,
        ]}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>My Tasks</Text>

                <Text style={styles.subtitle}>Keep things simple.</Text>
              </View>

              <View style={styles.headerIcon}>
                <FontAwesome name="check" size={18} color="#FF9F43" />
              </View>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryLabel}>COMPLETION</Text>

                  <Text style={styles.summaryValue}>
                    {completedCount}
                    <Text style={styles.summaryTotal}>
                      {" / "}
                      {totalCount}
                    </Text>
                  </Text>
                </View>

                <Text style={styles.percent}>
                  {Math.round(progress * 100)}%
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progress * 100}%`,
                    },
                  ]}
                />
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{activeCount}</Text>

                  <Text style={styles.statLabel}>Active</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{completedCount}</Text>

                  <Text style={styles.statLabel}>Done</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{totalCount}</Text>

                  <Text style={styles.statLabel}>Total</Text>
                </View>
              </View>
            </View>

            <View style={styles.searchBox}>
              <FontAwesome name="search" size={15} color="#72777D" />

              <TextInput
                style={styles.searchInput}
                placeholder="Search tasks"
                placeholderTextColor="#72777D"
                value={search}
                onChangeText={setSearch}
              />

              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <FontAwesome name="times" size={15} color="#72777D" />
                </TouchableOpacity>
              )}
            </View>

            <AddTodo refresh={getTodos} />

            <View style={styles.filterRow}>
              <FilterButton
                label="All"
                active={filter === "all"}
                onPress={() => setFilter("all")}
              />

              <FilterButton
                label="Active"
                active={filter === "active"}
                onPress={() => setFilter("active")}
              />

              <FilterButton
                label="Completed"
                active={filter === "completed"}
                onPress={() => setFilter("completed")}
              />
            </View>

            <View style={styles.taskHeader}>
              <Text style={styles.taskHeaderText}>
                {filteredTodos.length}{" "}
                {filteredTodos.length === 1 ? "task" : "tasks"}
              </Text>

              {completedCount > 0 && (
                <TouchableOpacity onPress={clearCompleted}>
                  <Text style={styles.clearText}>Clear completed</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <FontAwesome name="tasks" size={28} color="#5F646A" />
            </View>

            <Text style={styles.emptyTitle}>No tasks</Text>

            <Text style={styles.emptyText}>
              {search
                ? "No matching tasks were found."
                : "Add your first task above."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

type FilterButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function FilterButton({ label, active, onPress }: FilterButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.filterButton, active && styles.filterButtonActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111315",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },

  emptyList: {
    flexGrow: 1,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 18,
  },

  title: {
    color: "#F4F4F5",
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.5,
  },

  subtitle: {
    color: "#7D8389",
    fontSize: 13,
    marginTop: 4,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#25282B",
    alignItems: "center",
    justifyContent: "center",
  },

  summaryCard: {
    backgroundColor: "#1A1D20",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#25292D",
    marginBottom: 12,
  },

  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  summaryLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#72777D",
    letterSpacing: 1.2,
  },

  summaryValue: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: "700",
    color: "#F4F4F5",
  },

  summaryTotal: {
    fontSize: 18,
    color: "#747A80",
    fontWeight: "500",
  },

  percent: {
    color: "#FF9F43",
    fontSize: 18,
    fontWeight: "700",
  },

  progressTrack: {
    height: 6,
    backgroundColor: "#2B2F33",
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 15,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#FF9F43",
    borderRadius: 20,
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 17,
  },

  statBox: {
    flex: 1,
  },

  statNumber: {
    color: "#F4F4F5",
    fontSize: 16,
    fontWeight: "600",
  },

  statLabel: {
    color: "#6F757B",
    fontSize: 11,
    marginTop: 2,
  },

  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "#2C3034",
  },

  searchBox: {
    height: 48,
    backgroundColor: "#1A1D20",
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#25292D",
    marginBottom: 10,
  },

  searchInput: {
    flex: 1,
    color: "#F4F4F5",
    fontSize: 14,
    marginLeft: 10,
  },

  filterRow: {
    flexDirection: "row",
    backgroundColor: "#1A1D20",
    padding: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#25292D",
    marginBottom: 10,
  },

  filterButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 9,
  },

  filterButtonActive: {
    backgroundColor: "#FF9F43",
  },

  filterText: {
    color: "#81878D",
    fontSize: 12,
    fontWeight: "600",
  },

  filterTextActive: {
    color: "#16181A",
  },

  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },

  taskHeaderText: {
    color: "#777D83",
    fontSize: 12,
    fontWeight: "600",
  },

  clearText: {
    color: "#FF826F",
    fontSize: 12,
    fontWeight: "600",
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 70,
  },

  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#1A1D20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#25292D",
  },

  emptyTitle: {
    color: "#D8DADD",
    fontSize: 18,
    fontWeight: "600",
  },

  emptyText: {
    color: "#70767C",
    fontSize: 13,
    marginTop: 5,
  },
});
