import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Button, TouchableOpacity } from 'react-native';
import { useShoppingList } from '../hooks/useShoppingList';
import { ShoppingItem } from '../models/ShoppingItem';

const ShoppingListScreen = () => {
  const { items, loading, addNewItem, toggleItem, removeItem } = useShoppingList();
  const [newItem, setNewItem] = useState('');

  const handleAdd = () => {
    if (newItem.trim() === '') return;
    addNewItem(newItem);
    setNewItem('');
  };

  const renderItem = ({ item }: { item: ShoppingItem }) => (
    <View style={styles.item}>
      <TouchableOpacity onPress={() => toggleItem(item.id, !item.checked)}>
        <Text style={[styles.itemText, item.checked && styles.checked]}>{item.name}</Text>
      </TouchableOpacity>
      <Button title="Delete" onPress={() => removeItem(item.id)} />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopping List</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add new item"
          value={newItem}
          onChangeText={setNewItem}
        />
        <Button title="Add" onPress={handleAdd} />
      </View>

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
  inputContainer: { flexDirection: 'row', marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 8,
    marginRight: 8,
    borderRadius: 4,
  },
  item: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemText: { fontSize: 18 },
  checked: { textDecorationLine: 'line-through', color: '#888' },
});

export default ShoppingListScreen;