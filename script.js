// Global array to store all component objects
let components = [];

// Constants for calculations
const OVERHEAD_RATE = 0.10; // 10%
const PROFIT_RATE = 0.20;    // 20%
const VAT_RATE = 0.15;       // 15%

/**
 * Formats a number to LKR currency string (e.g., LKR 45,000.00)
 * @param {number} amount - The number to format.
 * @returns {string} The formatted LKR string.
 */
function formatLKR(amount) {
    const value = parseFloat(amount) || 0;
    return 'LKR ' + value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Adds a new component row to the table based on user input.
 */
function addItemRow() {
    // 1. Get user inputs from the form
    const description = document.getElementById('itemDescription').value.trim();
    const category = document.getElementById('itemCategory').value;
    const thickness = document.getElementById('itemThickness').value; // NEW
    const unit = document.getElementById('itemUnit').value.trim(); // Changed to text input
    const quantity = parseFloat(document.getElementById('itemQuantity').value);
    const unitCost = parseFloat(document.getElementById('itemUnitCost').value);
    const notes = document.getElementById('itemNotes').value.trim();

    // 2. Validation
    if (!description || !unit || isNaN(quantity) || isNaN(unitCost) || quantity <= 0 || unitCost <= 0) {
        alert("Please ensure all fields (Description, Unit, Quantity, Unit Cost) have valid positive entries.");
        return;
    }

    // 3. Create the new component object
    const lineTotal = quantity * unitCost;

    const newComponent = {
        id: Date.now(), 
        description: description,
        category: category,
        thickness: thickness, // NEW
        unit: unit,
        quantity: quantity,
        unitCost: unitCost,
        lineTotal: lineTotal,
        notes: notes
    };

    // 4. Add to the components array and update UI
    components.push(newComponent);
    renderTable();
    
    // 5. Clear inputs 
    document.getElementById('itemDescription').value = '';
    document.getElementById('itemQuantity').value = '';
    document.getElementById('itemUnitCost').value = '';
    document.getElementById('itemNotes').value = '';
    document.getElementById('itemUnit').value = '';
    document.getElementById('itemDescription').focus(); 
}

/**
 * Handles in-place editing when a contenteditable cell loses focus (onblur).
 * @param {HTMLElement} element - The cell that was edited.
 * @param {number} id - The ID of the component being edited.
 * @param {string} field - The property name being updated ('quantity', 'unitCost', etc.).
 */
function editItemInPlace(element, id, field) {
    const value = element.textContent.trim();
    const component = components.find(c => c.id === id);

    if (!component) return;

    let newValue = value;

    // Convert number fields back to numbers, ensuring validation
    if (field === 'quantity' || field === 'unitCost') {
        newValue = parseFloat(value);
        if (isNaN(newValue) || newValue <= 0) {
            alert("Quantity and Unit Cost must be valid positive numbers. Reverting change.");
            // Revert the display to the old value
            element.textContent = component[field].toFixed(2);
            return;
        }
    }
    
    // Update the component object
    component[field] = newValue;
    
    // Recalculate line total if quantity or cost changed
    if (field === 'quantity' || field === 'unitCost') {
        component.lineTotal = component.quantity * component.unitCost;
    }

    // Re-render the table to reflect updated totals and clean formatting
    renderTable();
}

/**
 * Removes a component from the list by ID and recalculates.
 * @param {number} id - The unique ID of the component to remove.
 */
function removeItem(id) {
    components = components.filter(component => component.id !== id);
    renderTable();
}

/**
 * Renders all components and triggers cost calculations.
 */
function renderTable() {
    const tableBody = document.getElementById('materialTableBody');
    tableBody.innerHTML = ''; // Clear existing rows

    let subtotal = 0;

    components.forEach(item => {
        subtotal += item.lineTotal;
        
        const row = tableBody.insertRow();
        
        // Helper function for creating editable cells
        const createEditableCell = (value, field, isNumeric = false) => {
            const cell = row.insertCell();
            cell.textContent = value;
            cell.contentEditable = true;
            
            // Apply different classes for better styling/identification
            if (isNumeric) {
                cell.className = 'editable-numeric';
                cell.textContent = parseFloat(value).toFixed(2);
            } else {
                cell.className = 'editable-text';
            }
            
            // Attach the edit function when the cell loses focus
            cell.onblur = (e) => editItemInPlace(e.target, item.id, field);
            return cell;
        };

        // Cells 1-3: Editable Text Fields
        createEditableCell(item.description, 'description');
        createEditableCell(item.category, 'category');
        createEditableCell(item.thickness, 'thickness'); // NEW

        // Cell 4: Unit (Non-editable for simplicity, using text input)
        createEditableCell(item.unit, 'unit');

        // Cells 5-6: Editable Numeric Fields
        createEditableCell(item.quantity, 'quantity', true);
        createEditableCell(item.unitCost, 'unitCost', true);
        
        // Cell 7: Total Cost (Auto-calculated, not editable)
        const totalCell = row.insertCell();
        totalCell.textContent = formatLKR(item.lineTotal);
        
        // Cell 8: Notes (Editable Text)
        createEditableCell(item.notes, 'notes');

        // Cell 9: Action (Remove Button)
        const removeCell = row.insertCell();
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Remove';
        removeBtn.className = 'remove-btn';
        removeBtn.onclick = () => removeItem(item.id);
        removeCell.appendChild(removeBtn);
    });

    // Update the final summary display
    updateSummary(subtotal);
}

/**
 * Performs all final calculations and updates the summary display.
 * @param {number} subtotal - The accumulated Subtotal (Cost of Goods).
 */
function updateSummary(subtotal) {
    // Calculations
    const overhead = subtotal * OVERHEAD_RATE;
    const profit = subtotal * PROFIT_RATE;
    const totalBeforeVat = subtotal + overhead + profit;
    const vat = totalBeforeVat * VAT_RATE;
    const finalPrice = totalBeforeVat + vat;

    // Display Section Update
    document.getElementById('subtotalDisplay').textContent = formatLKR(subtotal);
    document.getElementById('overheadDisplay').textContent = formatLKR(overhead);
    document.getElementById('profitDisplay').textContent = formatLKR(profit);
    document.getElementById('totalBeforeVatDisplay').textContent = formatLKR(totalBeforeVat);
    document.getElementById('vatDisplay').textContent = formatLKR(vat);
    document.getElementById('finalPriceDisplay').textContent = formatLKR(finalPrice);
}

/**
 * Resets all inputs and the component list.
 */
function resetCalculator() {
    if (confirm("Are you sure you want to reset the entire calculation?")) {
        components = [];
        renderTable();
        document.getElementById('projectName').value = '';
        document.getElementById('projectDate').value = new Date().toISOString().split('T')[0];
        alert("Calculator has been reset.");
    }
}

/**
 * Placeholder for Export to PDF functionality.
 */
function exportToPDF() {
    alert("Use your browser's Print function (Ctrl+P or Cmd+P) and choose 'Save as PDF' to export this cost summary.");
    window.print();
}

// Set default date on load and initialize
window.onload = function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('projectDate').value = today;
    // Initial call to set displays
    updateSummary(0); 
};