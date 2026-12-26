import React, { useEffect, useReducer, useRef } from 'react';
import { INITIAL_STATE, OPERATOR_SYMBOLS, calculatorReducer, keyToAction } from '../../lib/calculator';

const DIGIT = "bg-[#3a3a3a] hover:bg-[#444] text-white";
const FUNCTION = "bg-[#4a4a4a] hover:bg-[#555]";
const OPERATOR = "bg-ub-orange hover:bg-orange-600 text-white";

const digit = (value, className = DIGIT) => ({ label: String(value), action: { type: 'digit', digit: value }, className });
const operator = (value, name) => ({ label: OPERATOR_SYMBOLS[value], name, action: { type: 'operator', operator: value }, className: OPERATOR });

// Row by row, four columns
const KEYS = [
    { label: 'AC', name: 'Clear all', action: { type: 'clear' }, className: `${FUNCTION} text-orange-400` },
    { label: '±', name: 'Toggle sign', action: { type: 'sign' }, className: `${FUNCTION} text-white` },
    { label: '%', name: 'Percent', action: { type: 'percent' }, className: `${FUNCTION} text-white` },
    operator('/', 'Divide'),
    digit(7), digit(8), digit(9), operator('*', 'Multiply'),
    digit(4), digit(5), digit(6), operator('-', 'Subtract'),
    digit(1), digit(2), digit(3), operator('+', 'Add'),
    digit(0, `${DIGIT} col-span-2 !w-auto`),
    { label: '.', name: 'Decimal point', action: { type: 'decimal' }, className: DIGIT },
    { label: '=', name: 'Equals', action: { type: 'equals' }, className: OPERATOR },
];

export function Calc() {
    const [{ display, history }, dispatch] = useReducer(calculatorReducer, INITIAL_STATE);
    const rootRef = useRef(null);

    useEffect(() => {
        rootRef.current.focus();
    }, []);

    // Bound on the calculator element (not document), so it only reacts while Calc has focus
    const handleKeyDown = (event) => {
        // Leave browser shortcuts such as Ctrl+- (zoom) alone
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const action = keyToAction(event.key);
        if (!action) return;
        // Stop a focused button from also activating on Enter
        event.preventDefault();
        dispatch(action);
    };

    return (
        <div
            ref={rootRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="h-full w-full bg-ub-grey flex items-center justify-center outline-none"
        >
            <div className="bg-[#2d2d2d] rounded-lg shadow-lg overflow-hidden" style={{ width: '240px' }}>
                {/* Display */}
                <div className="p-3 bg-[#1a1a1a]">
                    <div className="h-4 text-right text-gray-500 text-xs overflow-hidden">
                        {history}
                    </div>
                    <div role="status" className="text-right text-white text-2xl font-normal overflow-hidden text-ellipsis mt-1">
                        {display}
                    </div>
                </div>

                {/* Button Grid */}
                <div className="p-2 grid grid-cols-4 gap-1.5">
                    {KEYS.map((key) => (
                        <button
                            key={key.label}
                            type="button"
                            aria-label={key.name}
                            onClick={() => dispatch(key.action)}
                            className={`w-12 h-10 rounded font-medium text-sm transition-all duration-100 active:scale-95 focus:outline-none ${key.className}`}
                        >
                            {key.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Calc;

export const displayTerminalCalc = () => {
    return <Calc />;
};
