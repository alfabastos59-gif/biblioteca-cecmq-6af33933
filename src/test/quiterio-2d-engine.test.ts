import { describe, expect, it } from 'vitest';
import library from '@/features/quiterio-2d/engine/library.js?raw';

function bonusAfter(right: number, previous: number, eligible: boolean) {
  const start = library.indexOf('function finishQuiz()');
  const end = library.indexOf('function wrap(', start);
  return new Function('right', 'previous', 'eligible', `
    const lib={quiz:{qs:[1,2,3,4],key:'book',bonus:eligible},right}, PROG={done:{book:previous},bonus:0}, hc={};
    let score=right*10;
    const emit=()=>{},saveProg=()=>{},setTimeout=()=>{},cheer=()=>{},card=()=>{};
    ${library.slice(start,end)}
    finishQuiz();return PROG.bonus;
  `)(right, previous, eligible) as number;
}

describe('Gatinho de Óculos imported bonus rules', () => {
  it('awards one bonus for an improved book challenge with at least one star', () => {
    expect(bonusAfter(2, -1, true)).toBe(1);
    expect(bonusAfter(1, -1, true)).toBe(0);
  });
  it('does not award another bonus for repeating the same result', () => {
    expect(bonusAfter(4, 3, true)).toBe(0);
  });
  it('does not award bonuses for training categories', () => {
    expect(bonusAfter(4, -1, false)).toBe(0);
  });
});