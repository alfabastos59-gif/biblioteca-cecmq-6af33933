import { describe, expect, it } from 'vitest';
import main from '@/features/quiterio-2d/engine/main.js?raw';
import core from '@/features/quiterio-2d/engine/core.js?raw';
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
function installedPhases() {
  const start = main.indexOf('const PHASES=');
  const end = main.indexOf('let PH=PHASES[0]', start);
  return new Function(`${main.slice(start, end)}; return PHASES;`)() as { n: string }[];
}

describe('Removed phases six and seven', () => {
  it('offers exactly the original first five phases', () => {
    expect(installedPhases().map(phase => phase.n)).toEqual(['Fazenda', 'Milharal', 'Sertão', 'Floresta', 'Cidade à noite']);
  });
  it('finishes at phase five without offering phase six and preserves its reward', () => {
    const start = core.indexOf('function phaseDone()');
    const end = core.indexOf('function foeHint()', start);
    const result = new Function('PHASES', `
      let arrived=false, testPh=0, curPh=5, chain=false, score=100;
      const PH=PHASES[4], PROG={unlocked:5,bonus:2}, puff={happy:0};
      let primaryAction;
      const cheer=()=>{},saveProg=()=>{},setTimeout=()=>{},burst=()=>{},card=(title,body,label,action)=>{primaryAction=action},go=fn=>fn();
      let returned=false;const enterHub=()=>{returned=true};
      ${core.slice(start,end)}
      phaseDone();primaryAction();return {arrived,score,unlocked:PROG.unlocked,bonus:PROG.bonus,returned};
    `)(installedPhases());
    expect(result).toEqual({arrived:true,score:150,unlocked:6,bonus:1,returned:true});
  });
});
