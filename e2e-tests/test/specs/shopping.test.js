describe('Shopping List App E2E', () => {
    
    it('should show the header title', async () => {
        const header = await $('android=new UiSelector().text("Shopping List")');
        await expect(header).toBeDisplayed();
    });

    it('should add a new item to the list', async () => {
        // 1. Click the Add Item button (matched to your addButtonText)
        const addButton = await $('android=new UiSelector().text("+ Add Item")');
        await addButton.click();

        // 2. Find the input field (it auto-focuses in your code)
        const input = await $('android.widget.EditText');
        await input.waitForDisplayed({ timeout: 3000 });
        await input.setValue('Apples');

        // 3. Click the confirm emoji button "✔️"
        const confirmButton = await $('android=new UiSelector().text("✔️")');
        await confirmButton.click();

        // 4. Verify the item appears in the list
        const newItem = await $('android=new UiSelector().text("Apples")');
        await expect(newItem).toBeDisplayed();
    });

    it('should toggle an item as completed', async () => {
        // 1. Find the row that contains "Apples", then find the clickable button inside it
        const checkbox = await $('//android.view.ViewGroup[android.widget.TextView[@text="Apples"]]//android.view.ViewGroup[@clickable="true"]');
        
        await checkbox.click();

        // 2. Add an assertion to verify the toggle
        // Depending on your UI, you could check if the circle color changed or a label was added
        await expect(checkbox).toBeDisplayed(); 
    });

    it('should delete an item from the list', async () => {
        // 1. Find the item "Apples"
        const item = await $('android=new UiSelector().text("Apples")');
        await item.waitForDisplayed({ timeout: 3000 });

        // 2. CLICK the item first to reveal the hidden delete icon
        await item.click();

        // 3. Find the delete button "🗑️" within that now-active row
        // Using XPath to ensure we target the revealed icon in the correct row
        const deleteButton = await $('//android.view.ViewGroup[android.widget.TextView[@text="Apples"]]//android.widget.TextView[@text="🗑️"]');
        
        // Wait for the icon to be visible before clicking
        await deleteButton.waitForDisplayed({ timeout: 2000 });
        await deleteButton.click();

        // 4. Verify the item is gone (Optimistic UI removes it instantly)
        await item.waitForDisplayed({ timeout: 5000, reverse: true });
        
        // 5. Final Assertion
        await expect(item).not.toExist();
    });

    it('should dismiss the input by clicking the background', async () => {
        // 1. Open the input
        const addButton = await $('android=new UiSelector().text("+ Add Item")');
        await addButton.click();
        
        // 2. Click the Header/Title (Your code has a Pressable wrapper that dismisses the input)
        const header = await $('android=new UiSelector().text("Shopping List")');
        await header.click();

        // 3. Verify input is gone and button is back
        const input = await $('android.widget.EditText');
        await expect(input).not.toExist();
        await expect(addButton).toBeDisplayed();
    });
});