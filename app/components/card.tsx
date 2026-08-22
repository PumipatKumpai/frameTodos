import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Todo = {
  id: number;
  title: string;
  completed: number;
};

type Props = {
  todo: Todo;
  refresh: () => void;
};

export default function Card({ todo, refresh }: Props) {
  const db = useSQLiteContext();

  // Complete / Uncomplete
  const setCompleted = async () => {
    const newStatus = todo.completed === 1 ? 0 : 1;

    try {
      await db.runAsync("UPDATE todos SET completed = ? WHERE id = ?", [
        newStatus,
        todo.id,
      ]);

      refresh();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  // Actually delete the Todo
  const deleteTodo = async () => {
    try {
      await db.runAsync("DELETE FROM todos WHERE id = ?", [todo.id]);

      refresh();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  // Delete Todo
  const removeTodo = () => {
    // Web Browser
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Do you really want to delete "${todo.title}"?`,
      );

      if (confirmed) {
        deleteTodo();
      }

      return;
    }

    // Android / iOS
    Alert.alert(
      "Delete Todo",
      `Do you really want to delete "${todo.title}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteTodo,
        },
      ],
    );
  };

  // Edit Todo
  const editTodo = () => {
    router.push({
      pathname: "/editTodo",
      params: {
        id: todo.id.toString(),
      },
    });
  };

  return (
    <View style={[styles.card, todo.completed === 1 && styles.completedCard]}>
      {/* Checkbox */}
      <TouchableOpacity
        style={[styles.checkbox, todo.completed === 1 && styles.checkboxDone]}
        onPress={setCompleted}
        activeOpacity={0.7}
      >
        {todo.completed === 1 && (
          <FontAwesome name="check" size={13} color="white" />
        )}
      </TouchableOpacity>

      {/* Todo Content */}
      <TouchableOpacity
        style={styles.content}
        onPress={setCompleted}
        activeOpacity={0.7}
      >
        <Text
          style={[styles.title, todo.completed === 1 && styles.completedTitle]}
        >
          {todo.title}
        </Text>

        <Text style={styles.status}>
          {todo.completed === 1 ? "Completed" : "In progress"}
        </Text>
      </TouchableOpacity>

      {/* Edit Button */}
      <TouchableOpacity
        style={styles.actionButton}
        onPress={editTodo}
        activeOpacity={0.6}
      >
        <FontAwesome name="pencil" size={19} color="#2563EB" />
      </TouchableOpacity>

      {/* Delete Button */}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={removeTodo}
        activeOpacity={0.6}
      >
        <FontAwesome name="trash-o" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",

    paddingVertical: 14,
    paddingHorizontal: 12,

    marginVertical: 5,

    borderRadius: 16,

    elevation: 2,

    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  completedCard: {
    opacity: 0.7,
  },

  checkbox: {
    width: 27,
    height: 27,

    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#2563EB",

    alignItems: "center",
    justifyContent: "center",

    marginRight: 12,
  },

  checkboxDone: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  content: {
    flex: 1,
    paddingVertical: 2,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },

  completedTitle: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },

  status: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },

  actionButton: {
    width: 42,
    height: 42,

    alignItems: "center",
    justifyContent: "center",

    marginLeft: 2,
    borderRadius: 10,
  },

  deleteButton: {
    width: 42,
    height: 42,

    alignItems: "center",
    justifyContent: "center",

    marginLeft: 2,
    borderRadius: 10,
  },
});
