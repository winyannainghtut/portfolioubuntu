// The Calc app's arithmetic as a pure reducer
export const ERROR = 'Error';
export const OPERATOR_SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

export const INITIAL_STATE = Object.freeze({
    display: '0',
    stored: null, // left-hand side of the pending operation
    operator: null,
    replace: false, // the next digit starts a new number
    hasOperand: false, // the display is a right-hand side for the pending operator
    history: '',
});

const ERROR_STATE = Object.freeze({ ...INITIAL_STATE, display: ERROR, replace: true });

// Strips binary floating-point noise (0.1 + 0.2 is 0.3, and 0.3 - 0.3 is exactly 0)
function tidy(value) {
    const precise = Number(value.toPrecision(15));
    const size = Math.abs(precise);
    return size < 1e-10 || size >= 1e12 ? precise : Math.round(precise * 1e10) / 1e10;
}

export function formatNumber(value) {
    if (!Number.isFinite(value)) return ERROR;
    const rounded = tidy(value);
    if (rounded === 0) return '0'; // also -0
    const size = Math.abs(rounded);
    return size > 1e12 || size < 1e-10 ? rounded.toExponential(6) : String(rounded);
}

function compute(left, right, operator) {
    switch (operator) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return right === 0 ? NaN : left / right;
        default: return right;
    }
}

function applyOperator(state, operator) {
    const describe = (value) => `${formatNumber(value)} ${OPERATOR_SYMBOLS[operator]}`;
    // Pressed twice in a row: change the operator rather than calculating
    if (state.operator && !state.hasOperand) return { ...state, operator, history: describe(state.stored) };

    const value = Number(state.display);
    const result = state.operator ? compute(state.stored, value, state.operator) : value;
    if (!Number.isFinite(result)) return ERROR_STATE;

    const stored = tidy(result);
    return { display: formatNumber(stored), stored, operator, replace: true, hasOperand: false, history: describe(stored) };
}

export function calculatorReducer(state, action) {
    const failed = state.display === ERROR;
    // After an error only clearing or typing a new number does anything
    if (failed && ['operator', 'equals', 'sign', 'percent'].includes(action.type)) return state;

    switch (action.type) {
        case 'digit': {
            const digit = String(action.digit);
            const startNew = state.replace || state.display === '0';
            return { ...state, display: startNew ? digit : state.display + digit, replace: false, hasOperand: true };
        }
        case 'decimal': {
            if (state.replace) return { ...state, display: '0.', replace: false, hasOperand: true };
            if (state.display.includes('.')) return state;
            return { ...state, display: `${state.display}.`, hasOperand: true };
        }
        case 'clear':
            return INITIAL_STATE;
        case 'backspace': {
            if (failed) return INITIAL_STATE;
            // Results can't be edited, only what is being typed
            if (state.replace) return state;
            const display = state.display.slice(0, -1);
            return { ...state, display: ['', '-', '-0'].includes(display) ? '0' : display };
        }
        case 'sign': {
            if (state.display === '0') return state;
            const display = state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`;
            return { ...state, display, hasOperand: true };
        }
        case 'percent':
            return { ...state, display: formatNumber(Number(state.display) / 100), replace: true, hasOperand: true };
        case 'operator':
            return applyOperator(state, action.operator);
        case 'equals': {
            const value = Number(state.display);
            const result = state.operator ? compute(state.stored, value, state.operator) : value;
            if (!Number.isFinite(result)) return ERROR_STATE;
            return { ...INITIAL_STATE, display: formatNumber(result), replace: true };
        }
        default:
            return state;
    }
}

/** The action for a `KeyboardEvent.key`, or null if Calc doesn't use that key. */
export function keyToAction(key) {
    if (/^\d$/.test(key)) return { type: 'digit', digit: key };
    if (Object.hasOwn(OPERATOR_SYMBOLS, key)) return { type: 'operator', operator: key };
    switch (key) {
        case '.': return { type: 'decimal' };
        case 'Enter':
        case '=': return { type: 'equals' };
        case 'Escape': return { type: 'clear' };
        case 'Backspace': return { type: 'backspace' };
        case '%': return { type: 'percent' };
        default: return null;
    }
}
