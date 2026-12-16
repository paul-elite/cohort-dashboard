/* "Claude Code in the VS Code terminal" (the user, 2026-12-16: "lets have a version for terminal … thats the vscode
   terminal like im currently using"). The terminal companion to /claude-vscode, free and unlisted like it.
   Facts checked against Anthropic's docs on 2026-12-16 (code.claude.com/docs/en/setup, vs-code-settings,
   interactive-mode, permission-modes, terminal-config, commands, troubleshoot-install).
   Screenshots are real Claude Code 2.1.348 screens, captured from a terminal session on a small demo portfolio and
   drawn in VS Code's dark terminal colours (public/guides/claude-terminal/*.webp); the long scratch path is shown as
   ~/my-portfolio. */

const S = (n) => `/guides/claude-terminal/${n}.webp`;

export const GUIDE = {
  name: 'Claude Code in the VS Code terminal',
  kicker: 'Run Claude Code as a command inside VS Code’s own terminal, step by step',
  title: 'Type claude in the terminal at the bottom of VS Code, and work with it in plain words, beside your files.',
  lead: 'A step-by-step setup with real screenshots: install Claude Code, start it in your project, connect it to the editor, ask for a change, approve it, and the few keys and commands worth knowing.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'need',
    nav: 'What you need',
    keys: ['terminal'],
    title: 'Before you start',
    blocks: [
      { p: 'Claude Code is Anthropic’s coding agent. This guide runs it as a command in the terminal that’s built into VS Code: the panel along the bottom of the window. You type what you want, it reads your project, proposes changes, and asks before it touches anything.' },
      { p: 'Prefer buttons and a chat panel? That’s the Claude Code extension, in its own guide: Claude in VS Code. Both use the same Claude underneath. Many people use the terminal because it’s quicker once you know a few keys.' },
      { p: 'You need three things:' },
      { list: [
        'VS Code. Download it free at code.visualstudio.com if you don’t have it.',
        'A paid Claude plan: Pro, Max, Ultra, Team or Enterprise. The free Claude.ai plan doesn’t include Claude Code. An Anthropic Console account with API billing works too.',
        'A project folder to work in: your site, your prototype, or an empty folder called my-portfolio if you’re just trying it out.',
      ] },
    ],
  },
  {
    id: 'install',
    nav: 'Install',
    keys: ['curl'],
    title: 'Install Claude Code, once',
    blocks: [
      { p: 'Open VS Code, then open its terminal: Terminal › New Terminal in the menu, or press Ctrl+` (the key above Tab, on Mac and Windows alike). A panel opens along the bottom with a blinking cursor.' },
      { p: 'Copy the line for your computer, paste it into that terminal and press Enter:' },
      { code: '# Mac, Linux or WSL\ncurl -fsSL https://claude.ai/install.sh | bash\n\n# Windows (PowerShell)\nirm https://claude.ai/install.ps1 | iex' },
      { p: 'Using Homebrew on a Mac? brew install --cask claude-code works too. The line above is Anthropic’s own installer, and it keeps Claude Code updated by itself.' },
      { p: 'When it finishes, check it worked:' },
      { code: 'claude --version' },
      { p: 'You should see a version number, like 2.1.348 (Claude Code). If you see command not found instead, quit VS Code completely and open it again: its terminal only picks up new commands when VS Code itself restarts.' },
      { pull: 'Already have the Claude Code extension? It doesn’t add the claude command. You still install it once, as above.' },
    ],
  },
  {
    id: 'connect',
    nav: 'Connect to VS Code',
    keys: ['/ide'],
    title: 'Let it talk to the editor',
    blocks: [
      { p: 'Claude in the terminal works on its own, but it’s much nicer when it can talk to VS Code. For that, install the Claude Code extension once: open the Extensions view (Cmd+Shift+X on a Mac, Ctrl+Shift+X on Windows), search Claude Code, and install the one by Anthropic with the blue tick. The Claude in VS Code guide shows this step with pictures.' },
      { p: 'With the extension installed, running claude in VS Code’s terminal connects by itself. Then:' },
      { list: [
        'Proposed changes open as a side-by-side diff in the editor, not only as text in the terminal.',
        'Claude knows which file you have open and what you’ve selected, without you pasting anything.',
        'It can see the errors and warnings VS Code shows you, so “fix the red squiggles” works.',
      ] },
      { p: 'Running Claude from a terminal outside VS Code? Start it in the same folder you have open in VS Code, type /ide, and pick Visual Studio Code.' },
    ],
  },
  {
    id: 'start',
    nav: 'Start it',
    keys: ['claude'],
    title: 'Start Claude in your project',
    blocks: [
      { p: 'Open your project with File › Open Folder…, then open a new terminal (Ctrl+`). It starts inside your project folder. Type claude and press Enter.' },
      { p: 'The first time in a folder, Claude asks whether you trust it. Careful: the highlighted answer is No, exit. Press the down arrow to move to Yes, I trust this folder, then press Enter.' },
      { img: S('01-trust'), alt: 'Claude Code asking: Quick safety check: is this a project you created or one you trust? The options are No, exit and Yes, I trust this folder, which is highlighted.', caption: 'The first-run question. Arrow down to Yes before you press Enter, or Claude closes again.' },
      { p: 'Only trust folders you made or got from someone you trust: Claude will read, edit and run files in it.' },
      { p: 'The very first time, Claude also asks you to sign in. Choose how you pay (a Claude subscription or an Anthropic Console account), and your browser opens to finish. You only do this once.' },
      { p: 'Then you’re in:' },
      { img: S('02-ready'), alt: 'Claude Code ready: the header shows Claude Code v2.1.348, Sonnet 5.5 · Claude Max and ~/my-portfolio. Below is an empty prompt with an example request, and the line manual mode on · ? for shortcuts.', caption: 'Ready. Top: the version, the model and plan, and the folder it’s working in. Middle: where you type. Bottom: the mode, and ? for shortcuts.' },
    ],
  },
  {
    id: 'first',
    nav: 'First request',
    keys: ['@'],
    title: 'Ask for your first change',
    blocks: [
      { p: 'Type what you want in plain words, as you’d say it to a developer sitting next to you. To point at a file, type @ and the start of its name, then press Tab to pick it.' },
      { img: S('03-at'), alt: 'The prompt reads: Make the See my work button in @styles.css, with a menu underneath offering + styles.css.', caption: 'Type @ and a few letters of the file; Tab picks it.' },
      { img: S('04-prompt'), alt: 'The finished request: Make the See my work button in @styles.css a rounded pill with a soft hover state.', caption: 'Say what and where. Enter sends it.' },
      { h: 'Typing a longer message' },
      { list: [
        'Enter sends. For a new line, type \\ and then press Enter, or press Ctrl+J.',
        'Want Shift+Enter for new lines, as in a chat app? In VS Code’s terminal, run /terminal-setup once and it will work from then on.',
        'With the extension installed, select some lines in a file and press Option+K (Alt+K on Windows) to drop them into your message as an @-mention.',
        'Pasting a screenshot works too: copy it, then paste into the prompt. Great for “make it look like this”.',
      ] },
    ],
  },
  {
    id: 'review',
    nav: 'Approve the change',
    keys: ['diff'],
    title: 'Look before it lands',
    blocks: [
      { p: 'Claude reads the files it needs, works out the change, and asks before it writes anything. With VS Code connected, the change also opens as a diff in the editor, so you can read it side by side with your file.' },
      { img: S('05-edit'), alt: 'Claude has read styles.css and wants to update it. It says Opened changes in Visual Studio Code, then asks: Do you want to make this edit to styles.css? 1 Yes, 2 Yes and switch to accept edits for this session, 3 No.', caption: 'The question, with the diff opened in VS Code. Press 1, 2 or 3, or use the arrows and Enter.' },
      { list: [
        '1. Yes applies this one change.',
        '2. Yes, and switch to accept edits stops asking about file edits for the rest of the session.',
        '3. No throws it away. Esc does the same.',
        'Tab lets you amend: tell it what to do differently instead, like “keep the corners at 6px”.',
      ] },
      { p: 'After you say yes, Claude shows what it changed, red for removed and green for added, and explains it in plain words:' },
      { img: S('06-done'), alt: 'The result: Update(styles.css), Added 3 lines, removed 1 line, with the old button rule in red and the new pill, hover and focus rules in green, then Claude’s summary of the pill shape, the hover and the keyboard focus outline it added.', caption: 'Done. The changed lines, then a short summary. Notice it says what it added that you didn’t ask for.' },
      { h: 'Stopping and undoing' },
      { list: [
        'Esc while Claude is working stops it. What it has done so far is kept.',
        'Esc twice with an empty prompt opens rewind: go back to an earlier message and undo the code changes since then. /rewind does the same.',
      ] },
    ],
  },
  {
    id: 'modes',
    nav: 'Modes',
    keys: ['Shift+Tab'],
    title: 'Choose how much it can do on its own',
    blocks: [
      { p: 'The line under the prompt shows the mode. Press Shift+Tab to move to the next one.' },
      { img: S('07-accept'), alt: 'The status line reads: accept edits on (shift+tab to cycle).', caption: 'One press: accept edits.' },
      { img: S('08-plan'), alt: 'The status line reads: plan mode on (shift+tab to cycle).', caption: 'Two presses: plan mode. Press again to go back to manual.' },
      { table: { head: ['Mode', 'What it does', 'Use it when'], rows: [
        ['Manual', 'Asks before every edit and most commands.', 'You’re learning, or the project matters.'],
        ['Accept edits', 'Edits files without asking; still asks before most commands.', 'Small, safe tweaks you’ll check afterwards.'],
        ['Plan', 'Reads around and writes a plan first. Nothing changes until you approve it.', 'Bigger jobs: a new page, a redesign.'],
      ] } },
      { p: 'Your setup may list more modes, like auto, which lets Claude decide what’s safe to run. Start with manual or plan while you learn. For anything bigger than a tweak, plan first: you catch the wrong idea before it becomes wrong code.' },
    ],
  },
  {
    id: 'commands',
    nav: 'Commands',
    keys: ['/init'],
    title: 'The few commands worth knowing',
    blocks: [
      { p: 'Type / to see every command; keep typing to filter the list, then Enter.' },
      { img: S('09-slash'), alt: 'The prompt reads /ini, and the menu below shows /init: Initialize a new CLAUDE.md file with codebase documentation.', caption: 'Type / and a few letters. Here, /init.' },
      { table: { head: ['Command', 'What it does'], rows: [
        ['/init', 'Writes a CLAUDE.md file about your project. Claude reads it at the start of every session, so put your rules there: “use our spacing tokens”, “never touch /legacy”.'],
        ['/clear', 'Starts a fresh conversation in the same folder. Do this between unrelated jobs.'],
        ['/compact', 'Summarises a long conversation so Claude has room to keep going.'],
        ['/model', 'Switches the model.'],
        ['/resume', 'Picks up an earlier conversation. claude -c from the terminal reopens the last one.'],
        ['/rewind', 'Goes back to an earlier point and undoes the changes since.'],
        ['/permissions', 'Shows and changes what Claude may do without asking.'],
        ['/help', 'Lists commands and shortcuts.'],
        ['/exit', 'Closes Claude. Ctrl+C twice also works.'],
      ] } },
      { h: 'Run a command yourself' },
      { p: 'Start a line with ! to run a terminal command straight away, without Claude deciding anything. Its output joins the conversation, so Claude can talk about it.' },
      { img: S('10-shell'), alt: 'The line ! git diff --stat shows styles.css | 4 +++-, 1 file changed, 3 insertions, 1 deletion. Claude then confirms only styles.css changed and asks whether to commit it.', caption: 'A quick check of what changed, with Claude’s reading of it underneath.' },
    ],
  },
  {
    id: 'trouble',
    nav: 'If something goes wrong',
    keys: ['claude doctor'],
    title: 'If something goes wrong',
    blocks: [
      { list: [
        'command not found: claude? Quit VS Code fully and reopen it, so its terminal picks up the new command. Still missing? The installer puts it in ~/.local/bin; that folder has to be on your PATH.',
        'Claude closed straight away? You probably pressed Enter on No, exit at the trust question. Run claude again and arrow down to Yes.',
        '/ide says no IDEs found? Install the Claude Code extension by Anthropic, and make sure VS Code has the same folder open that Claude is running in.',
        'Shift+Enter sends instead of adding a line? Run /terminal-setup once, or use \\ then Enter.',
        'On Windows? Installing Git for Windows is recommended so Claude can use its usual tools; without it, Claude uses PowerShell.',
        'Something else? Run claude doctor in the terminal for a check-up. claude update gets the newest version, though the standard install updates itself.',
      ] },
      { p: 'Anthropic’s own pages for this live at code.claude.com/docs, under Setup and Use Claude Code in VS Code.' },
    ],
  },
];
