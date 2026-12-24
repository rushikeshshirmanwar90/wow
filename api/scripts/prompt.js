import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
/** Asks questions in the terminal. Hidden answers are not shown while typing or pasting. */
export function prompter() {
  let hide = false;
  const rl = readline.createInterface({ input: process.stdin, output: new Writable({ write(c, _e, cb) { if (!hide) process.stdout.write(c); cb(); } }), terminal: true, historySize: 0 });
  return {
    ask: async (q) => (await rl.question(q)).trim(),
    askHidden: async (q) => { process.stdout.write(q); hide = true; const a = await rl.question(''); hide = false; console.log(); return a; },
    close: () => rl.close(),
  };
}
