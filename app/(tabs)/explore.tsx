import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

interface TodoList {
  id: string;
  title: string;
  items: TodoItem[];
  createdAt: Date;
}

export default function TodoScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const isDark = colorScheme === "dark";

  const [todoLists, setTodoLists] = useState<TodoList[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [currentTodoList, setCurrentTodoList] = useState<TodoList | null>(null);
  const [listTitle, setListTitle] = useState("");
  const [todoItems, setTodoItems] = useState<TodoItem[]>([]);
  const [newTodoText, setNewTodoText] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleAddTodoItem = () => {
    if (!newTodoText.trim()) return;

    const newItem: TodoItem = {
      id: Date.now().toString(),
      text: newTodoText.trim(),
      completed: false,
    };

    setTodoItems([...todoItems, newItem]);
    setNewTodoText("");
  };

  const handleRemoveTodoItem = (id: string) => {
    setTodoItems(todoItems.filter((item) => item.id !== id));
  };

  const handleSaveTodoList = () => {
    if (!listTitle.trim() && todoItems.length === 0) {
      Alert.alert(
        "Empty List",
        "Please add a title or at least one todo item."
      );
      return;
    }

    const newTodoList: TodoList = {
      id: Date.now().toString(),
      title: listTitle.trim() || "Untitled List",
      items: todoItems,
      createdAt: new Date(),
    };

    setTodoLists([newTodoList, ...todoLists]);
    setListTitle("");
    setTodoItems([]);
    setModalVisible(false);
  };

  const handleUpdateTodoList = () => {
    if (!currentTodoList) return;

    if (!listTitle.trim() && todoItems.length === 0) {
      Alert.alert(
        "Empty List",
        "Please add a title or at least one todo item."
      );
      return;
    }

    const updatedLists = todoLists.map((list) =>
      list.id === currentTodoList.id
        ? {
            ...list,
            title: listTitle.trim() || "Untitled List",
            items: todoItems,
          }
        : list
    );

    setTodoLists(updatedLists);
    setListTitle("");
    setTodoItems([]);
    setIsEditing(false);
    setViewModalVisible(false);
    setCurrentTodoList(null);
  };

  const handleViewTodoList = (todoList: TodoList) => {
    setCurrentTodoList(todoList);
    setViewModalVisible(true);
    setIsEditing(false);
  };

  const handleEditTodoList = () => {
    if (!currentTodoList) return;
    setListTitle(currentTodoList.title);
    setTodoItems([...currentTodoList.items]);
    setIsEditing(true);
  };

  const handleToggleTodoItem = (listId: string, itemId: string) => {
    setTodoLists(
      todoLists.map((list) => {
        if (list.id === listId) {
          return {
            ...list,
            items: list.items.map((item) =>
              item.id === itemId
                ? { ...item, completed: !item.completed }
                : item
            ),
          };
        }
        return list;
      })
    );

    if (currentTodoList && currentTodoList.id === listId) {
      setCurrentTodoList({
        ...currentTodoList,
        items: currentTodoList.items.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        ),
      });
    }
  };

  const handleDeleteTodoList = (id: string) => {
    Alert.alert(
      "Delete Todo List",
      "Are you sure you want to delete this todo list?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setTodoLists(todoLists.filter((list) => list.id !== id));
            setViewModalVisible(false);
          },
        },
      ]
    );
  };

  const handleDeleteTodoItemFromList = (listId: string, itemId: string) => {
    Alert.alert("Delete Item", "Are you sure you want to delete this item?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setTodoLists(
            todoLists.map((list) => {
              if (list.id === listId) {
                return {
                  ...list,
                  items: list.items.filter((item) => item.id !== itemId),
                };
              }
              return list;
            })
          );

          if (currentTodoList && currentTodoList.id === listId) {
            setCurrentTodoList({
              ...currentTodoList,
              items: currentTodoList.items.filter((item) => item.id !== itemId),
            });
          }
        },
      },
    ]);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getCompletionStats = (items: TodoItem[]) => {
    const completed = items.filter((item) => item.completed).length;
    const total = items.length;
    return { completed, total };
  };

  const renderTodoListCard = ({ item }: { item: TodoList }) => {
    const stats = getCompletionStats(item.items);
    const progress =
      stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

    return (
      <TouchableOpacity
        style={[
          styles.todoCard,
          {
            backgroundColor: isDark ? "#2a2a2a" : "#ffffff",
            borderColor: isDark ? "#404040" : "#e0e0e0",
          },
        ]}
        onPress={() => handleViewTodoList(item)}
        activeOpacity={0.7}
      >
        <View style={styles.todoHeader}>
          <Text
            style={[styles.todoTitle, { color: colors.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.title}
          </Text>
          <IconSymbol name="chevron.right" size={16} color={colors.icon} />
        </View>

        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBarBg,
              { backgroundColor: isDark ? "#404040" : "#e0e0e0" },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                { width: `${progress}%`, backgroundColor: colors.tint },
              ]}
            />
          </View>
          <Text
            style={[styles.progressText, { color: isDark ? "#aaa" : "#666" }]}
          >
            {stats.completed} of {stats.total} completed
          </Text>
        </View>

        <Text style={[styles.todoDate, { color: isDark ? "#888" : "#999" }]}>
          {formatDate(item.createdAt)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDark ? "#151718" : "#f5f5f5" },
      ]}
      edges={["top"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: isDark ? "#1a1a1a" : "#ffffff" },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          My Todo Lists
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={{ color: "#ffffff", fontSize: 24 }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Todo Lists */}
      {todoLists.length === 0 ? (
        <View style={styles.emptyContainer}>
          <IconSymbol
            name="checklist"
            size={80}
            color={isDark ? "#333" : "#ddd"}
          />
          <Text style={[styles.emptyText, { color: isDark ? "#666" : "#999" }]}>
            No todo lists yet
          </Text>
          <Text
            style={[styles.emptySubtext, { color: isDark ? "#555" : "#aaa" }]}
          >
            Tap the + button to create your first todo list
          </Text>
        </View>
      ) : (
        <FlatList
          data={todoLists}
          renderItem={renderTodoListCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Todo List Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setModalVisible(false);
            setListTitle("");
            setTodoItems([]);
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1a1a1a" : "#ffffff" },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                New Todo List
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setListTitle("");
                  setTodoItems([]);
                }}
              >
                <IconSymbol
                  name="xmark.circle.fill"
                  size={28}
                  color={colors.icon}
                />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.titleInput,
                {
                  color: colors.text,
                  backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                  borderColor: isDark ? "#404040" : "#e0e0e0",
                },
              ]}
              placeholder="List Title"
              placeholderTextColor={isDark ? "#666" : "#999"}
              value={listTitle}
              onChangeText={setListTitle}
              maxLength={50}
            />

            <View style={styles.addTodoContainer}>
              <TextInput
                style={[
                  styles.todoInput,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                    borderColor: isDark ? "#404040" : "#e0e0e0",
                  },
                ]}
                placeholder="Add a todo item..."
                placeholderTextColor={isDark ? "#666" : "#999"}
                value={newTodoText}
                onChangeText={setNewTodoText}
                onSubmitEditing={handleAddTodoItem}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={[styles.addTodoButton, { backgroundColor: colors.tint }]}
                onPress={handleAddTodoItem}
                activeOpacity={0.8}
              >
                {/* <IconSymbol name="plus" size={20} color="#ffffff" /> */}
                <Text style={{ color: "#ffffff", fontSize: 20 }}>+</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.todoItemsScroll}
              showsVerticalScrollIndicator={false}
            >
              {todoItems.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.todoItemCard,
                    {
                      backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                      borderColor: isDark ? "#404040" : "#e0e0e0",
                    },
                  ]}
                >
                  <Text
                    style={[styles.todoItemText, { color: colors.text }]}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {item.text}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveTodoItem(item.id)}
                    style={styles.removeTodoButton}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ff3b30" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.tint }]}
              onPress={handleSaveTodoList}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>Save Todo List</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* View Todo List Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={viewModalVisible}
        onRequestClose={() => setViewModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setViewModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1a1a1a" : "#ffffff" },
            ]}
          >
            <View style={styles.modalHeader}>
              {!isEditing ? (
                <>
                  <Text
                    style={[styles.modalTitle, { color: colors.text, flex: 1 }]}
                    numberOfLines={1}
                  >
                    {currentTodoList?.title}
                  </Text>
                  <TouchableOpacity
                    onPress={handleEditTodoList}
                    style={styles.editIconButton}
                  >
                    <Ionicons name="pencil" size={22} color={colors.tint} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      currentTodoList &&
                      handleDeleteTodoList(currentTodoList.id)
                    }
                    style={styles.deleteIconButton}
                  >
                    <Ionicons name="trash-outline" size={22} color="#ff3b30" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setViewModalVisible(false)}>
                    <IconSymbol
                      name="xmark.circle.fill"
                      size={28}
                      color={colors.icon}
                    />
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text
                    style={[styles.modalTitle, { color: colors.text, flex: 1 }]}
                  >
                    Edit Todo List
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setIsEditing(false);
                      setListTitle("");
                      setTodoItems([]);
                    }}
                  >
                    <IconSymbol
                      name="xmark.circle.fill"
                      size={28}
                      color={colors.icon}
                    />
                  </TouchableOpacity>
                </>
              )}
            </View>

            {!isEditing ? (
              <>
                <Text
                  style={[
                    styles.viewTodoDate,
                    { color: isDark ? "#888" : "#999" },
                  ]}
                >
                  {currentTodoList && formatDate(currentTodoList.createdAt)}
                </Text>

                <ScrollView
                  style={styles.viewTodoScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {currentTodoList?.items.length === 0 ? (
                    <Text
                      style={[
                        styles.emptyTodoText,
                        { color: isDark ? "#666" : "#999" },
                      ]}
                    >
                      No items in this list
                    </Text>
                  ) : (
                    currentTodoList?.items.map((item) => (
                      <View
                        key={item.id}
                        style={[
                          styles.viewTodoItem,
                          {
                            backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                            borderColor: isDark ? "#404040" : "#e0e0e0",
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.todoCheckContainer}
                          onPress={() =>
                            currentTodoList &&
                            handleToggleTodoItem(currentTodoList.id, item.id)
                          }
                          activeOpacity={0.7}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              {
                                borderColor: item.completed
                                  ? colors.tint
                                  : isDark
                                  ? "#666"
                                  : "#ccc",
                                backgroundColor: item.completed
                                  ? colors.tint
                                  : "transparent",
                              },
                            ]}
                          >
                            {item.completed && (
                              <IconSymbol
                                name="checkmark"
                                size={16}
                                color="#ffffff"
                              />
                            )}
                          </View>
                          <Text
                            style={[
                              styles.viewTodoItemText,
                              {
                                color: item.completed
                                  ? isDark
                                    ? "#888"
                                    : "#999"
                                  : colors.text,
                                textDecorationLine: item.completed
                                  ? "line-through"
                                  : "none",
                              },
                            ]}
                          >
                            {item.text}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() =>
                            currentTodoList &&
                            handleDeleteTodoItemFromList(
                              currentTodoList.id,
                              item.id
                            )
                          }
                          style={styles.deleteItemButton}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={18}
                            color="#ff3b30"
                          />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </ScrollView>
              </>
            ) : (
              <>
                <TextInput
                  style={[
                    styles.titleInput,
                    {
                      color: colors.text,
                      backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                      borderColor: isDark ? "#404040" : "#e0e0e0",
                    },
                  ]}
                  placeholder="List Title"
                  placeholderTextColor={isDark ? "#666" : "#999"}
                  value={listTitle}
                  onChangeText={setListTitle}
                  maxLength={50}
                />

                <View style={styles.addTodoContainer}>
                  <TextInput
                    style={[
                      styles.todoInput,
                      {
                        color: colors.text,
                        backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                        borderColor: isDark ? "#404040" : "#e0e0e0",
                      },
                    ]}
                    placeholder="Add a todo item..."
                    placeholderTextColor={isDark ? "#666" : "#999"}
                    value={newTodoText}
                    onChangeText={setNewTodoText}
                    onSubmitEditing={handleAddTodoItem}
                    returnKeyType="done"
                  />
                  <TouchableOpacity
                    style={[
                      styles.addTodoButton,
                      { backgroundColor: colors.tint },
                    ]}
                    onPress={handleAddTodoItem}
                    activeOpacity={0.8}
                  >
                    <Text style={{ color: "#ffffff", fontSize: 20 }}>+</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.todoItemsScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {todoItems.map((item) => (
                    <View
                      key={item.id}
                      style={[
                        styles.todoItemCard,
                        {
                          backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                          borderColor: isDark ? "#404040" : "#e0e0e0",
                        },
                      ]}
                    >
                      <Text
                        style={[styles.todoItemText, { color: colors.text }]}
                        numberOfLines={2}
                        ellipsizeMode="tail"
                      >
                        {item.text}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleRemoveTodoItem(item.id)}
                        style={styles.removeTodoButton}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#ff3b30"
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>

                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: colors.tint }]}
                  onPress={handleUpdateTodoList}
                  activeOpacity={0.8}
                >
                  <Text style={styles.saveButtonText}>Update Todo List</Text>
                </TouchableOpacity>
              </>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  listContainer: {
    padding: 16,
  },
  todoCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  todoTitle: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
  },
  todoDate: {
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 24,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "90%",
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  titleInput: {
    fontSize: 18,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  addTodoContainer: {
    flexDirection: "row",
    marginBottom: 16,
    gap: 8,
  },
  todoInput: {
    flex: 1,
    fontSize: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  addTodoButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  todoItemsScroll: {
    maxHeight: 300,
    marginBottom: 16,
  },
  todoItemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  todoItemText: {
    flex: 1,
    fontSize: 14,
    marginRight: 8,
  },
  removeTodoButton: {
    padding: 4,
  },
  saveButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  deleteIconButton: {
    marginRight: 12,
  },
  editIconButton: {
    marginRight: 12,
  },
  viewTodoDate: {
    fontSize: 14,
    marginBottom: 16,
  },
  viewTodoScroll: {
    marginBottom: 20,
  },
  viewTodoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  todoCheckContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  viewTodoItemText: {
    flex: 1,
    fontSize: 16,
  },
  deleteItemButton: {
    padding: 4,
    marginLeft: 8,
  },
  emptyTodoText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
});
