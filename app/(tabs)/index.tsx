import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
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
import { Ionicons } from "@expo/vector-icons";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
}

export default function NotesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const isDark = colorScheme === "dark";

  const [notes, setNotes] = useState<Note[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleAddNote = () => {
    if (!noteTitle.trim() && !noteContent.trim()) {
      Alert.alert("Empty Note", "Please add a title or content to your note.");
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title: noteTitle.trim() || "Untitled Note",
      content: noteContent.trim(),
      createdAt: new Date(),
    };

    setNotes([newNote, ...notes]);
    setNoteTitle("");
    setNoteContent("");
    setModalVisible(false);
  };

  const handleUpdateNote = () => {
    if (!currentNote) return;

    if (!noteTitle.trim() && !noteContent.trim()) {
      Alert.alert("Empty Note", "Please add a title or content to your note.");
      return;
    }

    const updatedNotes = notes.map((note) =>
      note.id === currentNote.id
        ? {
            ...note,
            title: noteTitle.trim() || "Untitled Note",
            content: noteContent.trim(),
          }
        : note
    );

    setNotes(updatedNotes);
    setNoteTitle("");
    setNoteContent("");
    setIsEditing(false);
    setViewModalVisible(false);
    setCurrentNote(null);
  };

  const handleViewNote = (note: Note) => {
    setCurrentNote(note);
    setViewModalVisible(true);
    setIsEditing(false);
  };

  const handleEditNote = () => {
    if (!currentNote) return;
    setNoteTitle(currentNote.title);
    setNoteContent(currentNote.content);
    setIsEditing(true);
  };

  const handleDeleteNote = (id: string) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setNotes(notes.filter((note) => note.id !== id));
          setViewModalVisible(false);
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

  const renderNoteCard = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={[
        styles.noteCard,
        {
          backgroundColor: isDark ? "#2a2a2a" : "#ffffff",
          borderColor: isDark ? "#404040" : "#e0e0e0",
        },
      ]}
      onPress={() => handleViewNote(item)}
      activeOpacity={0.7}
    >
      <View style={styles.noteHeader}>
        <Text
          style={[styles.noteTitle, { color: colors.text }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.title}
        </Text>
        <IconSymbol name="chevron.right" size={16} color={colors.icon} />
      </View>
      <Text
        style={[styles.notePreview, { color: isDark ? "#aaa" : "#666" }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {item.content || "No content"}
      </Text>
      <Text style={[styles.noteDate, { color: isDark ? "#888" : "#999" }]}>
        {formatDate(item.createdAt)}
      </Text>
    </TouchableOpacity>
  );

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
          My Notes
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          {/* <Text style={{ color: "#ffffff", fontSize: 24 }}>+</Text> */}
          <Text style={{ color: "#ffffff", fontSize: 24 }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Notes List */}
      {notes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <IconSymbol
            name="note.text"
            size={80}
            color={isDark ? "#333" : "#ddd"}
          />
          <Text style={[styles.emptyText, { color: isDark ? "#666" : "#999" }]}>
            No notes yet
          </Text>
          <Text
            style={[styles.emptySubtext, { color: isDark ? "#555" : "#aaa" }]}
          >
            Tap the + button to create your first note
          </Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          renderItem={renderNoteCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Note Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1a1a1a" : "#ffffff" },
            ]}
          >
            <ScrollView
              style={styles.modalScrollView}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  New Note
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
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
                placeholder="Note Title"
                placeholderTextColor={isDark ? "#666" : "#999"}
                value={noteTitle}
                onChangeText={setNoteTitle}
                maxLength={50}
              />

              <TextInput
                style={[
                  styles.contentInput,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                    borderColor: isDark ? "#404040" : "#e0e0e0",
                  },
                ]}
                placeholder="Write your note here..."
                placeholderTextColor={isDark ? "#666" : "#999"}
                value={noteContent}
                onChangeText={setNoteContent}
                multiline
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.tint }]}
                onPress={handleAddNote}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>Save Note</Text>
              </TouchableOpacity>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* View Note Modal */}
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
            <ScrollView
              style={styles.modalScrollView}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                {!isEditing ? (
                  <>
                    <Text
                      style={[
                        styles.modalTitle,
                        { color: colors.text, flex: 1 },
                      ]}
                      numberOfLines={1}
                    >
                      {currentNote?.title}
                    </Text>
                    <TouchableOpacity
                      onPress={handleEditNote}
                      style={styles.editIconButton}
                    >
                      <Ionicons name="pencil" size={22} color={colors.tint} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        currentNote && handleDeleteNote(currentNote.id)
                      }
                      style={styles.deleteIconButton}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={22}
                        color="#ff3b30"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setViewModalVisible(false)}
                    >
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
                      style={[
                        styles.modalTitle,
                        { color: colors.text, flex: 1 },
                      ]}
                    >
                      Edit Note
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setIsEditing(false);
                        setNoteTitle("");
                        setNoteContent("");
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
                      styles.viewNoteDate,
                      { color: isDark ? "#888" : "#999" },
                    ]}
                  >
                    {currentNote && formatDate(currentNote.createdAt)}
                  </Text>

                  <ScrollView style={styles.viewNoteContentContainer}>
                    <Text
                      style={[styles.viewNoteContent, { color: colors.text }]}
                    >
                      {currentNote?.content || "No content"}
                    </Text>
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
                    placeholder="Note Title"
                    placeholderTextColor={isDark ? "#666" : "#999"}
                    value={noteTitle}
                    onChangeText={setNoteTitle}
                    maxLength={50}
                  />

                  <TextInput
                    style={[
                      styles.contentInput,
                      {
                        color: colors.text,
                        backgroundColor: isDark ? "#2a2a2a" : "#f5f5f5",
                        borderColor: isDark ? "#404040" : "#e0e0e0",
                      },
                    ]}
                    placeholder="Write your note here..."
                    placeholderTextColor={isDark ? "#666" : "#999"}
                    value={noteContent}
                    onChangeText={setNoteContent}
                    multiline
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    style={[
                      styles.saveButton,
                      { backgroundColor: colors.tint },
                    ]}
                    onPress={handleUpdateNote}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.saveButtonText}>Update Note</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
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
  noteCard: {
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
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  notePreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  noteDate: {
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
    maxHeight: "90%",
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  },
  modalScrollView: {
    padding: 20,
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
  contentInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 300,
    marginBottom: 20,
  },
  saveButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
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
  viewNoteDate: {
    fontSize: 14,
    marginBottom: 16,
  },
  viewNoteContentContainer: {
    marginBottom: 20,
  },
  viewNoteContent: {
    fontSize: 16,
    lineHeight: 24,
  },
});
