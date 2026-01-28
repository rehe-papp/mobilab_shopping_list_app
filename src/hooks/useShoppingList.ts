import { useState, useEffect, useTransition, useCallback } from 'react';
import { Alert } from 'react-native';
import { ShoppingItem } from '../models/ShoppingItem';
import { fetchItems, addItem, updateItem, deleteItem } from '../api/firebaseApi';

export const useShoppingList = () => {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // We keep useTransition here so we can export 'startTransition' 
  // and 'isPending' to the UI.
  const [isPending, startTransition] = useTransition();

  /**
   * Fetches data from Firebase REST API.
   * showLoading is used for manual refreshes (pull-to-refresh).
   */
  const loadItems = useCallback(async (showLoading = false) => {
    if (showLoading) setIsRefreshing(true);
    try {
      const data = await fetchItems();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  /**
   * Initial Load + Polling
   */
  useEffect(() => {
    loadItems(true);
    
    // Polling every 5 seconds to keep REST API data semi-fresh
    const interval = setInterval(() => loadItems(), 5000);
    return () => clearInterval(interval);
  }, [loadItems]);

  /**
   * Action: Add New Item
   */
  const addNewItem = async (name: string) => {
    try {
      await addItem(name);
      await loadItems(); // Re-sync state with server
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        Alert.alert('Duplicate Item', 'That item is already on the list.');
      }
      throw error; // Re-throw so the Screen's startTransition knows it failed
    }
  };

  /**
   * Action: Edit Item Name
   */
  const editItemName = async (id: string, newName: string) => {
    try {
      await updateItem(id, undefined, newName);
      await loadItems();
    } catch (error) {
      Alert.alert('Error', 'Failed to rename item.');
      throw error;
    }
  };

  /**
   * Action: Toggle Checkbox
   */
  const toggleItem = async (id: string, checked: boolean) => {
    try {
      await updateItem(id, checked);
      await loadItems();
    } catch (error) {
      console.error('Toggle failed', error);
      throw error;
    }
  };

  /**
   * Action: Delete Item
   */
  const removeItem = async (id: string) => {
    try {
      await deleteItem(id);
      await loadItems();
    } catch (error) {
      console.error('Delete failed', error);
      throw error;
    }
  };

  return { 
    items, 
    loading: isRefreshing, 
    isPending,           
    startTransition,    
    addNewItem, 
    editItemName, 
    toggleItem, 
    removeItem, 
    refresh: () => loadItems(true) 
  };
};