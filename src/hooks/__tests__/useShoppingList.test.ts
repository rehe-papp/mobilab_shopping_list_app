import { renderHook, act, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useShoppingList } from '../useShoppingList';
import * as api from '../../api/firebaseApi';

// 1. Mocks
jest.mock('../../api/firebaseApi');
const mockedApi = api as jest.Mocked<typeof api>;

// Mock React Native Alert
const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

describe('useShoppingList Hook', () => {
  const mockItems = [
    { id: '1', name: 'Milk', checked: false, createdAt: 100, updatedAt: 100 },
    { id: '2', name: 'Bread', checked: true, createdAt: 200, updatedAt: 200 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // Enable timer mocks for polling tests
    mockedApi.fetchItems.mockResolvedValue(mockItems);
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  const renderHookSettled = async () => {
    const rendered = renderHook(() => useShoppingList());
    await waitFor(() => expect(rendered.result.current.loading).toBe(false));
    return rendered;
  };

  // --- INITIAL LOAD & POLLING ---
  
  it('should load items on mount and refresh every 5 seconds', async () => {
    // renderHook triggers the useEffect. We must waitFor the first fetch to settle.
    const { result } = await renderHookSettled();

    await act(async () => {
      // flush the initial useEffect fetch + state updates
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.items).toEqual(mockItems);
    });

    // When advancing timers, wrap in act to handle the resulting state update
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });

    await waitFor(() => {
      expect(mockedApi.fetchItems).toHaveBeenCalledTimes(2);
    });
  });

  // --- ADDING ITEMS ---

  it('should call addItem and re-sync the list', async () => {
    mockedApi.addItem.mockResolvedValueOnce({ id: '3' } as any);
    const { result } = await renderHookSettled();

    await act(async () => {
      await result.current.addNewItem('Eggs');
    });

    expect(mockedApi.addItem).toHaveBeenCalledWith('Eggs');
    expect(mockedApi.fetchItems).toHaveBeenCalled();
  });

  it('should alert user when adding a duplicate item', async () => {
    mockedApi.addItem.mockRejectedValueOnce(new Error('already exists'));
    const { result } = await renderHookSettled();

    // We expect the promise to throw so the UI transition can handle it
    await expect(result.current.addNewItem('Milk')).rejects.toThrow();
    
    expect(alertSpy).toHaveBeenCalledWith(
      'Duplicate Item',
      'That item is already on the list.'
    );
  });

  // --- EDITING & TOGGLING ---

  it('should update an item name and refresh', async () => {
    const { result } = await renderHookSettled();

    await act(async () => {
      await result.current.editItemName('1', 'Oat Milk');
    });

    expect(mockedApi.updateItem).toHaveBeenCalledWith('1', undefined, 'Oat Milk');
    expect(mockedApi.fetchItems).toHaveBeenCalled();
  });

  it('should toggle item checked status', async () => {
    const { result } = await renderHookSettled();

    await act(async () => {
      await result.current.toggleItem('1', true);
    });

    expect(mockedApi.updateItem).toHaveBeenCalledWith('1', true);
  });

  // --- DELETING ---

  it('should remove an item and refresh', async () => {
    const { result } = await renderHookSettled();

    await act(async () => {
      await result.current.removeItem('1');
    });

    expect(mockedApi.deleteItem).toHaveBeenCalledWith('1');
    expect(mockedApi.fetchItems).toHaveBeenCalled();
  });

  // --- REFRESH LOGIC ---

  it('should show loading state during manual refresh', async () => {
    // mount fetch resolves normally
    mockedApi.fetchItems.mockResolvedValueOnce(mockItems);

    // refresh fetch is delayed
    let resolveRequest!: (value: any) => void;
    mockedApi.fetchItems.mockImplementationOnce(
      () => new Promise((resolve) => { resolveRequest = resolve; })
    );

    const { result } = await renderHookSettled();

    // wait for mount fetch to finish
    await waitFor(() => expect(result.current.loading).toBe(false));

    // trigger refresh WITHOUT awaiting act(async ...)
    act(() => {
      result.current.refresh();
    });

    expect(result.current.loading).toBe(true);

    // resolve refresh request
    await act(async () => {
      resolveRequest(mockItems);
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  // --- REACT 19 CONCURRENCY ---

  it('should expose startTransition and isPending', () => {
    const { result } = renderHook(() => useShoppingList());
    
    expect(typeof result.current.startTransition).toBe('function');
    expect(typeof result.current.isPending).toBe('boolean');
  });
});