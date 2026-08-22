import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Props = {
  refresh: () => void;
};

export default function AddTodo({ refresh }: Props) {
  const [title, setTitle] = useState("");
  const db = useSQLiteContext();

  const addTodo = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      Alert.alert("Empty Todo", "Please enter a task first.");
      return;
    }

    try {
      await db.runAsync("INSERT INTO todos (title, completed) VALUES (?, ?)", [
        trimmedTitle,
        0,
      ]);

      setTitle("");
      refresh();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Input */}
      <TextInput
        style={styles.input}
        placeholder="What needs to be done?"
        placeholderTextColor="#9CA3AF"
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={addTodo}
        returnKeyType="done"
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={addTodo}
        activeOpacity={0.8}
      >
        <Text style={styles.plus}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },

  input: {
    flex: 1,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    color: "#1F2937",
  },

  button: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,

    elevation: 3,

    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  plus: {
    color: "white",
    fontSize: 30,
    fontWeight: "300",
    lineHeight: 32,
  },
});
