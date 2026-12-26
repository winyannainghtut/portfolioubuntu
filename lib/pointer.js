/** True when the main pointer is a finger. Read on each use: tablets can gain a mouse. */
export const isCoarsePointer = () => !!window.matchMedia?.('(pointer: coarse)').matches;
