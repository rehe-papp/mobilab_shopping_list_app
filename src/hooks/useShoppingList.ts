import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { ShoppingItem } from '../models/ShoppingItem';
import { fetchItems, addItem, updateItem, deleteItem } from '../api/firebaseApi';

export const useShoppingList = () => {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);


  const isEqual = (a: ShoppingItem[], b: ShoppingItem[]) => {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (
        a[i].id !== b[i].id ||
        a[i].name !== b[i].name ||
        a[i].checked !== b[i].checked
      ) {
        return false;
      }
    }
    return true;
  };

  const loadItems = async () => {
    try {
      const data = await fetchItems();
      // only update if changed
      if (!isEqual(items, data)) {
        setItems(data);
      }
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setLoading(false);
    }
  };

  const addNewItem = async (name: string) => {
    try {
      await addItem(name);
      await loadItems();
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        Alert.alert('Duplicate Item', error.message);
      } else {
        console.error('Failed to add item', error);
      }
    }
  };

  const editItemName = async (id: string, newName: string) => {
    try {
      await updateItem(id, undefined, newName);
      await loadItems();
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        Alert.alert('Duplicate Item', error.message);
      } else {
        console.error('Failed to edit item name', error);
      }
    }
  };
  const toggleItem = async (id: string, checked: boolean) => {
    try {
      await updateItem(id, checked);
      await loadItems();
    } catch (error) {
      console.error('Failed to update item', error);
    }
  };

  const removeItem = async (id: string) => {
    try {
      await deleteItem(id);
      await loadItems();
    } catch (error) {
      console.error('Failed to delete item', error);
    }
  };

  // --- Initial load + polling for synchronization ---
  useEffect(() => {
    loadItems(); // initial fetch

    const interval = setInterval(() => {
      loadItems();
    }, 3000);

    return () => clearInterval(interval); // cleanup on unmount
  }, [items]);

  return { items, loading, addNewItem, editItemName, toggleItem, removeItem, refresh: loadItems };
};
