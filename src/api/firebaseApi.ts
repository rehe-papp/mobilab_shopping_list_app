import axios from 'axios';
import { ShoppingItem } from '../models/ShoppingItem';
import { FIREBASE_BASE_URL } from '@env';

if (!FIREBASE_BASE_URL) {
  throw new Error('FIREBASE_BASE_URL is not defined');
}

export const fetchItems = async (): Promise<ShoppingItem[]> => {
  const response = await axios.get(`${FIREBASE_BASE_URL}/shoppingList.json`);
  const data = response.data ?? {};

  return Object.entries(data).map(([id, item]) => ({
    id,
    ...(item as Omit<ShoppingItem, 'id'>),
  }));
};

export const addItem = async (name: string): Promise<void> => {
  await axios.post(`${FIREBASE_BASE_URL}/shoppingList.json`, {
    name,
    checked: false,
  });
};

export const updateItem = async (
  id: string,
  checked: boolean
): Promise<void> => {
  await axios.patch(`${FIREBASE_BASE_URL}/shoppingList/${id}.json`, { checked });
};

export const deleteItem = async (id: string): Promise<void> => {
  await axios.delete(`${FIREBASE_BASE_URL}/shoppingList/${id}.json`);
};