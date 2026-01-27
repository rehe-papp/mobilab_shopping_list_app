import { renderHook, act } from '@testing-library/react-hooks';
import { useShoppingList } from '../../hooks/useShoppingList';
import * as api from '../../api/firebaseApi';

jest.mock('../api/firebaseApi');
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn().mockResolvedValue(null),
}));

describe('useShoppingList hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should load items from API on init', async () => {
    const mockItems = [
      { id: '1', name: 'Milk', checked: false, createdAt: 123, updatedAt: 123 },
    ];
    (api.fetchItems as jest.Mock).mockResolvedValue(mockItems);

    const { result, waitForNextUpdate } = renderHook(() => useShoppingList());

    // wait for loadItems to finish
    await waitForNextUpdate();

    expect(result.current.items).toEqual(mockItems);
    expect(result.current.loading).toBe(false);
  });

  it('should add new item', async () => {
    (api.addItem as jest.Mock).mockResolvedValue(undefined);
    (api.fetchItems as jest.Mock).mockResolvedValue([
      { id: '1', name: 'Milk', checked: false, createdAt: 123, updatedAt: 123 },
    ]);

    const { result, waitForNextUpdate } = renderHook(() => useShoppingList());

    await waitForNextUpdate();

    await act(async () => {
      await result.current.addNewItem('Milk');
    });

    expect(api.addItem).toHaveBeenCalledWith('Milk');
    expect(api.fetchItems).toHaveBeenCalled();
  });

  it('should edit item name', async () => {
    (api.updateItem as jest.Mock).mockResolvedValue(undefined);
    (api.fetchItems as jest.Mock).mockResolvedValue([
      { id: '1', name: 'Milk', checked: false, createdAt: 123, updatedAt: 123 },
    ]);

    const { result, waitForNextUpdate } = renderHook(() => useShoppingList());
    await waitForNextUpdate();

    await act(async () => {
      await result.current.editItemName('1', 'Almond Milk');
    });

    expect(api.updateItem).toHaveBeenCalledWith('1', undefined, 'Almond Milk');
    expect(api.fetchItems).toHaveBeenCalled();
  });

  it('should toggle item', async () => {
    (api.updateItem as jest.Mock).mockResolvedValue(undefined);
    (api.fetchItems as jest.Mock).mockResolvedValue([
      { id: '1', name: 'Milk', checked: false, createdAt: 123, updatedAt: 123 },
    ]);

    const { result, waitForNextUpdate } = renderHook(() => useShoppingList());
    await waitForNextUpdate();

    await act(async () => {
      await result.current.toggleItem('1', true);
    });

    expect(api.updateItem).toHaveBeenCalledWith('1', true);
  });

  it('should remove item', async () => {
    (api.deleteItem as jest.Mock).mockResolvedValue(undefined);
    (api.fetchItems as jest.Mock).mockResolvedValue([]);

    const { result, waitForNextUpdate } = renderHook(() => useShoppingList());
    await waitForNextUpdate();

    await act(async () => {
      await result.current.removeItem('1');
    });

    expect(api.deleteItem).toHaveBeenCalledWith('1');
  });
});