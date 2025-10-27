document.addEventListener('DOMContentLoaded', function() {
    // Calculator state
    let currentOperand = '0';
    let previousOperand = '';
    let operation = null;
    let resetScreen = false;
    let calculationHistory = JSON.parse(localStorage.getItem('calculatorHistory')) || [];

    // DOM elements
    const currentOperationElement = document.querySelector('.current-operation');
    const previousOperationElement = document.querySelector('.previous-operation');
    const historyListElement = document.getElementById('historyList');
    const clearHistoryButton = document.getElementById('clearHistory');

    // Initialize calculator
    updateDisplay();
    renderHistory();

    // Event listeners for buttons
    document.querySelectorAll('.number').forEach(button => {
        button.addEventListener('click', () => appendNumber(button.dataset.number));
    });

    document.querySelectorAll('.operation').forEach(button => {
        button.addEventListener('click', () => setOperation(button.dataset.operation));
    });

    document.querySelectorAll('.function').forEach(button => {
        button.addEventListener('click', () => handleFunction(button.dataset.action));
    });

    document.querySelector('.equals').addEventListener('click', calculate);

    clearHistoryButton.addEventListener('click', clearHistory);

    // Keyboard support
    document.addEventListener('keydown', handleKeyboardInput);

    // Functions
    function appendNumber(number) {
        if (currentOperand === '0' || resetScreen) {
            currentOperand = number;
            resetScreen = false;
        } else {
            currentOperand += number;
        }
        updateDisplay();
    }

    function setOperation(op) {
        if (currentOperand === '') return;
        
        if (previousOperand !== '') {
            calculate();
        }
        
        operation = op;
        previousOperand = currentOperand;
        resetScreen = true;
        updateDisplay();
    }

    function calculate() {
        if (previousOperand === '' || operation === null || resetScreen) return;
        
        let computation;
        const prev = parseFloat(previousOperand);
        const current = parseFloat(currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    alert("Cannot divide by zero!");
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        // Add to history
        const historyItem = {
            expression: `${previousOperand} ${operation} ${currentOperand}`,
            result: computation
        };
        
        calculationHistory.unshift(historyItem);
        if (calculationHistory.length > 10) {
            calculationHistory.pop();
        }
        
        localStorage.setItem('calculatorHistory', JSON.stringify(calculationHistory));
        renderHistory();
        
        currentOperand = computation.toString();
        operation = null;
        previousOperand = '';
        resetScreen = true;
        updateDisplay();
    }

    function handleFunction(action) {
        switch (action) {
            case 'clear':
                clear();
                break;
            case 'backspace':
                backspace();
                break;
            case 'decimal':
                addDecimal();
                break;
            case 'percentage':
                percentage();
                break;
            case 'square':
                square();
                break;
            case 'sqrt':
                squareRoot();
                break;
            case 'negate':
                negate();
                break;
        }
        updateDisplay();
    }

    function clear() {
        currentOperand = '0';
        previousOperand = '';
        operation = null;
    }

    function backspace() {
        if (currentOperand.length === 1) {
            currentOperand = '0';
        } else {
            currentOperand = currentOperand.slice(0, -1);
        }
    }

    function addDecimal() {
        if (resetScreen) {
            currentOperand = '0.';
            resetScreen = false;
            return;
        }
        
        if (currentOperand.includes('.')) return;
        currentOperand += '.';
    }

    function percentage() {
        currentOperand = (parseFloat(currentOperand) / 100).toString();
    }

    function square() {
        currentOperand = (parseFloat(currentOperand) ** 2).toString();
        resetScreen = true;
    }

    function squareRoot() {
        if (parseFloat(currentOperand) < 0) {
            alert("Cannot calculate square root of a negative number!");
            return;
        }
        currentOperand = Math.sqrt(parseFloat(currentOperand)).toString();
        resetScreen = true;
    }

    function negate() {
        currentOperand = (parseFloat(currentOperand) * -1).toString();
    }

    function updateDisplay() {
        currentOperationElement.textContent = currentOperand;
        
        if (operation != null) {
            previousOperationElement.textContent = `${previousOperand} ${operation}`;
        } else {
            previousOperationElement.textContent = '';
        }
    }

    function handleKeyboardInput(e) {
        if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
        if (e.key === '.') addDecimal();
        if (e.key === '=' || e.key === 'Enter') calculate();
        if (e.key === 'Backspace') backspace();
        if (e.key === 'Escape') clear();
        if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            let op = e.key;
            if (op === '*') op = '×';
            if (op === '/') op = '÷';
            setOperation(op);
        }
    }

    function renderHistory() {
        historyListElement.innerHTML = '';
        
        if (calculationHistory.length === 0) {
            historyListElement.innerHTML = '<div class="history-item">No calculations yet</div>';
            return;
        }
        
        calculationHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div>${item.expression}</div>
                <div><strong>= ${item.result}</strong></div>
            `;
            
            historyItem.addEventListener('click', () => {
                currentOperand = item.result.toString();
                updateDisplay();
            });
            
            historyListElement.appendChild(historyItem);
        });
    }

    function clearHistory() {
        calculationHistory = [];
        localStorage.setItem('calculatorHistory', JSON.stringify(calculationHistory));
        renderHistory();
    }
});