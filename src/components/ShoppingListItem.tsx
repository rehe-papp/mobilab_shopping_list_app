import React, { useState, useEffect, memo } from 'react';
import { Dimensions, View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { ShoppingItem } from '../models/ShoppingItem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FONT_SIZE = SCREEN_HEIGHT * 0.025;
const ROW_HEIGHT = SCREEN_HEIGHT * 0.09;
const BUTTON_SIZE = SCREEN_WIDTH * 0.12;

type Props = {
  item: ShoppingItem;
  onToggle: (id: string, checked: boolean) => void;
  onDelete: (id: string) => void;
  onEditName: (id: string, newName: string) => void;
  isActive: boolean;
  setActiveItemId: (id: string | null) => void;
};

const ShoppingListItem: React.FC<Props> = memo(({
  item,
  onToggle,
  onDelete,
  onEditName,
  isActive,
  setActiveItemId,
}) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);

  useEffect(() => {
    // If this item is no longer the "active" item in the parent list,
    // we stop editing and reset the name to whatever the item actually is.
    if (!isActive) {
      setEditing(false);
      setName(item.name);
    }
  }, [isActive, item.name]);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName === item.name) {
      setEditing(false);
      setActiveItemId(null);
      return;
    }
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
      activeOpacity={0.7}
      onPress={() => {
        if (!editing) {
          if (isActive) {
            onToggle(item.id, !item.checked);
          } else {
            setActiveItemId(item.id);
          }
        }
      }}
      onLongPress={() => {
        if (!editing) {
          setActiveItemId(item.id);
          setEditing(true);
        }
      }}
      style={[
        styles.container, 
        { height: ROW_HEIGHT },
        isActive && styles.activeContainer 
      ]}
    >
      <View style={styles.contentWrapper}>
        <TouchableOpacity 
          onPress={() => onToggle(item.id, !item.checked)}
          style={[styles.checkbox, item.checked && styles.checkboxChecked]}
        >
          {item.checked && <Text style={styles.checkIcon}>✓</Text>}
        </TouchableOpacity>

        {editing ? (
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            onSubmitEditing={handleSave}
            autoFocus
            submitBehavior="blurAndSubmit"
          />
        ) : (
          <Text 
            numberOfLines={1} 
            style={[styles.itemText, item.checked && styles.checked]}
          >
            {item.name}
          </Text>
        )}
      </View>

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
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  activeContainer: {
    backgroundColor: '#f9f9f9',
  },
  contentWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4CAF50',
  },
  checkIcon: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemText: { 
    fontSize: 18, 
    color: '#333',
    flex: 1 
  },
  checked: { 
    textDecorationLine: 'line-through', 
    color: '#bbb' 
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: { backgroundColor: '#ffeded', borderColor: '#f44336', borderWidth: 1 },
  cancelButton: { backgroundColor: '#eee' },
  buttonText: { fontSize: 18 },
  input: {
    flex: 1,
    fontSize: 18,
    borderBottomWidth: 1,
    borderColor: '#4CAF50',
    paddingVertical: 4,
    color: '#333',
  },
});

export default ShoppingListItem;