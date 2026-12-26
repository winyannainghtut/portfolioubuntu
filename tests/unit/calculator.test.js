import { describe, expect, it } from 'vitest';
import { ERROR, INITIAL_STATE, calculatorReducer, formatNumber, keyToAction } from '../../lib/calculator';

const SHORTHAND = { '=': 'Enter', C: 'Escape', B: 'Backspace' };
const BUTTONS = { S: { type: 'sign' } };

// '12+3=' presses those keys in turn; C clears, B is backspace, S is the ± button
const press = (keys) => [...keys].reduce((state, key) => {
    const action = BUTTONS[key] || keyToAction(SHORTHAND[key] || key);
    return calculatorReducer(state, action);
}, INITIAL_STATE);

const display = (keys) => press(keys).display;

describe('typing numbers', () => {
    it.each([
        ['123', '123'],
        ['007', '7'],
        ['1.2.3', '1.23'],
        ['.5', '0.5'],
        ['5+.5', '0.5'],
    ])('%s shows %s', (keys, expected) => {
        expect(display(keys)).toBe(expected);
    });
});

describe('arithmetic', () => {
    it.each([
        ['2+3=', '5'],
        ['9-12=', '-3'],
        ['6*7=', '42'],
        ['9/2=', '4.5'],
        ['2+3*4=', '20'],
        ['2+3=*2=', '10'],
        ['2+3=7+1=', '8'],
        ['5+=', '10'],
        ['5.=', '5'],
        ['1/3=', '0.3333333333'],
        ['0.1+0.2=', '0.3'],
        ['0.1+0.2-0.3=', '0'],
        ['100.1-100=', '0.1'],
        ['1000000.1+0.2=', '1000000.3'],
        ['999999999999*999999999999=', '1.000000e+24'],
    ])('%s gives %s', (keys, expected) => {
        expect(display(keys)).toBe(expected);
    });

    it('replaces the operator instead of repeating the operand', () => {
        expect(press('5+*')).toMatchObject({ display: '5', history: '5 ×' });
        expect(display('5+*3=')).toBe('15');
        expect(display('8*/-2=')).toBe('6');
    });

    it('shows the pending operation', () => {
        expect(press('2+3*').history).toBe('5 ×');
        expect(press('2+3=').history).toBe('');
    });

    it('starts a new number after a result', () => {
        expect(display('2+3=4')).toBe('4');
        expect(display('2+3=.')).toBe('0.');
    });
});

describe('errors', () => {
    it.each(['5/0=', '0/0=', '5/0+'])('%s shows Error', (keys) => {
        expect(display(keys)).toBe(ERROR);
    });

    it('ignores operators, sign and percent until a new number', () => {
        expect(display('5/0=+5=')).toBe('5');
        expect(display('5/0=+')).toBe(ERROR);
        expect(display('5/0=S')).toBe(ERROR);
        expect(display('5/0=%')).toBe(ERROR);
        expect(display('5/0=7+1=')).toBe('8');
        expect(display('5/0=.5')).toBe('0.5');
    });

    it.each(['5/0=B', '5/0=C'])('%s resets', (keys) => {
        expect(press(keys)).toEqual(INITIAL_STATE);
    });
});

describe('backspace', () => {
    it.each([
        ['123B', '12'],
        ['5B', '0'],
        ['5SB', '0'],
        ['12SB', '-1'],
        ['0.5SBB', '0'],
        ['2*3=B', '6'],
        ['12+B', '12'],
        ['12+34B=', '15'],
        ['50%B', '0.5'],
    ])('%s shows %s', (keys, expected) => {
        expect(display(keys)).toBe(expected);
    });
});

describe('sign and percent', () => {
    it.each([
        ['S', '0'],
        ['0S', '0'],
        ['S5', '5'],
        ['5S', '-5'],
        ['5SS', '5'],
        ['0.S', '-0.'],
        ['0.S=', '0'],
        ['0.S5', '-0.5'],
        ['5S*0=', '0'],
        ['5+S=', '0'],
        ['5+S3=', '8'],
        ['2+3=S', '-5'],
        ['50%', '0.5'],
        ['50%2', '2'],
        ['200+10%=', '200.1'],
    ])('%s shows %s', (keys, expected) => {
        expect(display(keys)).toBe(expected);
    });
});

describe('formatNumber', () => {
    it('never shows -0 or non-numbers', () => {
        expect(formatNumber(-0)).toBe('0');
        expect(formatNumber(NaN)).toBe(ERROR);
        expect(formatNumber(Infinity)).toBe(ERROR);
    });

    it('uses exponent notation for very large and very small values', () => {
        expect(formatNumber(1e13)).toBe('1.000000e+13');
        expect(formatNumber(-2.5e-11)).toBe('-2.500000e-11');
    });
});

describe('keyToAction', () => {
    it.each(['a', 'F1', 'Shift', 'Tab', ' ', 'constructor'])('ignores %s', (key) => {
        expect(keyToAction(key)).toBeNull();
    });
});
