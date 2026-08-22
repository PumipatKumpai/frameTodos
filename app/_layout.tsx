import { Stack } from "expo-router";
import { SQLiteDatabase, SQLiteProvider } from "expo-sqlite";

export default function RootLayout() {
  const createTable = async (db: SQLiteDatabase) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0
      );
    `);
  };

  return (
    <SQLiteProvider
      databaseName="stdphones.db"
      onInit={createTable}
      options={{ useNewConnection: false }}
    >
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#2563EB",
          },
          headerTintColor: "white",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "My Tasks",
          }}
        />

        <Stack.Screen
          name="editTodo"
          options={{
            title: "Edit Todo",
          }}
        />
      </Stack>
    </SQLiteProvider>
  );
}
