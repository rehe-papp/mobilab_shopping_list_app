import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ShoppingListScreen from '../ShoppingListScreen';
import { useShoppingList } from '../../hooks/useShoppingList';

// 1. Mock the custom hook
jest.mock('../../hooks/useShoppingList');
const mockUseShoppingList = useShoppingList as jest.MockedFunction<typeof useShoppingList>;

describe('ShoppingListScreen', () => {
  const mockItems = [
    { id: '1', name: 'Zucchini', checked: false, createdAt: 100, updatedAt: 100 },
    { id: '2', name: 'Apples', checked: false, createdAt: 200, updatedAt: 200 },
    { id: '3', name: 'Bananas', checked: true, createdAt: 150, updatedAt: 150 },
  ];

  const mockHookReturn = {
    items: mockItems,
    loading: false,
    isPending: false,
    startTransition: (cb: () => void) => cb(),
    addNewItem: jest.fn(),
    toggleItem: jest.fn(),
    removeItem: jest.fn(),
    editItemName: jest.fn(),
    refresh: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseShoppingList.mockReturnValue(mockHookReturn);
  });

  // --- RENDERING & UI STATE ---

  it('renders the title and initial items', () => {
    const { getByText } = render(<ShoppingListScreen />);
    expect(getByText('Shopping List')).toBeTruthy();
    expect(getByText('Apples')).toBeTruthy();
    expect(getByText('Zucchini')).toBeTruthy();
  });

  // --- ADD ITEM LOGIC ---

  it('shows/hides the input field when toggling "+ Add Item"', () => {
    const { getByText, getByPlaceholderText, queryByText, queryByPlaceholderText } = render(<ShoppingListScreen />);
    
    fireEvent.press(getByText('+ Add Item'));
    expect(getByPlaceholderText('Enter new item...')).toBeTruthy();
    expect(queryByText('+ Add Item')).toBeNull();

    fireEvent.press(getByText('✖️'));
    expect(getByText('+ Add Item')).toBeTruthy();
    expect(queryByPlaceholderText('Enter new item...')).toBeNull();
  });

  it('calls addNewItem and closes input on confirm', async () => {
    const { getByText, getByPlaceholderText } = render(<ShoppingListScreen />);
    
    fireEvent.press(getByText('+ Add Item'));
    fireEvent.changeText(getByPlaceholderText('Enter new item...'), 'Carrots');
    fireEvent.press(getByText('✔️'));

    expect(mockHookReturn.addNewItem).toHaveBeenCalledWith('Carrots');
    await waitFor(() => expect(getByText('+ Add Item')).toBeTruthy());
  });

  // --- SORTING LOGIC ---


  it('updates sorting when SortMode and SortOrder change', () => {
    const { getByText, getAllByText } = render(<ShoppingListScreen />);
    
    // Change to Name sorting (Click through: Created -> Edited -> Name)
    const sortBtn = getByText(/Sort by:/);
    fireEvent.press(sortBtn); // Edited
    fireEvent.press(sortBtn); // Name
    
    // Change to Ascending
    fireEvent.press(getByText('⬇️ Descending'));

    // Alphabetical Asc: Apples, Bananas, then Zucchinis
    const itemTexts = getAllByText(/Zucchini|Apples|Bananas/).map(t => t.props.children);
    expect(itemTexts[0]).toBe('Apples');
    expect(itemTexts[1]).toBe('Bananas');
  });

  // --- INTERACTION & DISMISSAL ---

  it('closes "Add Item" input when an existing item is pressed', async () => {
    const { getByText, getByPlaceholderText, queryByPlaceholderText } = render(<ShoppingListScreen />);
    
    fireEvent.press(getByText('+ Add Item'));
    expect(getByPlaceholderText('Enter new item...')).toBeTruthy();

    // Interaction with existing item
    fireEvent.press(getByText('Apples'));

    await waitFor(() => {
      expect(queryByPlaceholderText('Enter new item...')).toBeNull();
    });
  });

  it('dismisses all active states when background is pressed', async () => {
    const { getByText, getByPlaceholderText, queryByPlaceholderText } = render(<ShoppingListScreen />);
    
    fireEvent.press(getByText('+ Add Item'));
    
    // Simulate background press by pressing the title (bubbles to parent Pressable)
    fireEvent.press(getByText('Shopping List'));

    await waitFor(() => {
      expect(queryByPlaceholderText('Enter new item...')).toBeNull();
    });
  });

  // --- ITEM ACTIONS (DELEGATION) ---

  it('calls removeItem when the delete icon is pressed', () => {
    const { getByText } = render(<ShoppingListScreen />);
    
    // Activate item 2 (Apples)
    fireEvent.press(getByText('Apples'));
    
    // Press delete
    fireEvent.press(getByText('🗑️'));
    expect(mockHookReturn.removeItem).toHaveBeenCalledWith('2');
  });

  it('calls toggleItem when an active item is pressed', () => {
    const { getByText } = render(<ShoppingListScreen />);
    
    fireEvent.press(getByText('Apples')); // Activate
    fireEvent.press(getByText('Apples')); // Toggle

    expect(mockHookReturn.toggleItem).toHaveBeenCalledWith('2', true);
  });
});