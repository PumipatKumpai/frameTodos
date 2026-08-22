import { router, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function EditTodo() {
  const db = useSQLiteContext();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTodo();
  }, []);

  const loadTodo = async () => {
    try {
      const todo = await db.getFirstAsync<{
        id: number;
        title: string;
        completed: number;
      }>("SELECT * FROM todos WHERE id = ?", [Number(id)]);

      if (todo) {
        setTitle(todo.title);
      }
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateTodo = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      Alert.alert("Empty task", "Please enter a task title.");
      return;
    }

    try {
      await db.runAsync("UPDATE todos SET title = ? WHERE id = ?", [
        trimmedTitle,
        Number(id),
      ]);

      router.back();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Edit task</Text>

      <Text style={styles.label}>Task title</Text>

      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Enter task title"
        placeholderTextColor="#666D73"
        autoFocus
      />

      <TouchableOpacity
        style={styles.saveButton}
        onPress={updateTodo}
        activeOpacity={0.8}
      >
        <Text style={styles.saveText}>Save changes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111315",
    padding: 20,
  },

  loading: {
    flex: 1,
    backgroundColor: "#111315",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#8A9096",
  },

  heading: {
    color: "#F4F4F5",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 28,
  },

  label: {
    color: "#858B91",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#1A1D20",
    borderWidth: 1,
    borderColor: "#25292D",
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 14,
    color: "#F4F4F5",
    fontSize: 16,
  },

  saveButton: {
    backgroundColor: "#FF9F43",
    borderRadius: 13,
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 20,
  },

  saveText: {
    color: "#111315",
    fontWeight: "700",
    fontSize: 15,
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 15,
    marginTop: 4,
  },

  cancelText: {
    color: "#858B91",
    fontSize: 14,
  },
});
