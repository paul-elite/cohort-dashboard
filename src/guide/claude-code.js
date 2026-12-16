/* Claude Code in VS Code, both ways in one article (the user, 2026-12-16: "let the two modes be in one article and a
   means to switch"). The chat panel (the extension) and the terminal (claude in VS Code's own terminal) keep their own
   chapters and screenshots; a switch under the title picks one. /claude-vscode opens the panel side, /claude-terminal
   the terminal side, and switching updates the address. */
import * as PANEL from './claude-vscode.js';
import * as TERM from './claude-terminal.js';

export const GUIDE = {
  name: 'Claude Code in VS Code',
  kicker: 'Two ways to work with Claude inside Visual Studio Code, step by step',
  title: 'Use it as a chat panel beside your files, or as a command in VS Code’s terminal. Same Claude, two ways in.',
  lead: 'Pick the one that suits you below; you can switch at any point. Each comes with real screenshots, from installing to asking for your first change and approving it.',
  by: 'Paul Elite',
};

export const MODES = [
  { id: 'panel', label: 'Chat panel', path: '/claude-vscode', note: 'The extension: a chat beside your files, with buttons for every choice. No terminal needed.', title: PANEL.GUIDE.title, chapters: PANEL.CHAPTERS },
  { id: 'terminal', label: 'Terminal', path: '/claude-terminal', note: 'Type claude in the terminal at the bottom of VS Code. Quicker once you know a few keys.', title: TERM.GUIDE.title, chapters: TERM.CHAPTERS },
];

export const CHAPTERS = PANEL.CHAPTERS;
