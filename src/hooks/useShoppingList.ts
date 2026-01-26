import { useState, useEffect } from 'react';
import { ShoppingItem } from '../models/ShoppingItem';
import { fetchItems, addItem, updateItem, deleteItem } from '../api/firebaseApi';

export const useShoppingList = () => {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await fetchItems();
      setItems(data);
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
    } catch (error) {
      console.error('Failed to add item', error);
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

  useEffect(() => {
    loadItems();
  }, []);

  return { items, loading, addNewItem, toggleItem, removeItem, refresh: loadItems };
};
