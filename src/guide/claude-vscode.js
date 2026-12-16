/* "Setting up Claude in VS Code" (the user, 2026-12-15: "write a guide on how to set up claude on vscode with
   screenshots, update this on the cohort"). A free shared guide like Better Cursors. Steps checked against Anthropic's
   docs (code.claude.com/docs/en/vs-code, vs-code-guide, vs-code-settings, vs-code-troubleshooting) on 2026-12-15.
   Screenshots are real: a clean VS Code 1.150 window with Claude Code 2.1.347, captured from inside VS Code, on a
   small demo portfolio (public/guides/claude-vscode/*.webp). */

const S = (n) => `/guides/claude-vscode/${n}.webp`;

export const GUIDE = {
  name: 'Claude in VS Code',
  kicker: 'Set up Claude Code inside Visual Studio Code, step by step',
  title: 'Ten minutes from an empty editor to Claude changing your code, with you approving every edit.',
  lead: 'A step-by-step setup with real screenshots: install the extension, trust your project, sign in, ask for your first change, and review it before it lands. No terminal needed.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'need',
    nav: 'What you need',
    keys: ['Claude Code'],
    title: 'Before you start',
    blocks: [
      { p: 'Claude Code is Anthropic’s coding agent. In VS Code it lives in a panel beside your files: you describe what you want, it reads your project, proposes changes, and shows you exactly what it will change before it touches anything.' },
      { p: 'You need three things:' },
      { list: [
        'VS Code, version 1.94 or newer. Check under Help › About (on a Mac, Code › About Visual Studio Code). Download it free at code.visualstudio.com if you don’t have it.',
        'A paid Claude plan: Pro, Max, Team or Enterprise. The free Claude.ai plan doesn’t include Claude Code. An Anthropic Console account with API billing works too.',
        'A project folder to work in. Any folder with your site or prototype in it. If you’re just trying it out, make an empty folder called my-portfolio.',
      ] },
      { p: 'That’s it. The extension brings its own copy of Claude Code, so you don’t need to install anything in a terminal.' },
    ],
  },
  {
    id: 'install',
    nav: 'Install',
    keys: ['Extensions'],
    title: 'Install the extension',
    blocks: [
      { p: 'Open VS Code and open the Extensions view: the four-squares icon in the left bar, or Cmd+Shift+X on a Mac (Ctrl+Shift+X on Windows). Type Claude Code in the search box.' },
      { img: S('01-search'), alt: 'VS Code Extensions view searching for Claude Code. The first result is Claude Code for VS Code by Anthropic, with a blue verified tick; below it are look-alike extensions from other publishers.', caption: 'Pick the one by Anthropic, with the blue tick. The others in the list are look-alikes made by other people.' },
      { pull: 'Check the publisher before you click Install. Only one of these is Anthropic’s.' },
      { p: 'Click it to open its page. You should see Anthropic with a verified tick and anthropic.com under the name. Click the blue Install button. It takes a few seconds.' },
      { img: S('02-extension-page'), alt: 'The Claude Code for VS Code extension page, published by Anthropic (verified, anthropic.com), with its identifier anthropic.claude-code on the right.', caption: 'The real one. On a fresh install you’ll see a blue Install button where this screenshot shows Disable and Uninstall.' },
      { p: 'Using Cursor, Windsurf or another editor built on VS Code? The same extension is on Open VSX, the store those editors use. Search for Claude Code there.' },
    ],
  },
  {
    id: 'trust',
    nav: 'Trust your folder',
    keys: ['Restricted Mode'],
    title: 'Open your project and trust it',
    blocks: [
      { p: 'Go to File › Open Folder… and open your project folder. VS Code will ask whether you trust the authors of the files in it. Your own folder? Trust it.' },
      { p: 'If you skipped that question, the folder opens in Restricted Mode: a bar across the top says so, and Claude’s icons are missing. Claude Code doesn’t run in Restricted Mode.' },
      { img: S('03-restricted-mode'), alt: 'VS Code in Restricted Mode: a bar across the top says Restricted Mode is intended for safe code browsing, with Manage and Learn More links. There is no Claude icon in the left bar.', caption: 'Restricted Mode. Notice there’s no Claude icon in the left bar yet.' },
      { p: 'Click Manage in that bar, then Trust.' },
      { img: S('04-trust'), alt: 'The Workspace Trust screen, comparing In a Trusted Folder with In Restricted Mode, with a blue Trust button.', caption: 'Workspace Trust. Click Trust, and the extensions that were switched off, Claude included, come back.' },
      { p: 'Only trust folders you made or got from someone you trust. Trusting lets the extensions in VS Code read and run things in that folder.' },
    ],
  },
  {
    id: 'open',
    nav: 'Open Claude',
    keys: ['starburst'],
    title: 'Find Claude',
    blocks: [
      { p: 'Open any file in your project. Claude now shows up in three places, all marked with its starburst:' },
      { img: S('05-where-claude-lives'), alt: 'Three close-ups of VS Code with the Claude starburst circled: at the top right of the open file, in the left bar under Extensions, and as Claude Code in the status bar.', caption: 'Close-ups: the top right of an open file, the left bar, and the status bar along the bottom of the window.' },
      { list: [
        'The orange starburst at the top right of the file opens the Claude panel beside your code. It only appears while a file is open.',
        'The starburst in the left bar opens your list of past conversations.',
        'Claude Code in the status bar at the bottom opens the panel too, even with no file open.',
      ] },
      { p: 'Click the orange starburst. The Claude panel opens next to your file, with a box at the bottom that says Ask Claude.' },
      { img: S('06-panel'), alt: 'The Claude Code panel open beside index.html, with an Ask Claude box at the bottom showing the model, the attached file index.html and the current mode.', caption: 'The panel. The file you have open is attached automatically: see index.html in the box at the bottom.' },
      { p: 'Keyboard shortcut: Cmd+Esc on a Mac, Ctrl+Esc on Windows, jumps between your file and Claude. On newer Macs, Cmd+Esc can be taken by the system’s Game Overlay; switch that off in System Settings › Keyboard › Keyboard Shortcuts › Game Controllers, or pick another shortcut.' },
    ],
  },
  {
    id: 'signin',
    nav: 'Sign in',
    keys: ['Claude.ai subscription'],
    title: 'Sign in, once',
    blocks: [
      { p: 'The first time you open the panel, it asks you to sign in. You’ll see two choices:' },
      { list: [
        'Claude.ai subscription: pick this if you pay for Pro, Max, Team or Enterprise. This is most people.',
        'Anthropic Console: pick this if you pay for the API by usage instead.',
      ] },
      { p: 'Your browser opens to finish signing in. If it doesn’t, copy the link shown in the panel into your browser, then paste the code it gives you back into VS Code and click Continue.' },
      { p: 'You only do this once. VS Code and the Claude Code terminal app share the same sign-in, so if you’ve used Claude Code before, the panel may already be signed in.' },
    ],
  },
  {
    id: 'first',
    nav: 'First request',
    keys: ['@'],
    title: 'Ask for your first change',
    blocks: [
      { p: 'Claude sees the file you have open, and whatever you select in it. The quickest way to point at something is to select it.' },
      { p: 'In the demo below, line 12 is the See my work button. Select the line, and a small 1 line selected chip appears in Claude’s box, so it knows exactly what you mean.' },
      { img: S('07-selection'), alt: 'Line 12 of index.html is selected (the See my work link with the button class), and the Ask Claude box shows a 1 line selected chip.', caption: 'Select first, then ask. The chip in the box shows what Claude will look at.' },
      { p: 'Now type what you want in plain words, as you’d say it to a developer sitting next to you, and press Enter.' },
      { img: S('08-prompt'), alt: 'The Ask Claude box reading: Make this See my work button a rounded pill with a soft hover state, in styles.css.', caption: 'Say what and where. Shift+Enter adds a new line, Enter sends.' },
      { h: 'Other ways to give it context' },
      { list: [
        'Type @ and a file’s name to point at a file that isn’t open: @styles.css.',
        'Select some lines and press Option+K (Alt+K on Windows) to drop them in as an @-mention.',
        'Right-click a file or folder in the Explorer › Claude Code: Add to Chat.',
        'Paste a screenshot straight into the box, or use + › Attach file. Great for “make it look like this”.',
      ] },
    ],
  },
  {
    id: 'review',
    nav: 'Review the change',
    keys: ['diff'],
    title: 'Look before it lands',
    blocks: [
      { p: 'Claude reads the files it needs, then shows you its change as a diff: the old lines in red, the new lines in green, side by side with your file.' },
      { img: S('09-diff'), alt: 'A diff of styles.css: the one-line .button rule in red is replaced in green by a full rule with border-radius 999px, a hover state with a darker background and shadow, a pressed state and a reduced-motion rule.', caption: 'The proposed change: the old one-line button style out, a rounded pill with hover and pressed states in.' },
      { p: 'In the panel, Claude asks before it writes anything:' },
      { img: S('10-choices'), alt: 'Make this edit to styles.css? with four answers: 1 Yes, 2 Yes, allow all edits and deletes this session, 3 No, 4 Tell Claude what to do instead.', caption: 'Yes, Yes for the rest of this session, No, or tell it what to do instead.' },
      { list: [
        'Yes applies this one change.',
        'Yes, allow all edits… stops asking for the rest of the conversation. Handy once you trust where it’s going.',
        'No throws it away. Esc does the same.',
        'Tell Claude what to do instead lets you redirect it: “keep the corners at 6px, just add the hover”.',
      ] },
      { pull: 'Don’t save the diff tab with Cmd+S. Saving it can accept the change by accident. Use the buttons in the panel.' },
      { p: 'Changed your mind after saying yes? Hover over your earlier message in the panel, click the curved arrow, and choose Rewind code to here.' },
    ],
  },
  {
    id: 'modes',
    nav: 'Modes',
    keys: ['Plan'],
    title: 'Choose how much it can do on its own',
    blocks: [
      { p: 'The word next to the hand at the bottom of the box is the mode. Click it to switch, or press Shift+Tab.' },
      { img: S('11-modes'), alt: 'The Mode menu: Manual (asks before edits and most commands), Accept edits (edits and deletes project files without asking), Plan (explores and presents a plan before editing), Auto (runs what it judges low-risk, blocks the rest, rarely asks).', caption: 'The four modes. Start with Manual or Plan while you learn.' },
      { table: { head: ['Mode', 'What it does', 'Use it when'], rows: [
        ['Manual', 'Asks before every edit and most commands.', 'You’re learning, or the project matters.'],
        ['Plan', 'Reads around and writes a plan first. Nothing changes until you approve the plan.', 'Bigger jobs: a new page, a redesign.'],
        ['Accept edits', 'Changes files without asking.', 'Small, safe tweaks you’ll check afterwards.'],
        ['Auto', 'Runs what it judges low-risk, blocks the rest, rarely asks.', 'You know the project and want speed.'],
      ] } },
      { p: 'Tip: for anything bigger than a tweak, start in Plan. Read the plan, comment on it, then let it build. You catch the wrong idea before it becomes wrong code.' },
    ],
  },
  {
    id: 'extras',
    nav: 'Shortcuts and the terminal',
    keys: ['claude'],
    title: 'Handy extras',
    blocks: [
      { table: { head: ['Do this', 'Mac', 'Windows'], rows: [
        ['Jump between file and Claude', 'Cmd+Esc', 'Ctrl+Esc'],
        ['Start a new conversation in a tab', 'Cmd+Shift+Esc', 'Ctrl+Shift+Esc'],
        ['Add your selection to the chat', 'Option+K', 'Alt+K'],
        ['Switch mode', 'Shift+Tab', 'Shift+Tab'],
        ['Reopen a Claude tab you closed', 'Cmd+Shift+T', 'Ctrl+Shift+T'],
      ] } },
      { p: 'Past conversations are under Session history at the top of the panel, or behind the starburst in the left bar.' },
      { h: 'Prefer the terminal?' },
      { p: 'Claude Code also runs as a command in VS Code’s built-in terminal. The extension doesn’t add that command, so install it once:' },
      { code: '# Mac or Linux\ncurl -fsSL https://claude.ai/install.sh | bash\n\n# Windows (PowerShell)\nirm https://claude.ai/install.ps1 | iex' },
      { p: 'Then open the terminal in VS Code (Ctrl+`), type claude and press Enter. It connects to the editor by itself, so it can see your open file and show diffs in VS Code. From a terminal outside VS Code, run claude in your project folder and type /ide to connect.' },
      { p: 'The full walkthrough, with screenshots, is its own guide: Claude Code in the VS Code terminal, at designtales.dev/claude-terminal.' },
    ],
  },
  {
    id: 'trouble',
    nav: 'If something goes wrong',
    keys: ['Reload Window'],
    title: 'If something goes wrong',
    blocks: [
      { list: [
        'No Claude icon? Open a file: the starburst only shows with a file open. Still nothing? Check for the Restricted Mode bar and trust the folder, and check VS Code is 1.94 or newer.',
        'Stuck on “Starting Claude Code…”? Usually the folder was trusted after Claude started. Open the Command Palette (Cmd+Shift+P), run Developer: Reload Window, and ask again. If a “trust this folder?” question appears, answer it.',
        'Panel blank or “couldn’t load”? Update the extension in the Extensions view, then Developer: Reload Window.',
        'Keeps asking you to log in? Finish the sign-in screen in the panel; if it doesn’t appear, reload the window.',
        'Installed the wrong one? Check the publisher in the Extensions view. Uninstall any Claude extension that isn’t by Anthropic.',
        'Need details for a bug report? Command Palette › Claude Code: Show Logs. Remove anything private before you share them.',
      ] },
      { p: 'Anthropic’s own page for this lives at code.claude.com/docs/en/vs-code, with more settings and fixes.' },
    ],
  },
];
