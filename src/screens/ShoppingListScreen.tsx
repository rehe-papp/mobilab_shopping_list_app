import React, { useState } from 'react';
import { Dimensions } from 'react-native';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { useShoppingList } from '../hooks/useShoppingList';
import ShoppingListItem from '../components/ShoppingListItem';
import { ShoppingItem } from '../models/ShoppingItem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FONT_SIZE = SCREEN_HEIGHT * 0.025; // font size scaled
const ROW_HEIGHT = SCREEN_HEIGHT * 0.09; // 9% of screen height
const BUTTON_SIZE = SCREEN_WIDTH * 0.12; // 12% of screen width

const ShoppingListScreen = () => {
  const { items, loading, addNewItem, toggleItem, removeItem, editItemName } = useShoppingList();
  const [adding, setAdding] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  const handleAddConfirm = () => {
    if (newItemName.trim() === '') return;
    addNewItem(newItemName);
    setNewItemName('');
    setAdding(false);
  };

  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const renderItem = ({ item }: { item: ShoppingItem }) => (
    <ShoppingListItem
      item={item}
      onToggle={toggleItem}
      onDelete={removeItem}
      onEditName={editItemName}
      isActive={activeItemId === item.id}
      setActiveItemId={setActiveItemId} // pass setter
    />
);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopping List</Text>

      {/* Add Item Section */}
      <View style={styles.addContainer}>
        {adding ? (
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Enter item"
              value={newItemName}
              onChangeText={setNewItemName}
              onSubmitEditing={handleAddConfirm}
              autoFocus
            />
            <TouchableOpacity style={styles.confirmButton} onPress={handleAddConfirm}>
              <Text style={styles.buttonText}>✔️</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setAdding(false)}>
              <Text style={styles.buttonText}>✖️</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.addButton} onPress={() => setAdding(true)}>
            <Text style={styles.addButtonText}>+ Add Item</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Shopping List */}
      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },

// Add Item Styles
  addContainer: { marginBottom: 16 },
  addButton: {
    backgroundColor: '#4CAF50',
    height: ROW_HEIGHT,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: { color: '#fff', fontSize: FONT_SIZE, fontWeight: '600' },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: ROW_HEIGHT,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f44336',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: FONT_SIZE,
    textAlign: 'center',
  },
});

export default ShoppingListScreen;