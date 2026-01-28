import React, { useState, useOptimistic, useCallback } from 'react';
import { Dimensions, View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Pressable, Keyboard } from 'react-native';
import { useShoppingList } from '../hooks/useShoppingList';
import ShoppingListItem from '../components/ShoppingListItem';
import { ShoppingItem } from '../models/ShoppingItem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FONT_SIZE = SCREEN_HEIGHT * 0.025;
const ROW_HEIGHT = SCREEN_HEIGHT * 0.09;
const BUTTON_SIZE = SCREEN_WIDTH * 0.12;

const ShoppingListScreen = () => {
  type SortMode = 'name' | 'createdAt' | 'updatedAt';

  const [sortMode, setSortMode] = useState<SortMode>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  const { items, loading, isPending, startTransition, addNewItem, toggleItem, removeItem, editItemName } = useShoppingList();

  //Optimistic UI  This allows the list to update locally BEFORE the REST API responds.
  const [optimisticItems, setOptimisticUpdate] = useOptimistic(
    items,
    (state: ShoppingItem[], action: { type: string; payload: any }) => {
      switch (action.type) {
        case 'toggle':
          return state.map(item => 
            item.id === action.payload.id ? { ...item, checked: action.payload.checked } : item
          );
        case 'delete':
          return state.filter(item => item.id !== action.payload.id);
        case 'add':
          return [...state, action.payload.newItem];
        default:
          return state;
      }
    }
  );

  const handleItemInteraction = useCallback((id: string | null) => {
    setActiveItemId(id);
    if (adding) {
      setAdding(false);
      setNewItemName('');
      Keyboard.dismiss();
    }
  }, [adding]);

const handleAddConfirm = async () => {
  if (newItemName.trim() === '') return;
  
  const name = newItemName;
  setNewItemName('');
  setAdding(false);

  startTransition(async () => {
    const tempItem: ShoppingItem = {
      id: Math.random().toString(), 
      name,
      checked: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    setOptimisticUpdate({ type: 'add', payload: { newItem: tempItem } });

    try {
      await addNewItem(name);
    } catch (error) {
      console.error("Failed to add item to REST API", error);
    }
  });
};

  const handleToggle = (id: string, checked: boolean) => {
    startTransition(async () => {
    setOptimisticUpdate({ type: 'toggle', payload: { id, checked } });
    
    try {
      await toggleItem(id, checked);
    } catch (error) {
      console.error("Failed to sync toggle", error);
    }
  });
};

const handleDelete = (id: string) => {
  startTransition(async () => {
    setOptimisticUpdate({ type: 'delete', payload: { id } });
    try {
      await removeItem(id);
    } catch (error) {
      console.error("Failed to sync delete", error);
    }
  });
};

  const sortedItems = [...optimisticItems]
    .sort((a, b) => Number(a.checked) - Number(b.checked))
    .sort((a, b) => {
      let result = 0;
      if (sortMode === 'name') result = a.name.localeCompare(b.name);
      else if (sortMode === 'createdAt') result = a.createdAt - b.createdAt;
      else result = a.updatedAt - b.updatedAt;
      return sortOrder === 'asc' ? result : -result;
    });

  const renderItem = useCallback(({ item }: { item: ShoppingItem }) => (
  <ShoppingListItem
    item={item}
    onToggle={handleToggle}
    onDelete={handleDelete}
    onEditName={editItemName}
    isActive={activeItemId === item.id}
    setActiveItemId={handleItemInteraction}
  />
), [activeItemId, handleToggle, handleDelete, editItemName]);

  return (
    <View style={styles.container}>
      <Pressable 
      style={{ flex: 1 }} 
      onPress={() => {
        setActiveItemId(null);
        setAdding(false);
        setNewItemName(''); 
        Keyboard.dismiss();
      }}
      >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Shopping List</Text>
        {isPending && <ActivityIndicator size="small" color="#4CAF50" />}
      </View>

      <View style={styles.sortRow}>
        <TouchableOpacity style={styles.sortButton} onPress={() => setSortMode(p => p === 'name' ? 'createdAt' : p === 'createdAt' ? 'updatedAt' : 'name')}>
          <Text style={styles.sortText}>
            Sort by: {
              sortMode === 'name' ? 'Name' : 
              sortMode === 'createdAt' ? 'Created' : 'Edited'
            }
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.sortButton} onPress={() => setSortOrder(p => p === 'asc' ? 'desc' : 'asc')}>
          <Text style={styles.sortText}>
            {sortOrder === 'asc' ? '⬆️ Ascending' : '⬇️ Descending'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Adding items button */}
      <View style={styles.addContainer}>
        <Pressable onPress={(e) => e.stopPropagation()}>
          {adding ? (
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Enter new item..."
                value={newItemName}
                onChangeText={setNewItemName}
                onSubmitEditing={handleAddConfirm} // "Enter" on keyboard saves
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
        </Pressable>
      </View>

      {loading && items.length === 0 ? (
        <ActivityIndicator size="large" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={sortedItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
      </Pressable>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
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
  sortRow: {
  flexDirection: 'row',
  gap: 8,
  marginBottom: 12,
  },
  sortButton: {
    backgroundColor: '#eee',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  sortText: {
    fontSize: FONT_SIZE * 0.75,
    fontWeight: '600',
  },
});

export default ShoppingListScreen;