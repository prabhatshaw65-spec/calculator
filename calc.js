let currentvalue = '0';
let parenCount = 0;
const currentOperandEl = document.getElementById('current-operand');
const previousOperandEl = document.getElementById('previous-operand');

function updateDisplay() {
    if(currentvalue.length > 12) {
        currentOperandEl.style.fontSize = '1.8rem';
    } else if (currentvalue.length > 8) {
        currentOperandEl.style.fontSize = '2.2rem';
    } else {
        currentOperandEl.style.fontSize = '2.8rem';
    }
    currentOperandEl.innerText = formatDisplay(currentvalue);
}

function formatDisplay(val) {
    if(val === '') return '0';
    return val.replace(/\*/g, '×').replace(/\//g, '÷');
}

document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const number = btn.dataset.number;
        
        handleInput(number, action);
        
        btn.classList.add('keyboard-active');
        setTimeout(() => btn.classList.remove('keyboard-active'), 150);
    });
});

function handleInput(number, action) {
    if(currentvalue === 'Error' || currentvalue === 'Infinity' || currentvalue === 'NaN') {
         currentvalue = '0';
         previousOperandEl.innerText = '';
    }

    if (number !== undefined) {
         if (currentvalue === '0' && number !== '.') {
             currentvalue = number;
         } else {
             if (number === '.') {
                 const segments = currentvalue.split(/[\+\-\*\/]/);
                 const lastSegment = segments[segments.length - 1];
                 if (lastSegment.includes('.')) return; 
             }
             currentvalue += number;
         }
    }

    if (action !== undefined) {
        handleAction(action);
    }
    
    updateDisplay();
}

function handleAction(action) {
    const lastChar = currentvalue.slice(-1);
    const operators = ['+', '-', '*', '/'];
    
    switch(action) {
        case 'clear':
            currentvalue = '0';
            parenCount = 0;
            previousOperandEl.innerText = '';
            break;
        case 'backspace':
            if (currentvalue.length > 1) {
                if (lastChar === '(') parenCount--;
                if (lastChar === ')') parenCount++;
                currentvalue = currentvalue.slice(0, -1);
            } else {
                currentvalue = '0';
            }
            break;
        case 'percent':
            try {
                let res = eval(currentvalue);
                if (!isFinite(res)) throw new Error('Math Error');
                currentvalue = String(res / 100);
            } catch (e) {
                currentvalue = 'Error';
            }
            break;
        case 'parentheses':
             if (parenCount === 0 || operators.includes(lastChar) || lastChar === '(') {
                 if (currentvalue === '0') currentvalue = '(';
                 else if (/[0-9\.]/.test(lastChar) || lastChar === ')') currentvalue += '*(';
                 else currentvalue += '(';
                 parenCount++;
             } else {
                 if (/[0-9\.]/.test(lastChar) || lastChar === ')') {
                    currentvalue += ')';
                    parenCount--;
                 } else {
                    currentvalue += '(';
                    parenCount++;
                 }
             }
             break;
        case 'divide':
            if (!operators.includes(lastChar)) currentvalue += '/';
            else if (lastChar !== '/' && lastChar !== '(') currentvalue = currentvalue.slice(0,-1) + '/';
            break;
        case 'multiply':
            if (!operators.includes(lastChar)) currentvalue += '*';
            else if (lastChar !== '*' && lastChar !== '(') currentvalue = currentvalue.slice(0,-1) + '*';
            break;
        case 'subtract':
            if (currentvalue === '0') currentvalue = '-';
            else if (!operators.includes(lastChar)) currentvalue += '-';
            else if (lastChar !== '-' && lastChar !== '(') currentvalue = currentvalue.slice(0,-1) + '-';
            break;
        case 'add':
            if (!operators.includes(lastChar)) currentvalue += '+';
            else if (lastChar !== '+' && lastChar !== '(') currentvalue = currentvalue.slice(0,-1) + '+';
            break;
        case 'calculate':
             try {
                let evalString = currentvalue;
                for(let i = 0; i < parenCount; i++) evalString += ')';
                
                previousOperandEl.innerText = formatDisplay(evalString) + ' =';
                let res = eval(evalString);
                
                if (!isFinite(res)) throw new Error('Math Error');
                
                currentvalue = parseFloat(res.toFixed(10)).toString();
                parenCount = 0;
             } catch (e) {
                currentvalue = 'Error';
             }
             break;
    }
}

document.addEventListener('keydown', (e) => {
    if(e.ctrlKey || e.metaKey || e.altKey) return;

    let key = e.key;
    let btn = null;

    if (/[0-9\.]/.test(key)) {
        btn = document.querySelector(`.btn-number[data-number="${key}"]`);
    } else if (key === '+') { btn = document.querySelector(`.btn-operator[data-action="add"]`); }
    else if (key === '-') { btn = document.querySelector(`.btn-operator[data-action="subtract"]`); }
    else if (key === '*') { btn = document.querySelector(`.btn-operator[data-action="multiply"]`); }
    else if (key === '/') { btn = document.querySelector(`.btn-operator[data-action="divide"]`); e.preventDefault(); }
    else if (key === 'Enter' || key === '=') { btn = document.querySelector(`.btn-equal[data-action="calculate"]`); e.preventDefault(); }
    else if (key === 'Backspace') { btn = document.querySelector(`.btn-action[data-action="backspace"]`); }
    else if (key === 'Escape') { btn = document.querySelector(`.btn-action[data-action="clear"]`); }
    else if (key === '(' || key === ')') { btn = document.querySelector(`.btn-action[data-action="parentheses"]`); }
    else if (key === '%') { btn = document.querySelector(`.btn-action[data-action="percent"]`); }

    if (btn) {
        btn.click();
    }
});

updateDisplay();
