/* Greeting button */
document.getElementById('greetBtn').addEventListener('click', function(){
  document.getElementById('msg').textContent = 'Welcome! You clicked the button.';
});

/* Contact form check: empty name or message is not accepted */
document.getElementById('contactForm').addEventListener('submit', function(e){
  e.preventDefault();
  var n = document.getElementById('name').value.trim();
  var t = document.getElementById('text').value.trim();
  if(!n || !t){ document.getElementById('formMsg').textContent = 'Please fill in both name and message.'; return; }
  document.getElementById('formMsg').textContent = 'Thank you ' + n + ', your message was received!';
  this.reset();
});

/* Dark/Light toggle */
document.getElementById('themeBtn').addEventListener('click', function(){
  var r = document.documentElement;
  var dark = r.getAttribute('data-theme') === 'dark' || (!r.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
  r.setAttribute('data-theme', dark ? 'light' : 'dark');
});

/* Project filter */
document.querySelectorAll('.filters button').forEach(function(b){
  b.addEventListener('click', function(){
    document.querySelectorAll('.filters button').forEach(function(x){x.classList.remove('on');});
    b.classList.add('on');
    document.querySelectorAll('.proj').forEach(function(p){
      p.style.display = (b.dataset.f === 'all' || p.dataset.t === b.dataset.f) ? '' : 'none';
    });
  });
});

/* Counting numbers */
document.querySelectorAll('.count').forEach(function(el){
  var to = +el.dataset.to, n = 0, step = Math.max(1, Math.round(to / 60));
  var t = setInterval(function(){ n += step; if(n >= to){ n = to; clearInterval(t); } el.textContent = n; }, 25);
});

/* Sign-in popup UI (opens even if Firebase is not ready) */
var dlg = document.getElementById('authDlg'), amode = 'in';
function $a(id){ return document.getElementById(id); }
function setMode(m){
  amode = m;
  $a('aName').style.display = m === 'up' ? '' : 'none';
  $a('aPass').style.display = m === 'reset' ? 'none' : '';
  $a('aPass').required = m !== 'reset';
  $a('authTitle').textContent = m === 'up' ? 'Sign up' : m === 'reset' ? 'Reset password' : 'Sign in';
  $a('authSubmit').textContent = m === 'up' ? 'Create account' : m === 'reset' ? 'Send reset link' : 'Sign in';
  $a('authSwitch').textContent = m === 'in' ? 'Create a new account' : 'Back to sign in';
  $a('authForgot').style.display = m === 'in' ? '' : 'none';
  $a('authErr').textContent = '';
}
function showUser(user){
  $a('signBtn').style.display = user ? 'none' : '';
  $a('userBox').style.display = user ? 'inline' : 'none';
  $a('userName').textContent = user ? 'Hi, ' + (user.displayName || user.email.split('@')[0]) : '';
}
function backend(){
  var b = window.authBackend, err = $a('authErr');
  if(!b){ err.textContent = 'Firebase did not load. Host this file on Netlify or GitHub Pages (needs internet).'; return null; }
  if(!b.configured){ err.textContent = 'Firebase is not set up yet. Paste your config at STEP A in index.html.'; return null; }
  return b;
}
$a('signBtn').addEventListener('click', function(){ setMode('in'); dlg.showModal(); });
$a('authClose').addEventListener('click', function(){ dlg.close(); });
$a('authSwitch').addEventListener('click', function(){ setMode(amode === 'in' ? 'up' : 'in'); });
$a('authForgot').addEventListener('click', function(){ setMode('reset'); $a('authErr').textContent = 'Enter your email and we will send a reset link.'; });
$a('authForm').addEventListener('submit', async function(e){
  e.preventDefault();
  var err = $a('authErr'), b = backend(); if(!b) return;
  var email = $a('aEmail').value.trim(), pass = $a('aPass').value;
  try{
    if(amode === 'up'){
      var nm = $a('aName').value.trim();
      if(!nm){ err.textContent = 'Enter your name.'; return; }
      await b.signUp(email, pass, nm); dlg.close();
    } else if(amode === 'reset'){
      await b.reset(email); err.textContent = 'Reset link sent. Check your email and spam folder.';
    } else { await b.signIn(email, pass); dlg.close(); }
  }catch(x){ err.textContent = b.msg(x.code); }
});
$a('authGoogle').addEventListener('click', async function(){
  var b = backend(); if(!b) return;
  try{ await b.google(); dlg.close(); }catch(x){ $a('authErr').textContent = b.msg(x.code); }
});
$a('outBtn').addEventListener('click', function(){ if(window.authBackend) window.authBackend.out(); showUser(null); });

/* Scroll animations */
document.documentElement.classList.add('anim');
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(en.isIntersecting){ en.target.classList.add('show'); io.unobserve(en.target); }
  });
}, {threshold: 0.15});
document.querySelectorAll('.stats, h2, .filters, .card, details, #contactForm, footer').forEach(function(el, i){
  el.classList.add('reveal');
  if(el.classList.contains('card')){ el.style.transitionDelay = ((Array.prototype.indexOf.call(el.parentNode.children, el)) % 4) * 90 + 'ms'; }
  io.observe(el);
});
/* Progress bar on top */
addEventListener('scroll', function(){
  var h = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('prog').style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
});

/* Skill details popup */
var SKILLS = {
  'HTML': ['The base of every website. It sets up headings, text, images, links and forms.', 'Web pages, forms and page layouts.', 'Learn semantic tags like header, main and section.'],
  'CSS': ['Controls how a page looks: colors, spacing, fonts, layout and animation.', 'Responsive layouts, dark mode and smooth animations.', 'Master Flexbox and Grid.'],
  'JavaScript': ['Makes a page interactive: buttons, forms, filters and live updates.', 'Sign-in forms, filters, counters and small games.', 'Practice with fetch and async code.'],
  'React': ['A library for building big apps from small, reusable components.', 'Dashboards and apps with many screens.', 'Learn hooks like useState and useEffect.'],
  'Python': ['A simple language used for scripts, automation and data work.', 'Small tools that automate boring tasks.', 'Try a Flask or Django mini project.'],
  'Git & GitHub': ['Saves every version of my code and lets me share it with others.', 'Project history, backups and teamwork.', 'Practice branches and pull requests.'],
  'Responsive Design': ['Making a site look good on phones, tablets and laptops.', 'Layouts that adapt to any screen size.', 'Test on real devices, not just one browser.'],
  'Figma': ['A design tool to plan how a site looks before writing code.', 'Wireframes and simple mockups.', 'Learn auto layout and components.']
};
var sDlg = document.getElementById('skillDlg'), sBody = document.getElementById('skillBody');
function add(tag, text, parent){ var e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e; }
var INSIDE = {
  'HTML': ['<h1> to <h6>: headings', '<p>: paragraphs of text', '<a>: links to other pages', '<img>: pictures', '<ul>, <ol>, <li>: lists', '<form>, <input>, <button>: forms and buttons', '<header>, <main>, <section>, <footer>: page sections', '<table>: rows and columns of data', '<div>, <span>: containers to group things'],
  'CSS': ['Selectors: choose which element to style', 'Colors and backgrounds', 'Fonts and text: size, weight, spacing', 'Box model: margin, padding, border', 'Layout: Flexbox and Grid', 'Responsive design: media queries', 'Animation: transitions and keyframes', 'Dark mode with CSS variables'],
  'JavaScript': ['Variables and functions', 'Events: click, submit, scroll', 'DOM: change the page without reloading', 'Conditions and loops', 'Fetch: get data from the internet', 'Storage: remember data in the browser'],
  'React': ['Components: small reusable pieces', 'JSX: HTML-like code inside JavaScript', 'Props: pass data to components', 'State with useState', 'Hooks like useEffect'],
  'Python': ['Variables and data types', 'Loops and conditions', 'Functions', 'Libraries like requests and pandas', 'Reading and writing files'],
  'Git & GitHub': ['commit: save a version', 'branch: try changes safely', 'merge: join changes together', 'push and pull: sync with GitHub', 'pull request: ask for a review'],
  'Responsive Design': ['Flexible layouts', 'Media queries for different screens', 'Relative units like %, rem and vw', 'Images that scale', 'Mobile-first approach'],
  'Figma': ['Frames: the screens of a design', 'Components: reusable buttons and cards', 'Auto layout: spacing that adjusts itself', 'Colors and text styles', 'Prototype: clickable demo']
};
var DETAIL = {
  'HTML': {
    what: 'HTML stands for HyperText Markup Language. It is the skeleton of a web page. It tells the browser what is on the page: a heading, a paragraph, an image, a button. It is not a programming language, it only describes structure.',
    how: ['You write tags like <p>Hello</p> in a file that ends with .html.', 'A tag has an opening part, the content, and a closing part.', 'Tags can sit inside other tags (nesting). This builds a tree of elements.', 'The browser reads the file from top to bottom and draws each element.', 'CSS then styles the page and JavaScript makes it interactive.'],
    code: '<!DOCTYPE html>\n<html>\n  <head>\n    <title>My Page</title>\n  </head>\n  <body>\n    <h1>Hello!</h1>\n    <p>This is my page.</p>\n    <a href="https://example.com">Visit</a>\n  </body>\n</html>',
    note: 'The head holds info about the page (like the title). The body holds everything you see.'
  },
  'CSS': {
    what: 'CSS stands for Cascading Style Sheets. It controls how HTML looks: colors, fonts, spacing and layout. If HTML is the skeleton, CSS is the clothes and the design.',
    how: ['Pick an element with a selector, like p, .card or #title.', 'Inside { } write properties and values, like color: red;', 'The browser matches each rule to the elements and applies it.', 'If two rules clash, the more specific one wins, then the later one. This is the "cascade".', 'Media queries change the rules for different screen sizes, like phone and laptop.'],
    code: 'h1 {\n  color: #6c4cf5;\n  font-size: 2rem;\n}\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  display: flex;\n  gap: 12px;\n}\n@media (max-width: 600px) {\n  .card { flex-direction: column; }\n}',
    note: 'This styles every h1 and every element with class card. On small screens the card items stack in a column.'
  }
};
function openSkill(card){
  var name = card.querySelector('h3').childNodes[0].textContent.trim();
  var lvl = card.querySelector('.lvl').textContent;
  var d = SKILLS[name]; if(!d) return;
  sBody.textContent = '';
  add('h3', name + ' – ' + lvl, sBody);
  var bar = document.createElement('div'); bar.className = 'bar';
  var fill = document.createElement('i'); fill.style.width = lvl; bar.appendChild(fill); sBody.appendChild(bar);
  add('p', d[0], sBody);
  add('h4', 'What I can build', sBody); add('p', d[1], sBody);
  if(INSIDE[name]){
    add('h4', 'What is inside ' + name, sBody);
    var ul = document.createElement('ul');
    INSIDE[name].forEach(function(t){ add('li', t, ul); });
    sBody.appendChild(ul);
  }
  if(DETAIL[name]){
    var x = DETAIL[name];
    add('h4', 'What is ' + name + '?', sBody); add('p', x.what, sBody);
    add('h4', 'How it works', sBody);
    var ol = document.createElement('ol'); ol.style.cssText = 'margin:0;padding-left:20px;color:var(--muted);line-height:1.7';
    x.how.forEach(function(t){ add('li', t, ol); });
    sBody.appendChild(ol);
    add('h4', 'Example', sBody); add('pre', x.code, sBody); add('p', x.note, sBody);
  }
  add('h4', 'Next goal', sBody); add('p', d[2], sBody);
  var c = add('button', 'Close', sBody); c.addEventListener('click', function(){ sDlg.close(); });
  sDlg.showModal();
}
document.querySelectorAll('#skills + .grid .card').forEach(function(card){
  card.tabIndex = 0; card.setAttribute('role', 'button');
  add('p', 'Tap for details', card).className = 'hint';
  card.addEventListener('click', function(){ openSkill(card); });
  card.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openSkill(card); } });
});

/* Project details popup */
var PROJECTS = {
  'Todo App': ['A simple app to plan your day. Add tasks, tick them off and delete them.', 'HTML, CSS, JavaScript', 'Add and delete tasks, mark as done, keeps your list on the page.', 'Completed'],
  'Weather Page': ['Search a city and see its current temperature and weather.', 'HTML, CSS, JavaScript, Weather API', 'City search, temperature, weather icon, works on phone.', 'Completed'],
  'Number Guess': ['The computer picks a number and you try to guess it in as few tries as possible.', 'HTML, CSS, JavaScript', 'Hints (too high or too low), try counter, play again button.', 'Completed'],
  'Tic Tac Toe': ['A classic two-player game on a 3 by 3 grid.', 'HTML, CSS, JavaScript', 'Turn by turn play, winner detection, restart button.', 'In progress']
};
function openProject(card){
  var name = card.querySelector('h3').textContent.trim();
  var d = PROJECTS[name]; if(!d) return;
  sBody.textContent = '';
  add('h3', name, sBody);
  add('p', d[0], sBody);
  add('h4', 'Built with', sBody); add('p', d[1], sBody);
  add('h4', 'Features', sBody); add('p', d[2], sBody);
  add('h4', 'Status', sBody); add('p', d[3], sBody);
  var c = add('button', 'Close', sBody); c.addEventListener('click', function(){ sDlg.close(); });
  sDlg.showModal();
}
document.querySelectorAll('.proj').forEach(function(card){
  card.tabIndex = 0; card.setAttribute('role', 'button');
  add('p', 'Tap for details', card).className = 'hint';
  card.addEventListener('click', function(){ openProject(card); });
  card.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openProject(card); } });
});
sDlg.addEventListener('click', function(e){ if(e.target === sDlg) sDlg.close(); });

/* Quiz: endless, one question bank per skill */
var BANK = {
  'HTML': [
    ['Which tag adds an image?', '<img>', '<pic>', '<photo>', '<src>', '<img src="..."> shows an image.'],
    ['Which attribute gives a link its address?', 'href', 'src', 'url', 'link', 'The href attribute holds the link address.'],
    ['Which tag creates a numbered list?', '<ol>', '<ul>', '<li>', '<nl>', '<ol> is numbered, <ul> uses bullets.'],
    ['Which tag sets the title shown in the browser tab?', '<title>', '<h1>', '<header>', '<tab>', '<title> goes inside <head>.'],
    ['What does <br> do?', 'Adds a line break', 'Makes text bold', 'Adds a border', 'Starts a list', '<br> breaks the line.'],
    ['Which tag creates a button?', '<button>', '<click>', '<btn>', '<press>', '<button> makes a clickable button.'],
    ['How does an HTML5 file start?', '<!DOCTYPE html>', '<html5>', '<start>', '<?html>', 'The doctype tells the browser it is HTML5.'],
    ['Which tag wraps the visible content of a page?', '<body>', '<head>', '<meta>', '<title>', 'Everything you see lives inside <body>.'],
    ['Which attribute gives an image alternate text?', 'alt', 'name', 'text', 'caption', 'alt helps screen readers and shows when the image fails.'],
    ['Which tag is a table row?', '<tr>', '<td>', '<th>', '<row>', '<tr> is a row, <td> is a cell, <th> is a heading cell.']
  ],
  'CSS': [
    ['Which property sets the background color?', 'background-color', 'bgcolor', 'color-bg', 'back-color', 'background-color sets the background.'],
    ['How do you select an element with id "title"?', '#title', '.title', '*title', '@title', 'A hash selects an id.'],
    ['Which property adds space inside an element, next to its content?', 'padding', 'margin', 'content', 'spacing', 'Padding is inside the border.'],
    ['Which property adds space outside an element?', 'margin', 'padding', 'content', 'inside', 'Margin is outside the border.'],
    ['Which value turns an element into a flex container?', 'display: flex', 'flex: container', 'layout: flex', 'position: flex', 'display: flex enables Flexbox.'],
    ['Which property rounds corners?', 'border-radius', 'corner-radius', 'round', 'border-curve', 'border-radius rounds corners.'],
    ['Which unit is relative to the root font size?', 'rem', 'px', 'pt', 'cm', 'rem scales with the root font size.'],
    ['What does @media (max-width: 600px) target?', 'Screens up to 600px wide', 'Only printers', 'Screens wider than 600px', 'Only dark mode', 'It applies when the screen is 600px or narrower.'],
    ['Which property sets the text size?', 'font-size', 'text-size', 'font-style', 'text-scale', 'font-size controls text size.'],
    ['What does transition do?', 'Smoothly changes a property over time', 'Loads a page', 'Hides an element', 'Makes text bold', 'Transitions animate changes like hover effects.']
  ],
  'JavaScript': [
    ['Which keyword declares a variable that can change?', 'let', 'const', 'fixed', 'final', 'let can be reassigned, const cannot.'],
    ['Which method selects an element by its id?', 'document.getElementById()', 'document.findId()', 'document.pick()', 'document.id()', 'getElementById returns the element with that id.'],
    ['How do you write a function in JavaScript?', 'function sayHi() {}', 'def sayHi():', 'func sayHi {}', 'fn sayHi() {}', 'JavaScript uses the function keyword.'],
    ['Which operator checks strict equality?', '===', '=', '==>', ':=', '=== compares value and type.'],
    ['Which event fires when a button is clicked?', 'click', 'press', 'hit', 'push', 'The click event handles clicks.'],
    ['What does console.log() do?', 'Prints a message to the console', 'Opens a new tab', 'Saves a file', 'Deletes a variable', 'It is mostly used for debugging.'],
    ['Which array method adds an item to the end?', 'push()', 'add()', 'append()', 'insert()', 'push() adds to the end of an array.'],
    ['What does JSON stand for?', 'JavaScript Object Notation', 'Java Standard Object Name', 'JavaScript Online Network', 'Joined Script Object Node', 'JSON is a text format for data.'],
    ['What does fetch() do?', 'Gets data from a URL', 'Draws a chart', 'Styles an element', 'Stops a loop', 'fetch() makes network requests.'],
    ['Which loop is commonly used to repeat a fixed number of times?', 'for', 'if', 'switch', 'try', 'A for loop repeats with a counter.']
  ],
  'React': [
    ['React is a library for building what?', 'User interfaces', 'Databases', 'Operating systems', 'Image files', 'React builds user interfaces.'],
    ['What are the reusable pieces of a React UI called?', 'Components', 'Cookies', 'Sheets', 'Tags', 'Components can be reused anywhere.'],
    ['What does JSX look like?', 'HTML inside JavaScript', 'Python inside HTML', 'CSS inside SQL', 'Only JSON', 'JSX lets you write HTML-like code in JavaScript.'],
    ['Which hook stores data that changes?', 'useState', 'useData', 'useStore', 'useVar', 'useState keeps and updates state.'],
    ['Which hook runs code after render, like fetching data?', 'useEffect', 'useRender', 'useAfter', 'useRun', 'useEffect handles side effects.'],
    ['How is data passed from a parent to a child component?', 'props', 'cookies', 'styles', 'routes', 'Props pass data down.'],
    ['Which attribute sets a CSS class in JSX?', 'className', 'class', 'cssClass', 'classes', 'class is reserved in JavaScript, so JSX uses className.'],
    ['Why do list items need a key?', 'Helps React track items', 'Styles the items', 'Sorts the items', 'Hides the items', 'Keys help React update lists efficiently.'],
    ['Which command creates a new React app with Vite?', 'npm create vite@latest', 'npm start react', 'react new app', 'git react init', 'Vite is a fast tool to start React projects.'],
    ['What happens when state changes?', 'The component re-renders', 'The page closes', 'Nothing', 'The code is deleted', 'React re-renders to show the new state.']
  ],
  'Python': [
    ['Which function prints text?', 'print()', 'echo()', 'console.log()', 'write()', 'print() shows output.'],
    ['How does a comment start in Python?', '#', '//', '<!--', '/*', 'A hash starts a comment.'],
    ['Which one is a list?', '[1, 2, 3]', '{1, 2, 3}', '(1, 2, 3)', '<1, 2, 3>', 'Lists use square brackets.'],
    ['Which keyword defines a function?', 'def', 'function', 'fun', 'define', 'def starts a function.'],
    ['What does len("abc") return?', '3', '2', '4', 'abc', 'len() counts the items or characters.'],
    ['Which loop goes through the items of a list?', 'for', 'loop', 'each', 'repeat', 'for item in list goes through each item.'],
    ['How do you write a dictionary?', '{"name": "Jay"}', '["name": "Jay"]', '(name = Jay)', '<name: Jay>', 'Dictionaries use curly braces with key: value pairs.'],
    ['Which operator raises a number to a power?', '**', '^', '//', '%', '2 ** 3 is 8.'],
    ['Which library is popular for data analysis?', 'pandas', 'django', 'pygame', 'tkinter', 'pandas works with tables of data.'],
    ['What does input() do?', 'Reads text typed by the user', 'Prints text', 'Opens a file', 'Imports a module', 'input() waits for the user to type.']
  ],
  'Git & GitHub': [
    ['What does git init do?', 'Starts a new repository', 'Deletes a repository', 'Uploads code', 'Merges branches', 'It creates a new Git repository.'],
    ['What does git add do?', 'Stages changes for a commit', 'Uploads to GitHub', 'Deletes files', 'Creates a branch', 'Staging picks which changes go in the next commit.'],
    ['What does git commit do?', 'Saves a snapshot of staged changes', 'Downloads code', 'Deletes history', 'Opens GitHub', 'A commit is a saved version.'],
    ['What does git push do?', 'Uploads commits to the remote', 'Downloads commits', 'Creates a file', 'Resets code', 'push sends your commits to GitHub.'],
    ['What does git pull do?', 'Downloads and merges remote changes', 'Deletes a branch', 'Starts a repo', 'Stages files', 'pull brings in the latest changes.'],
    ['What does git clone do?', 'Copies a repository to your computer', 'Deletes a repository', 'Merges branches', 'Renames a file', 'clone downloads a full copy.'],
    ['What is a branch?', 'A separate line of work', 'A backup disk', 'A cloud server', 'A type of file', 'Branches let you try changes safely.'],
    ['Which command shows changed files?', 'git status', 'git list', 'git check', 'git files', 'git status shows what changed.'],
    ['What is a pull request?', 'A request to merge your changes after review', 'A command to download code', 'A deleted branch', 'A GitHub login', 'Teams review code in pull requests.'],
    ['Are Git and GitHub the same?', 'No, Git is the tool and GitHub hosts repos online', 'Yes, they are the same', 'Git is a website', 'GitHub is older than Git', 'Git is the version control tool, GitHub is a hosting service.']
  ],
  'Responsive Design': [
    ['What does the viewport meta tag do?', 'Makes pages scale correctly on phones', 'Adds a page title', 'Loads fonts', 'Hides scrollbars', 'It tells phones to use the real screen width.'],
    ['Which unit is relative to the screen width?', 'vw', 'px', 'pt', 'cm', '1vw is 1 percent of the viewport width.'],
    ['What does mobile-first mean?', 'Design for small screens first, then larger ones', 'Only build for phones', 'Design large screens first', 'Build apps only', 'You start small and add styles for bigger screens.'],
    ['Which CSS makes an image shrink to fit its container?', 'max-width: 100%', 'width: 1000px', 'fit: shrink', 'image-fit: auto', 'max-width: 100% stops images from overflowing.'],
    ['Which feature applies styles by screen size?', 'Media queries', 'Animations', 'Pseudo-classes', 'Fonts', 'Media queries change CSS for different screens.'],
    ['Which width is a common phone breakpoint?', 'Around 600px or less', '5000px', '10px', '100000px', 'Phones are usually under about 600 to 700px wide.'],
    ['Which layout can wrap items to the next line automatically?', 'Flexbox with flex-wrap', 'Fixed width', 'Absolute position', 'Tables only', 'flex-wrap moves items to a new row when needed.'],
    ['Which unit scales with the root font size?', 'rem', 'px', 'in', 'mm', 'rem is relative to the root font size.'],
    ['Why avoid fixed pixel widths for main containers?', 'They do not adapt to screen sizes', 'They are slower', 'They are not valid CSS', 'They hide text', 'Fixed widths break on small screens.'],
    ['Which tool tests different screen sizes in the browser?', 'Developer tools device mode', 'Calculator', 'Spreadsheet', 'Terminal', 'Device mode simulates phones and tablets.']
  ],
  'Figma': [
    ['What is Figma used for?', 'Designing app and website screens', 'Writing servers', 'Editing videos', 'Managing emails', 'Figma is a design tool.'],
    ['What is a frame in Figma?', 'A container for a screen or section', 'A color', 'A font', 'A plugin', 'Frames hold the layout of a screen.'],
    ['What are components?', 'Reusable design elements', 'Deleted layers', 'Only comments', 'Export formats', 'Change the main component and all copies update.'],
    ['What does Auto layout do?', 'Spacing and sizing adjust automatically', 'Prints the design', 'Saves the file', 'Draws shapes', 'Auto layout keeps items spaced and aligned.'],
    ['What is a prototype?', 'A clickable demo of a design', 'The final website', 'A color palette', 'A file backup', 'Prototypes link screens so you can click through.'],
    ['Which key selects the rectangle tool?', 'R', 'T', 'C', 'P', 'R is for rectangle.'],
    ['Which key selects the text tool?', 'T', 'X', 'Z', 'W', 'T is for text.'],
    ['What is a wireframe?', 'A simple layout sketch without final styling', 'A finished design', 'A code file', 'An animation', 'Wireframes plan structure first.'],
    ['Why use color styles?', 'Reuse and update colors everywhere easily', 'Make files bigger', 'Remove layers', 'Convert to code', 'Change a style once and it updates everywhere.'],
    ['What is a good way to name layers?', 'Clear names like Login button', 'Keep default names', 'Random numbers', 'Hide them', 'Clear names make files easy to understand.']
  ]
};
var qBox = document.getElementById('quizBox'), skill = '', queue = [], score = 0, asked = 0, streak = 0, bestStreak = 0;
function shuffle(a){ var b = a.slice(); for(var i = b.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function getBest(){ try{ return JSON.parse(localStorage.getItem('quizBest') || '{}'); }catch(e){ return {}; } }
function setBest(o){ try{ localStorage.setItem('quizBest', JSON.stringify(o)); }catch(e){} }
function showIntro(){
  setFull(false);
  qBox.textContent = '';
  add('h3', 'Pick a skill and start the quiz', qBox);
  add('p', 'Questions keep coming until you press Finish. Anyone can play, no sign-in needed.', qBox);
  var g = document.createElement('div'); g.className = 'picks'; var best = getBest();
  Object.keys(BANK).forEach(function(k){
    var b = add('button', k + (best[k] ? ' (best streak ' + best[k] + ')' : ''), g); b.className = 'opt';
    b.addEventListener('click', function(){ skill = k; queue = []; score = 0; asked = 0; streak = 0; bestStreak = 0; showQ(); });
  });
  qBox.appendChild(g);
}
function setFull(on){
  qBox.classList.toggle('full', on);
  document.body.style.overflow = on ? 'hidden' : '';
  qBox.scrollTop = 0;
}
addEventListener('keydown', function(e){ if(e.key === 'Escape' && qBox.classList.contains('full')) showIntro(); });
function showQ(){
  setFull(true);
  qBox.textContent = '';
  if(!queue.length) queue = shuffle(BANK[skill]);
  var c = queue.pop(), picked = null, locked = false, opts = [];
  function status(){ return skill + ' quiz  |  Score ' + score + ' / ' + asked + '  |  Streak ' + streak; }
  var ex = add('button', 'Exit quiz', qBox); ex.className = 'link'; ex.style.float = 'right';
  ex.addEventListener('click', showIntro);
  var hd = add('p', status(), qBox);
  add('h3', c[0], qBox).style.margin = '14px 0 4px';
  shuffle(c.slice(1, 5)).forEach(function(t){
    var b = add('button', t, qBox); b.className = 'opt'; opts.push(b);
    b.addEventListener('click', function(){
      if(locked) return;
      picked = b;
      opts.forEach(function(x){ x.classList.remove('sel'); });
      b.classList.add('sel');
      chk.disabled = false;
    });
  });
  var chk = add('button', 'Check answer', qBox); chk.style.marginTop = '16px'; chk.disabled = true;
  var fb = document.createElement('p'); fb.style.marginTop = '12px'; qBox.appendChild(fb);
  chk.addEventListener('click', function(){
    if(!picked) return;
    locked = true;
    opts.forEach(function(x){ x.disabled = true; x.classList.remove('sel'); if(x.textContent === c[1]) x.classList.add('ok'); });
    var right = (picked.textContent === c[1]);
    asked++;
    if(right){ score++; streak++; if(streak > bestStreak) bestStreak = streak; } else { streak = 0; picked.classList.add('bad'); }
    hd.textContent = status();
    fb.textContent = (right ? 'Correct! ' : 'Not quite. ') + c[5];
    chk.style.display = 'none';
    var n = add('button', 'Next question', qBox); n.style.marginTop = '14px';
    n.addEventListener('click', showQ);
    var f = add('button', 'Finish', qBox); f.className = 'link'; f.style.marginLeft = '16px';
    f.addEventListener('click', showResult);
  });
}
function showResult(){
  if(!asked){ showIntro(); return; }
  qBox.textContent = '';
  var best = getBest();
  if(bestStreak > (best[skill] || 0)){ best[skill] = bestStreak; setBest(best); }
  add('h3', skill + ': ' + score + ' correct out of ' + asked, qBox);
  var pct = Math.round(score / asked * 100);
  add('p', 'Accuracy: ' + pct + '%. Longest streak: ' + bestStreak + '. Best streak ever: ' + best[skill] + '.', qBox);
  add('p', pct >= 80 ? 'Excellent! You know ' + skill + ' well.' : pct >= 50 ? 'Good job! A little more practice and you will master it.' : 'Keep learning. Open the skill card for ' + skill + ' and try again.', qBox);
  var r = add('button', 'Play ' + skill + ' again', qBox); r.style.marginTop = '12px';
  r.addEventListener('click', function(){ queue = []; score = 0; asked = 0; streak = 0; bestStreak = 0; showQ(); });
  var o = add('button', 'Choose another skill', qBox); o.className = 'link'; o.style.marginLeft = '16px';
  o.addEventListener('click', showIntro);
}
showIntro();

/* Typing animation in the heading */
var words = ['web developer', 'UI designer', 'quiz maker', 'lifelong learner'], wi = 0, ci = 0, del = false, tp = document.getElementById('typed');
function typeLoop(){
  var w = words[wi];
  ci += del ? -1 : 1;
  tp.textContent = w.slice(0, ci);
  var d = del ? 40 : 90;
  if(!del && ci === w.length){ del = true; d = 1400; }
  else if(del && ci === 0){ del = false; wi = (wi + 1) % words.length; d = 400; }
  setTimeout(typeLoop, d);
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){ tp.textContent = words[0]; } else { typeLoop(); }

/* Scroll to top */
var topBtn = document.getElementById('topBtn');
addEventListener('scroll', function(){ topBtn.style.display = scrollY > 400 ? 'block' : 'none'; });
topBtn.addEventListener('click', function(){ scrollTo({top:0}); });