import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ShoppingListItem from '../ShoppingListItem';
import { ShoppingItem } from '../../models/ShoppingItem';

describe('ShoppingListItem', () => {
  const mockItem: ShoppingItem = {
    id: '1',
    name: 'Milk',
    checked: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const defaultProps = {
    item: mockItem,
    onToggle: jest.fn(),
    onDelete: jest.fn(),
    onEditName: jest.fn(),
    isActive: false,
    setActiveItemId: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the item name correctly', () => {
    const { getByText } = render(<ShoppingListItem {...defaultProps} />);
    expect(getByText('Milk')).toBeTruthy();
  });

  it('calls setActiveItemId on press when not active', () => {
    const { getByText } = render(<ShoppingListItem {...defaultProps} />);
    fireEvent.press(getByText('Milk'));
    expect(defaultProps.setActiveItemId).toHaveBeenCalledWith('1');
  });

  it('calls onToggle on press when already active', () => {
    const { getByText } = render(<ShoppingListItem {...defaultProps} isActive={true} />);
    fireEvent.press(getByText('Milk'));
    expect(defaultProps.onToggle).toHaveBeenCalledWith('1', true);
  });

  it('enters editing mode on long press', () => {
    const { getByText, getByDisplayValue } = render(<ShoppingListItem {...defaultProps} />);
    fireEvent(getByText('Milk'), 'onLongPress');
    
    expect(defaultProps.setActiveItemId).toHaveBeenCalledWith('1');
    expect(getByDisplayValue('Milk')).toBeTruthy(); // TextInput should appear
  });

  it('calls onEditName when saving a valid new name', () => {
    // Start in active/editing mode
    const { getByText, getByDisplayValue } = render(
      <ShoppingListItem {...defaultProps} isActive={true} />
    );
    
    // Trigger edit mode via the button
    fireEvent.press(getByText('✏️'));
    
    const input = getByDisplayValue('Milk');
    fireEvent.changeText(input, 'Oat Milk');
    fireEvent.press(getByText('✔️'));

    expect(defaultProps.onEditName).toHaveBeenCalledWith('1', 'Oat Milk');
    expect(defaultProps.setActiveItemId).toHaveBeenCalledWith(null);
  });

  it('cancels editing and resets name when the cancel button is pressed', () => {
    const { getByText, getByDisplayValue, queryByDisplayValue } = render(
      <ShoppingListItem {...defaultProps} isActive={true} />
    );
    
    fireEvent.press(getByText('✏️'));
    const input = getByDisplayValue('Milk');
    fireEvent.changeText(input, 'Modified Name');
    
    fireEvent.press(getByText('✖️'));
    
    expect(defaultProps.onEditName).not.toHaveBeenCalled();
    expect(queryByDisplayValue('Modified Name')).toBeNull();
    expect(getByText('Milk')).toBeTruthy();
  });

  it('calls onDelete when delete button is pressed', () => {
    const { getByText } = render(<ShoppingListItem {...defaultProps} isActive={true} />);
    fireEvent.press(getByText('🗑️'));
    expect(defaultProps.onDelete).toHaveBeenCalledWith('1');
  });

  it('closes editing mode automatically when isActive becomes false (useEffect)', async () => {
    const { getByText, getByDisplayValue, queryByDisplayValue, rerender } = render(
      <ShoppingListItem {...defaultProps} isActive={true} />
    );
    // Manually trigger edit state inside component (mimic long press)'
    fireEvent(getByText('Milk'), 'onLongPress');
    
    expect(getByDisplayValue('Milk')).toBeTruthy();
    // Rerender with isActive = false
    rerender(<ShoppingListItem {...defaultProps} isActive={false} />);

    await waitFor(() => {
      expect(queryByDisplayValue('Milk')).toBeNull(); // Input should be gone
      expect(getByText('Milk')).toBeTruthy(); // Should be back to regular text
    });
  });
});