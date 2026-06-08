//  Step 1: Grab elements 
const resultDisplay   = document.getElementById('result');
const expressionDisplay = document.getElementById('expression');
const clearBtn        = document.getElementById('clear');
const equalsBtn       = document.getElementById('equals');
const numberBtns      = document.querySelectorAll('.btn-number');
const operatorBtns    = document.querySelectorAll('.btn-operator');

//  Step 2: State variables 
// These hold the calculator's "memory" between button presses
let currentInput  = '';   // what user is currently typing
let previousInput = '';   // the number before the operator
let operator      = '';   // which operator was pressed (+, -, *, /)
let justCalculated = false; // did we just press "=" ?

//  Step 3: Update the display 
function updateDisplay(value, expr = '') {
  resultDisplay.textContent = value;
  expressionDisplay.textContent = expr;

  // If the number is long, shrink the font so it fits
  if (value.toString().length > 9) {
    resultDisplay.classList.add('small');
  } else {
    resultDisplay.classList.remove('small');
  }

  // Remove error styling
  resultDisplay.classList.remove('error');
}

//  Step 4: Handle number button clicks
function handleNumber(value) {
  // If we just pressed "=", start fresh
  if (justCalculated) {
    currentInput = '';
    justCalculated = false;
  }

  // Allow only one decimal point
  if (value === '.' && currentInput.includes('.')) return;

  // Max 12 digits to stay within display
  if (currentInput.length >= 12) return;

  currentInput += value;
  updateDisplay(currentInput, expressionDisplay.textContent);
}

//  Step 5: Handle operator button clicks 
function handleOperator(value) {
  // Remove active highlight from all operator buttons
  operatorBtns.forEach(btn => btn.classList.remove('active'));

  // If there's a pending calculation, compute it first
  if (previousInput !== '' && currentInput !== '' && operator !== '') {
    calculate();
    previousInput = resultDisplay.textContent;
  } else if (currentInput !== '') {
    previousInput = currentInput;
  } else if (previousInput !== '') {
    // Allow changing the operator without entering a new number
  } else {
    return;
  }

  operator = value;
  currentInput = '';
  justCalculated = false;

  // Show the operator symbol on display
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' };
  updateDisplay(previousInput, `${previousInput} ${symbols[operator]}`);

  // Highlight the active operator button
  const activeBtn = [...operatorBtns].find(btn => btn.dataset.value === value);
  if (activeBtn) activeBtn.classList.add('active');
}

//  Step 6: Perform the calculation 
function calculate() {
  // Need both numbers and an operator to calculate
  if (previousInput === '' || currentInput === '' || operator === '') return;

  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  let result;

  // Switch on the operator to decide what to do
  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) {
        // Can't divide by zero!
        resultDisplay.classList.add('error');
        updateDisplay("Can't divide by 0");
        resetState();
        return;
      }
      result = a / b;
      break;
    case '%': result = a % b; break;
    default: return;
  }

  // Round to avoid floating point weirdness (e.g. 0.1 + 0.2 = 0.30000000004)
  result = parseFloat(result.toFixed(10));

  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' };
  const expr = `${previousInput} ${symbols[operator]} ${currentInput} =`;

  updateDisplay(result, expr);

  // The result becomes the new "previous" in case user chains operations
  previousInput = result.toString();
  currentInput  = result.toString();
  operator      = '';
  justCalculated = true;

  // Remove operator highlight
  operatorBtns.forEach(btn => btn.classList.remove('active'));
}

// Step 7: Clear / Reset 
function resetState() {
  currentInput   = '';
  previousInput  = '';
  operator       = '';
  justCalculated = false;
  operatorBtns.forEach(btn => btn.classList.remove('active'));
}

function handleClear() {
  resetState();
  updateDisplay('0', '');
}

//  Step 8: Attach event listeners to buttons 

// Number buttons (0–9 and decimal)
numberBtns.forEach(btn => {
  btn.addEventListener('click', () => handleNumber(btn.dataset.value));
});

// Operator buttons (+, -, ×, ÷, %)
operatorBtns.forEach(btn => {
  btn.addEventListener('click', () => handleOperator(btn.dataset.value));
});

// Clear button
clearBtn.addEventListener('click', handleClear);

// Equals button
equalsBtn.addEventListener('click', calculate);

//  Step 9: Keyboard support 
// This lets users type on their keyboard instead of clicking
document.addEventListener('keydown', (event) => {
  const key = event.key;

  if (key >= '0' && key <= '9') handleNumber(key);
  else if (key === '.')         handleNumber('.');
  else if (key === '+')         handleOperator('+');
  else if (key === '-')         handleOperator('-');
  else if (key === '*')         handleOperator('*');
  else if (key === '/')         { event.preventDefault(); handleOperator('/'); }
  else if (key === '%')         handleOperator('%');
  else if (key === 'Enter' || key === '=') calculate();
  else if (key === 'Backspace') {
    // Delete the last character
    if (currentInput.length > 0) {
      currentInput = currentInput.slice(0, -1);
      updateDisplay(currentInput || '0', expressionDisplay.textContent);
    }
  }
  else if (key === 'Escape') handleClear();
});
