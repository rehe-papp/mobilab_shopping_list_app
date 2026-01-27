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
    // Fetch existing items first
  const now = Date.now();
  const response = await axios.get(`${FIREBASE_BASE_URL}/shoppingList.json`);
  const data = response.data ?? {};

  // Normalize the new name for comparison
  const normalizedNewName = name.trim().toLowerCase();

  const duplicate = Object.values(data).some(
    (item: any) => (item.name as string).trim().toLowerCase() === normalizedNewName
  );

  if (duplicate) {
    throw new Error(`Item "${name}" already exists`);
  }
  await axios.post(`${FIREBASE_BASE_URL}/shoppingList.json`, {
    name,
    checked: false,
    createdAt: now,
    updatedAt: now,
  });
};

export const updateItem = async (
  id: string,
  checked?: boolean,
  name?: string
): Promise<void> => {
  const updates: { checked?: boolean; name?: string; updatedAt?: number; } = {};
  if (checked !== undefined) updates.checked = checked;

  if (name !== undefined) {
    // Fetch all items to check for duplicates
    const response = await axios.get(`${FIREBASE_BASE_URL}/shoppingList.json`);
    const data = response.data ?? {};

    const normalizedNewName = name.trim().toLowerCase();

    const duplicate = Object.entries(data).some(
      ([itemId, item]: [string, any]) =>
        itemId !== id && (item.name as string).trim().toLowerCase() === normalizedNewName
    );

    if (duplicate) {
      throw new Error(`Item "${name}" already exists`);
    }

    updates.name = name;
  }
  
  // Only update if something actually changed
  if (Object.keys(updates).length === 0) return;

  // Add timestamp (last-write-wins sync)
  updates.updatedAt = Date.now();

  await axios.patch(`${FIREBASE_BASE_URL}/shoppingList/${id}.json`, updates);
};


export const deleteItem = async (id: string): Promise<void> => {
  await axios.delete(`${FIREBASE_BASE_URL}/shoppingList/${id}.json`);
};