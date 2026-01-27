import React, { useState } from 'react';
import { Dimensions } from 'react-native';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { ShoppingItem } from '../models/ShoppingItem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FONT_SIZE = SCREEN_HEIGHT * 0.025; // font size scaled
const ROW_HEIGHT = SCREEN_HEIGHT * 0.09; // 9% of screen height
const BUTTON_SIZE = SCREEN_WIDTH * 0.12; // 12% of screen width

type Props = {
  item: ShoppingItem;
  onToggle: (id: string, checked: boolean) => void;
  onDelete: (id: string) => void;
  onEditName: (id: string, newName: string) => void;
  isActive: boolean;
  setActiveItemId: (id: string | null) => void;
};



const ShoppingListItem: React.FC<Props> = ({
  item,
  onToggle,
  onDelete,
  onEditName,
  isActive,
  setActiveItemId,
}) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onEditName(item.id, trimmedName);
    setEditing(false);
    setActiveItemId(null);
  };

  const handleCancel = () => {
    setName(item.name);
    setEditing(false);
    setActiveItemId(null);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        if (!editing) setActiveItemId(isActive ? null : item.id);
      }}
      onLongPress={() => {
        if (!editing) onToggle(item.id, !item.checked);
      }}
      style={[styles.container, { height: ROW_HEIGHT }]}
    >
      {/* Item Name / Input */}
      {editing ? (
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          autoFocus
        />
      ) : (
        <Text style={[styles.itemText, item.checked && styles.checked]}>
          {item.name}
        </Text>
      )}

      {/* Buttons */}
      {isActive && (
        <View style={styles.actions}>
          {editing ? (
            <>
              <TouchableOpacity style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>✔️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleCancel}>
                <Text style={styles.buttonText}>✖️</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.button} onPress={() => setEditing(true)}>
                <Text style={styles.buttonText}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={() => onDelete(item.id)}>
                <Text style={styles.buttonText}>🗑️</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    justifyContent: 'space-between',
    minHeight: 70, // ensure row stays large enough
  },
  itemText: { fontSize: 20, flex: 1 },
  checked: { textDecorationLine: 'line-through', color: '#888' },

  actions: {
    flexDirection: 'row',
    gap: 10,
    marginLeft: 8,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0, // don't shrink, keep size
  },
  deleteButton: { backgroundColor: '#f44336' },
  cancelButton: { backgroundColor: '#9E9E9E' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 20 },

  input: {
    flex: 1,
    fontSize: FONT_SIZE,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
});

export default ShoppingListItem;