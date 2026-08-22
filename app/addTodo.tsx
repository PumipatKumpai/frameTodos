import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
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
      Alert.alert("Empty task", "Please enter a task first.");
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
      <TextInput
        style={styles.input}
        placeholder="Add a new task"
        placeholderTextColor="#666D73"
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={addTodo}
        returnKeyType="done"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={addTodo}
        activeOpacity={0.8}
      >
        <FontAwesome name="plus" size={18} color="#111315" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  input: {
    flex: 1,
    height: 48,
    backgroundColor: "#1A1D20",
    borderWidth: 1,
    borderColor: "#25292D",
    borderRadius: 13,
    paddingHorizontal: 15,
    color: "#F4F4F5",
    fontSize: 14,
  },

  button: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FF9F43",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
});
