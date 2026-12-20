// CPP 210: Segmentation Fault (Core Dumped), taught by Dr. Connie Nullptr
// Real skill: beginner C++17. Compiling, variables and types, integer maths, conditions, loops,
// functions and references, std::vector and std::string, classes, pointers and smart pointers,
// exceptions, std::map and std::sort. Every exercise runs real g++ through Compiler Explorer
// with the course header, public/files/uu.h. The names are jokes; the C++ is the real thing.
import { mcq, tf, fill, match, order, out, lec, slides, video, anim, diagram, code, assign, download, forum, quiz, exam, module, badge } from '../kit.js';

const C = String.raw; // keeps C++ escapes like "\n" exactly as written
const HDR = C`#include "uu.h"
using namespace uu;
`;
const starter = (body = '    // your code here\n', top = '') => `${HDR}${top}
int main() {
${body}
    return 0;
}
`;

// ---------- diagrams ----------
const svg = (vb, inner) => `<svg viewBox="${vb}" role="img"><defs><marker id="cpa" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>${inner}</svg>`;
const box = (x, y, w, h, t, s, c = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="an-box an-c${c}"/><text x="${x + w / 2}" y="${y + h / 2 - (s ? 4 : -5)}" text-anchor="middle" class="an-t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="an-s">${s}</text>` : ''}`;
const arr = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" class="an-arrow" marker-end="url(#cpa)"/>`;

const PIPELINE = svg('0 0 700 170', `
  ${box(10, 40, 120, 60, 'main.cpp', '+ uu.h', 0)}${arr(130, 70, 160, 70)}
  ${box(160, 40, 120, 60, 'Preprocessor', '#include, #define', 1)}${arr(280, 70, 310, 70)}
  ${box(310, 40, 120, 60, 'Compiler', 'C++ → object file', 2)}${arr(430, 70, 460, 70)}
  ${box(460, 40, 100, 60, 'Linker', '+ std library', 3)}${arr(560, 70, 590, 70)}
  ${box(590, 40, 100, 60, './main', 'runs', 4)}
  <text x="350" y="140" text-anchor="middle" class="an-s">g++ -std=c++17 main.cpp -o main  does all four steps. ./main runs the result.</text>
  <text x="220" y="125" text-anchor="middle" class="an-s">hope → try, cope → catch</text>`);

const MEMORY = svg('0 0 640 230', `
  <text x="160" y="22" text-anchor="middle" class="an-t">Stack (automatic)</text>
  ${box(40, 34, 240, 40, 'Patience h(2)', '', 0)}${box(40, 80, 240, 40, 'Patience* p = &h', '', 1)}${box(40, 126, 240, 40, 'Codebase* app', '', 1)}
  <text x="160" y="190" text-anchor="middle" class="an-s">freed by itself at the closing }</text>
  <text x="480" y="22" text-anchor="middle" class="an-t">Heap (dynamic)</text>
  ${box(380, 110, 200, 56, 'Codebase object', 'made by new Codebase(1)', 2)}
  <text x="480" y="190" text-anchor="middle" class="an-s">stays until delete (or a smart pointer)</text>
  ${arr(280, 100, 40 + 0, 54)}${arr(280, 146, 380, 140)}
  <text x="320" y="220" text-anchor="middle" class="an-s">A pointer is just a variable holding an address. The arrow is the address.</text>`);

const UNWIND = svg('0 0 560 230', `
  ${box(30, 20, 220, 44, 'main()  hope { … }', '', 0)}
  ${box(70, 80, 220, 44, 'plan_week()', '', 1)}
  ${box(110, 140, 220, 44, 'go_to_lecture()', '', 2)}
  <text x="350" y="166" class="an-s">no_show(); → throw NoShow</text>
  <path d="M330 160 C 470 150, 470 50, 252 42" class="an-arrow" marker-end="url(#cpa)"/>
  <text x="440" y="96" class="an-s">jumps up past</text><text x="440" y="112" class="an-s">every function</text>
  <text x="280" y="215" text-anchor="middle" class="an-s">The first matching cope (catch) on the way up handles it. No match → the program ends.</text>`);

const VECTOR = svg('0 0 640 150', `
  ${['"alarm set to PM"', '"hall moved…"', '"five minutes…"', '"alarm update…"', '"meetings…"'].map((t, i) => `<rect x="${20 + i * 120}" y="40" width="112" height="44" class="an-box an-c${i % 5}"/><text x="${76 + i * 120}" y="66" text-anchor="middle" class="an-s">${t}</text><text x="${76 + i * 120}" y="104" text-anchor="middle" class="an-t">[${i}]</text>`).join('')}
  <text x="20" y="28" class="an-s">std::vector&lt;std::string&gt; list = excuses();</text>
  <text x="320" y="134" text-anchor="middle" class="an-s">list.size() == 5 · first is list[0] · last is list[4] · list[5] is out of range</text>`);

// ---------- question bank ----------
const q = {
  m1: [
    mcq('Which command compiles **main.cpp** into a program called **main** using C++17?', ['g++ main.cpp', 'g++ -std=c++17 main.cpp -o main', 'run main.cpp', 'c++17 main -o main.cpp'], 1, '-std picks the language version, -o names the output file.'),
    order('Put the build steps in order.', ['Preprocessor (handles #include and #define)', 'Compiler (turns C++ into an object file)', 'Linker (joins it with the standard library)', 'Run the program']),
    mcq('What does **#include "uu.h"** do?', ['Downloads the header from the internet', 'Pastes the header\'s text into your file before compiling', 'Runs Dr. Nullptr\'s code in the background', 'Nothing until you call it'], 1, 'The preprocessor literally copies the file in.'),
    tf('Every C++ program starts running at **main()**.', true, 'main is the entry point. Its return value 0 means "finished fine".'),
    out('What does this print?', C`std::cout << "Building" << std::endl;
std::cout << "B" << std::endl;`, 'Building\nB', 'Each std::endl ends a line.'),
    mcq('A missing semicolon is a…', ['Runtime error', 'Compile error', 'Linker error', 'Warning you can ignore'], 1, 'The compiler refuses to build the program. Read the first error first.'),
  ],
  m2: [
    out('What does this print?', C`int a = 7;
int b = 2;
std::cout << a / b << std::endl;`, '3', 'Both are int, so this is integer division: the decimal part is thrown away.'),
    out('What does this print?', C`std::cout << 7 % 2 << std::endl;`, '1', '% gives the remainder: 7 = 3 × 2 + 1.'),
    out('What does this print?', C`double x = 7 / 2.0;
std::cout << x << std::endl;`, '3.5', 'One side is a double, so the division is done in decimals.'),
    mcq('Which type fits **true / false**?', ['int', 'bool', 'char', 'std::string'], 1),
    match('Match each value to its type.', [['42', 'int'], ['812.5', 'double'], ['\'A\'', 'char'], ['"segfault"', 'std::string'], ['false', 'bool']]),
    fill('Write the C++ expression that turns the int **n** into a std::string. (no spaces)', ['std::to_string(n)', 'to_string(n)'], 'std::to_string works for int and double.'),
    mcq('static_cast<int>(9.99) gives…', ['10', '9', '9.99', 'An error'], 1, 'Casting a double to int cuts off the decimals; it does not round.'),
  ],
  m3: [
    out('What does this print?', C`int minutes = 8;
if (minutes > 10) std::cout << "on my way";
else if (minutes > 5) std::cout << "five minutes away";
else std::cout << "alarm set to PM";`, 'five minutes away', '8 is not > 10, but it is > 5. The first true branch wins and the rest are skipped.'),
    mcq('What is the bug in **if (coming = true)**?', ['None', '= assigns, so it is always true. Use ==', 'true must be in quotes', 'if needs a semicolon'], 1, 'A classic. Many compilers warn about it with -Wall.'),
    match('Match the operator to its meaning.', [['&&', 'and'], ['||', 'or'], ['!', 'not'], ['!=', 'not equal'], ['>=', 'greater or equal']]),
    tf('In a switch, forgetting **break** makes the code fall through into the next case.', true, 'Each case keeps running into the next one until a break (or the end).'),
    out('What does this print?', C`bool slides_ready = false;
bool alarm_ok = true;
std::cout << (slides_ready || alarm_ok) << (slides_ready && alarm_ok) << std::endl;`, '10', 'true prints as 1 and false as 0.'),
  ],
  m4: [
    out('What does this print?', C`for (int i = 0; i < 3; i++) std::cout << i;`, '012', 'i takes 0, 1, 2. When i becomes 3, the condition is false.'),
    out('How many times does "hi" print?', C`int n = 0;
do { std::cout << "hi"; } while (n > 0);`, 'hi', 'The body runs once, then n > 0 is false.'),
    mcq('Which keyword skips the rest of this round and goes to the next one?', ['break', 'continue', 'return', 'skip'], 1, 'break leaves the loop completely; continue jumps to the next round.'),
    out('What does this print?', C`int total = 0;
for (int i = 1; i <= 4; i++) total += i;
std::cout << total;`, '10', '1 + 2 + 3 + 4 = 10.'),
    mcq('while (true) { } with no break…', ['Runs once', 'Never runs', 'Runs forever', 'Is a compile error'], 2, 'An infinite loop. Like waiting for Prof. Later.'),
    tf('A do-while loop always runs its body at least once.', true, 'The condition is checked after the body.'),
  ],
  m5: [
    mcq('void lose(Patience p) { --p; } is called with a Patience of 5. What is it after the call?', ['4', '5', '0', 'Compile error'], 1, 'Passed by value: the function changed a copy.'),
    mcq('…and with void lose(Patience& p) { --p; } ?', ['4', '5', '0', 'Compile error'], 0, 'Passed by reference: p is the original object.'),
    out('What does this print?', C`int twice(int x) { return x * 2; }
// in main:
std::cout << twice(twice(3));`, '12', 'twice(3) is 6, twice(6) is 12.'),
    tf('Two functions can share a name if their parameter lists differ (overloading).', true),
    fill('Fill in the return type: ___ promise() returns text like "definitely next week".', ['std::string', 'string'], ''),
    mcq('Why pass a big object as **const T&**?', ['To copy it faster', 'To avoid a copy and promise not to change it', 'Because references are required', 'To make it global'], 1),
  ],
  m6: [
    out('What does this print?', C`std::vector<int> v = {4, 8, 15};
v.push_back(16);
std::cout << v.size() << " " << v[0] << " " << v.back();`, '4 4 16', 'Four items, the first is 4, the last is 16.'),
    mcq('A vector has 5 items. Which index is the **last** one?', ['5', '4', '1', '-1'], 1, 'Indexes start at 0.'),
    tf('v[10] on a 5-item vector is checked and throws an exception.', false, 'operator[] does not check. It is undefined behaviour. v.at(10) checks and throws std::out_of_range.'),
    out('What does this print?', C`std::string s = "null pointer";
std::cout << s.length() << " " << s.substr(5);`, '12 pointer', 'The space counts as a character. substr(5) starts at index 5.'),
    mcq('Which loop visits every item of v without an index?', ['for (int x : v)', 'for (v : int x)', 'foreach (x in v)', 'while (v)'], 0, 'The range-based for loop. Use const auto& for big items.'),
    fill('Which method checks whether the string **s** contains "bug"? Write s.____("bug") != std::string::npos', ['find'], 'find returns the position, or std::string::npos if it is not there.'),
  ],
  m7: [
    mcq('In class Codebase, why can\'t you write **app.confidence_ = 100;** in main?', ['confidence_ is private', 'confidence_ is const', 'Codebase has no members', 'You can'], 0, 'Private members are reachable only from the class\'s own methods.'),
    mcq('What runs when you write **Codebase app(4);**?', ['The destructor', 'The constructor', 'report()', 'Nothing until you call a method'], 1),
    tf('A const method (like int bugs() const) is not allowed to change the object\'s members.', true),
    out('What does this print?', C`Codebase app(3);
app.fix_bug(2);
std::cout << app.bugs() << " " << app.confidence();`, '1 90', 'Starts at 3 bugs and 70 confidence. Two bugs fixed: 1 bug, 90 confidence.'),
    match('Match the word to its meaning.', [['class', 'a blueprint'], ['object', 'one thing built from it'], ['member', 'data inside it'], ['method', 'a function inside it'], ['constructor', 'sets it up at creation']]),
  ],
  m8: [
    match('Match each piece of code to what it means.', [['&h', 'the address of h'], ['*p', 'the thing p points to'], ['p->count()', 'call a method through p'], ['Patience& r = h', 'another name for h'], ['nullptr', 'points to nothing']]),
    out('What does this print?', C`int x = 5;
int* p = &x;
*p = 9;
std::cout << x;`, '9', 'p holds x\'s address, so *p = 9 changes x.'),
    mcq('Every **new** needs…', ['A return', 'A matching delete (or a smart pointer)', 'A hope', 'Nothing'], 1, 'Otherwise the memory leaks until the program ends.'),
    mcq('What does std::unique_ptr do for you?', ['Makes copies everywhere', 'Deletes the object automatically when it goes out of scope', 'Makes the object global', 'Turns it into a reference'], 1),
    tf('A reference can be null, just like a pointer.', false, 'A reference must refer to a real object. Pointers can be nullptr.'),
    mcq('Using a pointer after its object was deleted is called…', ['A memory leak', 'A dangling pointer', 'A smart pointer', 'Overloading'], 1, 'The address is still there, but the object is gone.'),
  ],
  m9: [
    mcq('hope { } cope (const NoShow& e) { } is really…', ['if / else', 'try / catch', 'for / while', 'switch / case'], 1, 'hope and cope are #define macros for try and catch.'),
    out('What does this print?', C`hope {
    no_show("the guest speaker");
    std::cout << "arrived";
} cope (const NoShow& e) {
    std::cout << e.what();
}`, 'the guest speaker did not show up', 'The throw jumps straight to the catch. "arrived" never prints.'),
    tf('If nothing catches an exception, the program ends (std::terminate).', true),
    mcq('Why catch by **const reference** (const NoShow& e)?', ['It is faster to type', 'No copy, and you keep the real type of the exception', 'It turns off the exception', 'Required by the header'], 1),
    mcq('Which standard exception fits "the user typed a negative amount of patience"?', ['std::invalid_argument', 'std::bad_alloc', 'std::out_of_range', 'NoShow'], 0, 'invalid_argument is for a bad input value.'),
  ],
  m10: [
    out('What does this print?', C`std::map<std::string, int> missed;
missed["Later"] += 2;
missed["Later"] += 1;
missed["Gary"] += 1;
std::cout << missed["Later"] << " " << missed.size();`, '3 2', 'A missing key starts at 0. Two keys in total.'),
    mcq('std::sort(v.begin(), v.end()) on {3, 1, 2} gives…', ['{3, 2, 1}', '{1, 2, 3}', '{1, 3, 2}', 'It needs a compare function'], 1, 'Ascending order by default.'),
    tf('A std::map keeps its keys in sorted order.', true, 'std::unordered_map is the one with no order.'),
    mcq('auto x = excuses(); makes x a…', ['std::string', 'std::vector<std::string>', 'Patience', 'Compile error'], 1, 'auto takes the type from the right side.'),
  ],
};

export default {
  code: 'CPP 210',
  slug: 'cpp210',
  title: 'Segmentation Fault (Core Dumped): Intro to C++',
  instructor: 'nullptr',
  credits: 4,
  kind: 'real',
  category: 'Faculty of Undefined Behaviour',
  banner: 'linear-gradient(135deg,#0F4C5C,#F6AA1C)',
  cpp: true,
  description: 'A real C++17 course taught by Dr. Connie Nullptr, who treats every crash as a crime scene and every memory leak as a personal betrayal. Ten weeks from your first program to classes, pointers, exceptions and the standard library, with exercises that compile and run real g++ in the browser using the course header, uu.h. The names in the header are jokes. Every concept is real C++.',
  skill: 'Write, compile and debug small C++17 programs: types and integer maths, conditions, loops, functions and references, std::vector and std::string, classes, pointers and smart pointers, exceptions, std::map and std::sort.',
  rejection: 'Segmentation fault (core dumped) while processing your enrollment. Dr. Nullptr has opened an investigation.',
  announcements: [
    { by: 'nullptr', title: 'Header released', body: 'uu.h is up. Download it in Week 1. It compiles with zero warnings, and I intend to keep it that way. 10 modules, a midterm after module 5, a final at the end.' },
    { by: 'later', title: 'Guest lecture: time management for programmers', body: 'Guest lecture tonight at 9. I\'ll be there, I\'m five minutes away.', left: true },
    { by: 'fixwell', title: 'How to run locally', body: 'Put uu.h next to main.cpp and run: g++ -std=c++17 -Wall main.cpp -o main && ./main\n\nOn Windows use MinGW or WSL. -Wall turns on warnings; read them, they catch half your bugs. If it fails, read the first error first. (Gary from IT suggests turning it off and on again. Please read the error first.)' },
    { by: 'fixwell', title: 'Correction to the Week 2 note', body: '7 / 2 in C++ is **3**, not 3.5. Both sides are int, so it is integer division. Dr. Nullptr has been informed and is taking it personally.' },
  ],
  participants: ['nullptr', 'fixwell', 'dean', 'gary', 'later'],
  gradeFlavor: { letter: 'A (compiled)', comment: 'Your code compiled with zero warnings and zero leaks. Dr. Nullptr searched it twice and found no crime scene.' },
  badges: [
    badge('cpp-hello', '👋', 'Hello, World', 'Finished Module 1: your first program compiled.', 'module:1'),
    badge('cpp-pointer', '👉', 'Pointer Pointer', 'Perfect score on the pointers quiz.', 'perfect:cpp210-m8-9'),
    badge('cpp-mid', '🧮', 'Integer Division Survivor', 'Passed the CPP 210 midterm.', 'midterm'),
    badge('cpp-final', '✅', 'Exit Code 0', 'Passed CPP 210. No leaks, no dangling pointers, no core dump.', 'finish'),
  ],
  modules: [
    // ---------------------------------------------------------------- 1
    module('Setup, compiling and your first program', 'What C++ is, how source code becomes a program, and printing to the screen.', [
      download('uu.h (download the header)', '/files/uu.h', `The official course header. Put it in the same folder as your main.cpp and add {{#include "uu.h"}} at the top.

Everything lives in {{namespace uu}}, so either write {{uu::announce(...)}} or add {{using namespace uu;}} under the include.

In this course you do not need to install anything: the exercises compile with real g++ 13 through Compiler Explorer, right in the page.`),
      lec('Lecture 1: What a C++ program is', `C++ is a **compiled** language. You write text (**source code**), and a **compiler** turns it into a program your computer runs directly. That is why C++ is fast, and why it is used for games, engines, robots and operating systems.

The smallest program:

~~~
#include <iostream>

int main() {
    std::cout << "Hello from Building B" << std::endl;
    return 0;
}
~~~

- {{#include <iostream>}} brings in input/output.
- {{int main()}} is where every program starts.
- {{std::cout << ...}} prints. {{std::endl}} ends the line.
- {{return 0;}} tells the system the program finished fine.
- Every statement ends with {{;}}. Blocks live inside {{ }}.

{{// a comment}} is ignored by the compiler. Write comments for the human who reads it next (usually you, at 3 AM).`),
      diagram('Diagram: from main.cpp to a running program', PIPELINE, 'The preprocessor pastes headers in and expands macros, the compiler checks and translates, the linker joins the pieces.'),
      video('Video: How the C++ compiler works (The Cherno)', '3tIqpEmWMLI', 'What the compiler actually does with your files.'),
      lec('Lecture 2: Reading compiler errors', `Your first programs will not compile. That is normal. The trick:

- **Read the first error first.** One missing {{;}} can cause ten errors after it.
- The message gives **file:line:column**. Go to that line, and also look at the line **above** it.
- {{expected ';' before ...}}: you forgot a semicolon.
- {{was not declared in this scope}}: a typo, a missing include, or a missing {{using namespace}}.
- **Warnings** are not errors, but they are often bugs. Compile with {{-Wall}}.

A compile error stops the build. A **runtime** error happens while the program runs. A **logic** error means it runs, but does the wrong thing (like Prof. Later: his schedule compiles, his calendar runs, he still does not arrive).`),
      code('Exercise 1: Hello from Building B', `Print {{Hello from Building B}} with {{std::cout}}, then call {{announce("compiled with zero warnings")}}.

Expected output:

~~~
Hello from Building B
[UU] compiled with zero warnings
~~~`, starter(), `${HDR}
int main() {
    std::cout << "Hello from Building B" << std::endl;
    announce("compiled with zero warnings");
    return 0;
}
`, 'Hello from Building B\n[UU] compiled with zero warnings', ['std::cout', 'announce(']),
      quiz('Quiz 1: Compiling and output', q.m1, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 2
    module('Variables, types and arithmetic', 'Named boxes, the main types, integer division, remainders and casting.', [
      lec('Lecture 3: Variables and types', `A **variable** is a named box with a **type**:

~~~
int open_tickets = 4812;       // whole number
double coffee_ml = 812.5;      // decimal number
bool coming = false;           // true or false
char grade = 'A';              // one character, single quotes
std::string error = "segfault"; // text, double quotes
const int MAX_WARNINGS = 0;    // const: can never change
~~~

- Give every variable a starting value. An uninitialised {{int}} holds garbage.
- Names can use letters, digits and {{_}}, but cannot start with a digit.
- {{auto}} lets the compiler pick the type from the value: {{auto n = 5;}} is an int.

uu.h also gives you {{Patience}}, a counter that **only goes down**. {{++}} and {{+=}} compile, but do nothing, because Dr. Nullptr's patience does not regenerate during office hours.`),
      lec('Lecture 4: Arithmetic, integer division and casting', `{{+ - * /}} work as you expect, with one trap.

**Dr. Nullptr's original note (written at 3 AM):** "7 / 2 is 3.5, obviously."

**🔧 Correction by TA Fixwell:** in C++, **7 / 2 is 3**. When both sides are {{int}}, it is **integer division**: the decimal part is thrown away (it does not round). To get 3.5, make one side a double: {{7 / 2.0}} or {{static_cast<double>(7) / 2}}.

- {{%}} (modulo) gives the **remainder**: {{7 % 2}} is 1. Great for "is it even?" ({{n % 2 == 0}}) and for splitting things into groups.
- {{static_cast<int>(9.99)}} is 9: casting cuts the decimals.
- {{x += 3}} means {{x = x + 3}}. {{x++}} adds 1.
- To glue a number into text, use {{std::to_string(n)}}.

Example: a study group has a $50 pizza fund to split between 3 people in whole dollars. {{50 / 3}} is 16 each, and {{50 % 3}} is 2 dollars left over (which goes to the coffee fund).`),
      video('Video: Variables in C++ (The Cherno)', 'zB9RI8_wExo', 'Types, sizes and what a variable is in memory.'),
      code('Exercise 2: Patience only goes down', `Make a {{Patience}} that starts at 5. Add 3 to it (it will not grow). Remove 2 with {{-=}}. Then {{announce}} the text {{patience: N}} where N is the count.

Expected output:

~~~
[UU] patience: 3
~~~`, starter(), `${HDR}
int main() {
    Patience patience(5);
    patience += 3;   // does nothing
    patience -= 2;   // 3 left
    announce("patience: " + std::to_string(patience.count()));
    return 0;
}
`, '[UU] patience: 3', ['Patience', '-=', 'announce']),
      code('Exercise 3: Splitting the pizza fund', `A study group has **50** dollars for pizza, split equally between **3** people in whole dollars. Store both numbers in int variables. Print how much each person gets, the leftover dollars, and the exact share as a double.

Expected output:

~~~
each: 16
left over: 2
exact share: 16.6667
~~~`, starter(), `${HDR}
int main() {
    int fund = 50;
    int people = 3;
    std::cout << "each: " << fund / people << std::endl;
    std::cout << "left over: " << fund % people << std::endl;
    std::cout << "exact share: " << static_cast<double>(fund) / people << std::endl;
    return 0;
}
`, 'each: 16\nleft over: 2\nexact share: 16.6667', ['%', '/', 'double']),
      quiz('Quiz 2: Types and arithmetic', q.m2, { time: 360 }),
    ], { surprise: { type: 'pop', text: 'Dr. Nullptr wrote this pop quiz and its answer key at 3 AM, in the middle of a debugging session. TA Fixwell found two mistakes.', quiz: quiz('Pop quiz: the 3 AM answer key', [
      mcq('7 / 2 in C++ (both int) is…', ['3', '3.5', '4', 'Compile error'], 0, 'Integer division drops the decimals.', { key: 1, fix: '**3.** Both sides are int, so the decimals are thrown away. The key says 3.5, which is what 7 / 2.0 gives.' }),
      mcq('10 % 4 is…', ['2', '2.5', '0', '40'], 0, 'The remainder of 10 divided by 4.'),
      mcq('static_cast<int>(2.9) is…', ['2', '3', '2.9', '0'], 0, 'Casting cuts off the decimals.', { key: 1, fix: '**2.** A cast to int truncates; it does not round. For rounding use std::round from <cmath>.' }),
    ], { time: 120, tries: 1, badKey: true }) } }),
    // ---------------------------------------------------------------- 3
    module('Conditions and decisions', 'if, else if, else, comparison and logical operators, and switch.', [
      lec('Lecture 5: if, else if, else', `An {{if}} runs code only when a condition is **true**:

~~~
int minutes_before = 10;
if (minutes_before > 60) {
    std::cout << "on my way" << std::endl;
} else if (minutes_before > 10) {
    std::cout << "five minutes away" << std::endl;
} else {
    std::cout << "my alarm was set to PM" << std::endl;
}
~~~

The branches are checked **top to bottom** and only the **first true one** runs.

Comparisons: {{== != < > <= >=}}. Logic: {{&&}} (and), {{||}} (or), {{!}} (not).

**The classic bug:** {{if (coming = true)}} uses {{=}}, which **assigns**. It is always true. Comparison is {{==}}. Compile with {{-Wall}} and g++ warns you.`),
      lec('Lecture 6: switch', `{{switch}} picks a branch by an exact int or char value:

~~~
char rsvp = 'm';
switch (rsvp) {
    case 'y': std::cout << "on my way";  break;
    case 'm': std::cout << "definitely next week"; break;
    default:  std::cout << "left on read";
}
~~~

Forget a {{break}} and the code **falls through** into the next case. Sometimes on purpose, usually not. {{switch}} cannot compare strings; use {{if}} for those.`),
      video('Video: Conditions and branches (The Cherno)', 'qEgCT87KOfc', 'if statements and how the CPU actually branches.'),
      code('Exercise 4: The excuse picker', `Prof. Later needs a reply for every class he will not teach. Write {{std::string reply(int minutes_before, bool slides_ready)}}:

- if the slides are not ready, return {{"slides not ready"}}
- else if {{minutes_before <= 10}}, return {{"my alarm was set to PM"}}
- else if {{minutes_before <= 60}}, return {{"five minutes away"}}
- otherwise return {{promise()}}

In main print {{reply(30, false)}}, {{reply(5, true)}}, {{reply(45, true)}} and {{reply(300, true)}}, each on its own line.

Expected output:

~~~
slides not ready
my alarm was set to PM
five minutes away
definitely next week
~~~`, `${HDR}
std::string reply(int minutes_before, bool slides_ready) {
    // your code here
    return "";
}

int main() {

    return 0;
}
`, `${HDR}
std::string reply(int minutes_before, bool slides_ready) {
    if (!slides_ready) return "slides not ready";
    else if (minutes_before <= 10) return "my alarm was set to PM";
    else if (minutes_before <= 60) return "five minutes away";
    return promise();
}

int main() {
    std::cout << reply(30, false) << std::endl;
    std::cout << reply(5, true) << std::endl;
    std::cout << reply(45, true) << std::endl;
    std::cout << reply(300, true) << std::endl;
    return 0;
}
`, 'slides not ready\nmy alarm was set to PM\nfive minutes away\ndefinitely next week', ['if', 'else', 'promise()']),
      quiz('Quiz 3: Conditions', q.m3, { time: 300 }),
    ], { surprise: { type: 'noshow', text: 'Prof. Later agreed to cover this lecture. He has been five minutes away for 40 minutes. The lecture notes are up anyway.', item: 0 } }),
    // ---------------------------------------------------------------- 4
    module('Loops', 'for, while and do-while, break and continue, and how not to loop forever.', [
      lec('Lecture 7: for and while', `A **for loop** has three parts: start; condition; step.

~~~
for (int i = 0; i < 3; i++) {
    std::cout << i << std::endl;   // 0 1 2
}
~~~

A **while loop** repeats while a condition stays true:

~~~
Patience p(3);
while (!p.gone()) {
    --p;
}
~~~

A **do-while** runs the body **first**, then checks, so it always runs at least once.

- {{break}} leaves the loop right away.
- {{continue}} skips to the next round.
- If the condition never becomes false, the loop runs **forever**. Always make sure something in the loop moves you towards the end.`),
      anim('Animation: one for loop, step by step', 'steps', 'for (int i = 0; i < 3; i++) — what the computer actually does.', { steps: ['int i = 0 (runs once, at the start)', 'Check i < 3 → true, run the body with i = 0', 'i++ → i is 1, check 1 < 3 → true, run the body', 'i++ → i is 2, check 2 < 3 → true, run the body', 'i++ → i is 3, check 3 < 3 → false, leave the loop'] }),
      video('Video: Loops in C++ (The Cherno)', '_1AwR-un4Hk', 'for loops and while loops.'),
      code('Exercise 5: Office hours countdown', `Make a {{Patience}} starting at 3. Loop while it is not gone: print {{patience left: N}}, then remove one. After the loop, {{announce("office hours are over")}}.

Expected output:

~~~
patience left: 3
patience left: 2
patience left: 1
[UU] office hours are over
~~~`, starter('    Patience patience(3);\n    // loop here\n'), `${HDR}
int main() {
    Patience patience(3);
    while (!patience.gone()) {
        std::cout << "patience left: " << patience.count() << std::endl;
        --patience;
    }
    announce("office hours are over");
    return 0;
}
`, 'patience left: 3\npatience left: 2\npatience left: 1\n[UU] office hours are over', ['while', 'gone', 'announce']),
      code('Exercise 6: The debugging marathon', `Dr. Nullptr debugs in sessions of 1 to 10 minutes (session {{i}} lasts {{i}} minutes). Add up the minutes with a **for** loop, but **stop** (break) as soon as the total reaches 30 or more. Skip session 4 with {{continue}} (it was spent staring at a stack trace in silence).

Print the last session worked and the total.

Expected output:

~~~
stopped after session 8
total: 32
~~~`, starter('    int total = 0;\n    int last = 0;\n    // loop over sessions 1 to 10\n'), `${HDR}
int main() {
    int total = 0;
    int last = 0;
    for (int i = 1; i <= 10; i++) {
        if (i == 4) continue;
        total += i;
        last = i;
        if (total >= 30) break;
    }
    std::cout << "stopped after session " << last << std::endl;
    std::cout << "total: " << total << std::endl;
    return 0;
}
`, 'stopped after session 8\ntotal: 32', ['for', 'break', 'continue']),
      quiz('Quiz 4: Loops', q.m4, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 5
    module('Functions, references and overloading', 'Splitting code into named pieces, passing by value versus by reference, default arguments.', [
      lec('Lecture 8: Functions', `A **function** is a named piece of code with inputs (**parameters**) and an output (**return type**):

~~~
int double_it(int x) {
    return x * 2;
}
~~~

- {{void}} means it returns nothing.
- {{return}} ends the function **immediately**. Anything after it never runs. Like Prof. Later's plans after "five minutes away".
- A function must be **declared before** it is used (put it above main, or write a prototype {{int double_it(int x);}} above main).
- **Default arguments:** {{void fix_bug(int n = 1)}} lets you call {{fix_bug()}}.
- **Overloading:** two functions may share a name if their parameters differ: {{announce(std::string)}} and {{announce(int)}}.

From the header: {{promise()}} always returns {{"definitely next week"}}, and {{postpone(task)}} returns {{false}} without ever running the task. Procrastination, as a function.`),
      lec('Lecture 9: By value or by reference?', `By default C++ passes a **copy**:

~~~
void lose(Patience p)  { --p; }   // changes a copy; the caller's p is untouched
void lose(Patience& p) { --p; }   // & = reference: changes the caller's object
~~~

Rules of thumb:

- Small things you only read (int, double, bool): pass **by value**.
- Things the function must change: pass **by reference** {{T&}}.
- Big things you only read (strings, vectors, objects): pass by **const reference** {{const T&}}. No copy, and the compiler stops you from changing it.`),
      video('Video: Functions in C++ (The Cherno)', 'V9zuox47zr0', 'Why functions exist and how they are called.'),
      video('Video: References in C++ (The Cherno)', 'IzoFn3dfsPA', 'What a reference really is.'),
      code('Exercise 7: Write your own excuse function', `Write {{std::string excuse(int minutes_before)}} that returns {{"alarm set to PM"}} when {{minutes_before <= 10}}, and otherwise returns {{promise()}}.

In main, print {{excuse(60)}}, then {{excuse(10)}}, then {{postpone()}} (a bool prints as 0), each on its own line.

Expected output:

~~~
definitely next week
alarm set to PM
0
~~~`, `${HDR}
// write excuse() here

int main() {

    return 0;
}
`, `${HDR}
std::string excuse(int minutes_before) {
    if (minutes_before <= 10) {
        return "alarm set to PM";
    }
    return promise();
}

int main() {
    std::cout << excuse(60) << std::endl;
    std::cout << excuse(10) << std::endl;
    std::cout << postpone() << std::endl;
    return 0;
}
`, 'definitely next week\nalarm set to PM\n0', ['excuse(', 'return', 'promise()']),
      code('Exercise 8: Copy or the real thing?', `Write two functions: {{void lose_copy(Patience p)}} and {{void lose_real(Patience& p)}}. Each removes 2 with {{-=}}.

In main make {{Patience p(5)}}, call {{lose_copy(p)}} and print the count, then call {{lose_real(p)}} and print the count.

Expected output:

~~~
after copy: 5
after reference: 3
~~~`, `${HDR}
// write lose_copy and lose_real here

int main() {
    Patience p(5);

    return 0;
}
`, `${HDR}
void lose_copy(Patience p) { p -= 2; }
void lose_real(Patience& p) { p -= 2; }

int main() {
    Patience p(5);
    lose_copy(p);
    std::cout << "after copy: " << p.count() << std::endl;
    lose_real(p);
    std::cout << "after reference: " << p.count() << std::endl;
    return 0;
}
`, 'after copy: 5\nafter reference: 3', ['Patience&', 'lose_copy', 'lose_real']),
      quiz('Quiz 5: Functions and references', q.m5, { time: 360 }),
    ]),
    // ---------------------------------------------------------------- 6
    module('std::vector and std::string', 'Lists that grow, looping over them, and the string methods you will use every day.', [
      lec('Lecture 10: std::vector', `{{std::vector<T>}} is a list that can grow. Add {{#include <vector>}} (uu.h already does).

~~~
std::vector<std::string> list = excuses();   // Prof. Later's archive, from the header
list.push_back("the elevator was thinking");  // add at the end
std::cout << list.size() << std::endl;       // 6
std::cout << list[0] << std::endl;           // first item
std::cout << list.back() << std::endl;       // last item
~~~

- Indexes start at **0**. The last item is {{list[list.size() - 1]}}.
- {{list[i]}} does **not** check the index. A wrong index is undefined behaviour (crash, garbage, or worse: it seems to work). {{list.at(i)}} checks and throws {{std::out_of_range}}.
- Loop over every item with a **range-based for**:

~~~
for (const std::string& e : list) {
    std::cout << e << std::endl;
}
~~~`),
      diagram('Diagram: the excuse archive as a vector', VECTOR),
      lec('Lecture 11: std::string', `{{std::string}} is text you can change:

~~~
std::string name = "null";
name += " pointer";                     // "null pointer"
std::cout << name.length();             // 12 (the space counts)
std::cout << name.substr(5);            // "pointer" (from index 5)
std::cout << name.substr(0, 4);         // "null" (from 0, 4 characters)
if (name.find("pointer") != std::string::npos) { /* found */ }
std::cout << name[0];                   // 'n'
~~~

{{find}} returns the position where the text starts, or {{std::string::npos}} if it is not there. Compare with {{==}}: strings compare by their content.`),
      video('Video: Dynamic arrays, std::vector (The Cherno)', 'PocJ5jXv8No', 'How a vector works and how to use it.'),
      code('Exercise 9: Read the excuse archive', `Get Prof. Later's list with {{excuses()}}. Print how many there are, then every excuse with its number (starting at 1), then how many of them contain the word {{"alarm"}}.

Expected output:

~~~
excuses on file: 5
1. my alarm was set to PM
2. the lecture hall moved again
3. five minutes away
4. my alarm clock needed an update
5. stuck in a meeting about meetings
alarm-related: 2
~~~`, starter(), `${HDR}
int main() {
    std::vector<std::string> list = excuses();
    std::cout << "excuses on file: " << list.size() << std::endl;
    int alarms = 0;
    for (size_t i = 0; i < list.size(); i++) {
        std::cout << i + 1 << ". " << list[i] << std::endl;
        if (list[i].find("alarm") != std::string::npos) alarms++;
    }
    std::cout << "alarm-related: " << alarms << std::endl;
    return 0;
}
`, 'excuses on file: 5\n1. my alarm was set to PM\n2. the lecture hall moved again\n3. five minutes away\n4. my alarm clock needed an update\n5. stuck in a meeting about meetings\nalarm-related: 2', ['excuses()', 'size()', 'find']),
      quiz('Quiz 6: Vectors and strings', q.m6, { time: 360 }),
    ]),
    // ---------------------------------------------------------------- 7
    module('Classes and objects', 'Bundling data with the functions that use it: members, methods, constructors, private and const.', [
      lec('Lecture 12: Reading class Codebase', `A **class** bundles data (**members**) with functions (**methods**). The header has one:

~~~
class Codebase {
    int bugs_;
    int confidence_;
public:
    explicit Codebase(int bugs = 10);   // constructor
    void fix_bug(int n = 1);            // confidence += 10 per bug fixed
    int bugs() const;
    int confidence() const;
    bool ready_to_ship() const;         // true when bugs == 0
    void report() const;
};
~~~

- Members of a {{class}} are **private** by default: only the class's own methods can touch them. You cannot set the confidence directly; you have to fix bugs. Like real life.
- The **constructor** runs when the object is created: {{Codebase app(4);}}. Starting confidence is {{100 - bugs * 10}}.
- {{const}} after a method means it promises not to change the object.
- {{explicit}} stops C++ from silently turning an int into a Codebase.`),
      lec('Lecture 13: Writing your own class', `~~~
class Plan {
    std::string name_;
    int coming_;
public:
    Plan(const std::string& name, int coming) : name_(name), coming_(coming) {}
    void bail() { if (coming_ > 0) coming_--; }
    int coming() const { return coming_; }
    std::string name() const { return name_; }
};
~~~

- {{: name_(name), coming_(coming)}} is the **member initializer list**: the right way to set members in a constructor.
- Keep data **private** and change it only through methods. Here {{bail()}} can never push the count below zero. That rule is called an **invariant**, and the class protects it.
- A {{struct}} is the same as a class, except its members are public by default. The header's {{Eta}} is a struct.`),
      video('Video: Classes in C++ (The Cherno)', '2BP8NhxjrO0', 'What a class is and how to write one.'),
      code('Exercise 10: Ready to ship', `Create {{Codebase app(4)}}. Fix 4 bugs. Print {{confidence: N}} and {{ready to ship: B}} (B prints as 1 or 0), then call {{app.report()}}.

Expected output:

~~~
confidence: 100
ready to ship: 1
[UU] shipping at 100% confidence
~~~`, starter(), `${HDR}
int main() {
    Codebase app(4);
    app.fix_bug(4);
    std::cout << "confidence: " << app.confidence() << std::endl;
    std::cout << "ready to ship: " << app.ready_to_ship() << std::endl;
    app.report();
    return 0;
}
`, 'confidence: 100\nready to ship: 1\n[UU] shipping at 100% confidence', ['Codebase', 'fix_bug', 'confidence()']),
      code('Exercise 11: class Plan', `Write the class {{Plan}} from Lecture 13 (name, number coming, {{bail()}}, {{coming()}}, {{name()}}). Create {{Plan p("group study session", 3)}}, call {{bail()}} **4 times**, then print {{group study session: 0 coming}} using the methods.

Expected output:

~~~
group study session: 0 coming
~~~`, `${HDR}
// write class Plan here

int main() {

    return 0;
}
`, `${HDR}
class Plan {
    std::string name_;
    int coming_;
public:
    Plan(const std::string& name, int coming) : name_(name), coming_(coming) {}
    void bail() { if (coming_ > 0) coming_--; }
    int coming() const { return coming_; }
    std::string name() const { return name_; }
};

int main() {
    Plan p("group study session", 3);
    for (int i = 0; i < 4; i++) p.bail();
    std::cout << p.name() << ": " << p.coming() << " coming" << std::endl;
    return 0;
}
`, 'group study session: 0 coming', ['class Plan', 'bail', 'const']),
      quiz('Quiz 7: Classes', q.m7, { time: 360 }),
    ], { surprise: { type: 'stolen', text: 'Prof. Pocketson "borrowed" one of this week\'s lectures to study how private members are protected. He says it will be returned once he has finished taking notes.', item: 1 } }),
    // ---------------------------------------------------------------- 8
    module('Pointers, memory and smart pointers', 'Addresses, the stack and the heap, new and delete, and the modern way: std::unique_ptr.', [
      lec('Lecture 14: Pointers and references', `A **pointer** stores the **address** of something, not the thing itself.

~~~
Patience h(2);
Patience* p = &h;   // & = "address of"
--(*p);             // * = "the thing at that address" → h is now 1
p->count();         // -> calls a method through a pointer, same as (*p).count()
~~~

- {{nullptr}} means "points to nothing". Check before you use it: {{if (p != nullptr)}}. (Dr. Nullptr insists the name is a coincidence. Nobody believes it.)
- A **reference** ({{Patience& r = h;}}) is another name for the same object. It must be set when created and can never be null.
- Use references when you can, pointers when "nothing" is a valid answer or the target can change.`),
      anim('Animation: a pointer pointing', 'pointer', 'Each box is memory with an address. p holds h\'s address, so it "points" at h.'),
      lec('Lecture 15: The stack, the heap and smart pointers', `Local variables live on the **stack** and are freed automatically when their block ends (the closing brace).

{{new}} makes an object on the **heap** and gives you a pointer. It stays until you {{delete}} it:

~~~
Codebase* app = new Codebase(1);
app->fix_bug();
delete app;   // forget this and the memory leaks
~~~

Forget {{delete}} → **memory leak** (the memory was promised it would be freed "later", and later never came: very Prof. Later). Use the pointer after {{delete}} → **dangling pointer**. Dr. Nullptr calls this "returning to the scene of the crime".

**Modern C++ rarely writes new/delete by hand.** Use a smart pointer from {{<memory>}}:

~~~
#include <memory>
std::unique_ptr<Codebase> app = std::make_unique<Codebase>(1);
app->fix_bug();
// deleted automatically when app goes out of scope
~~~

{{std::unique_ptr}} has one owner and cleans up by itself. {{std::shared_ptr}} counts its owners and deletes when the last one is gone.`),
      diagram('Diagram: stack and heap', MEMORY),
      video('Video: Pointers in C++ (The Cherno)', 'DTxHyVn0ODg', 'Pointers explained from memory addresses up.'),
      video('Video: Smart pointers in C++ (The Cherno)', 'UOB7-B2MfwA', 'unique_ptr, shared_ptr and weak_ptr.'),
      code('Exercise 12: Fixing bugs through a pointer', `Create {{Codebase* app = new Codebase(1)}}, call {{fix_bug()}} through the pointer, and print {{confidence via pointer: N}}. Then {{delete}} it.

Next make {{Patience h(2)}} and a pointer {{p}} to it, remove one through the pointer, and print {{patience via pointer: N}}.

Expected output:

~~~
confidence via pointer: 100
patience via pointer: 1
~~~`, starter(), `${HDR}
int main() {
    Codebase* app = new Codebase(1);
    app->fix_bug();
    std::cout << "confidence via pointer: " << app->confidence() << std::endl;
    delete app;

    Patience h(2);
    Patience* p = &h;
    --(*p);
    std::cout << "patience via pointer: " << p->count() << std::endl;
    return 0;
}
`, 'confidence via pointer: 100\npatience via pointer: 1', ['new Codebase', '->', 'delete', '&h']),
      code('Exercise 13: No delete needed', `Add {{#include <memory>}}. Make {{std::unique_ptr<Codebase> app}} with {{std::make_unique<Codebase>(2)}}. Fix 2 bugs, print {{bugs left: N}}, then call {{app->report()}}. Do **not** write delete.

Expected output:

~~~
bugs left: 0
[UU] shipping at 100% confidence
~~~`, `#include <memory>
${HDR}
int main() {
    // your code here

    return 0;
}
`, `#include <memory>
${HDR}
int main() {
    std::unique_ptr<Codebase> app = std::make_unique<Codebase>(2);
    app->fix_bug(2);
    std::cout << "bugs left: " << app->bugs() << std::endl;
    app->report();
    return 0;
}
`, 'bugs left: 0\n[UU] shipping at 100% confidence', ['unique_ptr', 'make_unique', '->']),
      quiz('Quiz 8: Pointers and memory', q.m8, { time: 360 }),
    ]),
    // ---------------------------------------------------------------- 9
    module('Exceptions: hope and cope', 'Signalling errors with throw, catching them with try/catch, standard exceptions and your own.', [
      lec('Lecture 16: throw, try, catch', `An **exception** is how a function says "something went wrong, I can't continue". You **throw** it, and someone up the call chain **catches** it.

The header renames {{try}} to {{hope}} and {{catch}} to {{cope}} (they are just {{#define}} macros) and gives you the default exception:

~~~
hope {
    no_show();             // throws NoShow
} cope (const NoShow& e) {
    std::cout << e.what(); // "Prof. Later did not show up"
}
~~~

- When something throws, C++ **leaves every function on the way up** until it finds a matching catch. Local objects are destroyed properly on the way (this is called **stack unwinding**).
- If nothing catches it, the program ends.
- Catch by **const reference**.
- {{NoShow}} inherits from {{std::runtime_error}}, so {{e.what()}} gives the message, and {{cope (const std::exception& e)}} catches it too.

In real code you write plain {{try}} and {{catch}}. They do exactly the same thing, and your code reviewers will thank you.`),
      diagram('Diagram: an exception travelling up', UNWIND),
      lec('Lecture 17: Standard exceptions and your own', `From {{<stdexcept>}}:

- {{std::invalid_argument}}: a bad input value ("-3 patience").
- {{std::out_of_range}}: an index or value outside the allowed range ({{vector.at}} throws it).
- {{std::runtime_error}}: something went wrong while running.

~~~
int patience(int n) {
    if (n < 0) throw std::invalid_argument("negative patience is not a thing");
    return n;
}
~~~

You can catch several kinds, most specific first:

~~~
try { ... }
catch (const std::invalid_argument& e) { ... }
catch (const std::exception& e)        { ... }   // anything else standard
~~~

Use exceptions for things that **should not happen** in normal use. For normal "no" answers (like Prof. Later not coming), a return value is enough.`),
      code('Exercise 14: Cancel the lecture', `Write {{void go_to_lecture()}} that calls {{no_show()}}. In main, call it inside {{hope}}, catch the {{NoShow}} with {{cope}}, and print {{cancelled: }} followed by {{e.what()}}. Then get an {{eta()}} and print {{still N minutes away, arrived: B}}.

Expected output:

~~~
cancelled: Prof. Later did not show up
still 5 minutes away, arrived: 0
~~~`, `${HDR}
void go_to_lecture() {
    // ...
}

int main() {

    return 0;
}
`, `${HDR}
void go_to_lecture() {
    no_show();
}

int main() {
    hope {
        go_to_lecture();
    } cope (const NoShow& e) {
        std::cout << "cancelled: " << e.what() << std::endl;
    }
    Eta t = eta();
    std::cout << "still " << t.minutes_away << " minutes away, arrived: " << t.arrived << std::endl;
    return 0;
}
`, 'cancelled: Prof. Later did not show up\nstill 5 minutes away, arrived: 0', ['hope', 'cope', 'NoShow', 'eta()']),
      code('Exercise 15: Reject negative patience', `Write {{Patience make_patience(int n)}} that throws {{std::invalid_argument("negative patience is not a thing")}} when {{n < 0}}, and otherwise returns {{Patience(n)}}.

In main, try {{make_patience(4)}} and print its count, then try {{make_patience(-3)}} and, when it throws, print {{error: }} and the message.

Expected output:

~~~
patience: 4
error: negative patience is not a thing
~~~`, `${HDR}
// write make_patience here

int main() {

    return 0;
}
`, `${HDR}
Patience make_patience(int n) {
    if (n < 0) throw std::invalid_argument("negative patience is not a thing");
    return Patience(n);
}

int main() {
    try {
        Patience a = make_patience(4);
        std::cout << "patience: " << a.count() << std::endl;
        Patience b = make_patience(-3);
        std::cout << "patience: " << b.count() << std::endl;
    } catch (const std::invalid_argument& e) {
        std::cout << "error: " << e.what() << std::endl;
    }
    return 0;
}
`, 'patience: 4\nerror: negative patience is not a thing', ['throw', 'invalid_argument', 'catch']),
      quiz('Quiz 9: Exceptions', q.m9, { time: 300 }),
    ], { surprise: { type: 'moved7pm', text: 'ADVISOR-9000 moved this week\'s module to 7:00 PM. Dr. Nullptr filed a bug report. ADVISOR-9000 left it on read.' } }),
    // ---------------------------------------------------------------- 10
    module('The standard library and the final project', 'std::map, std::sort and auto, then one program that uses everything.', [
      lec('Lecture 18: std::map, std::sort and auto', `**std::map** stores key → value pairs, sorted by key. {{#include <map>}}:

~~~
std::map<std::string, int> missed;
missed["Later"] += 3;         // a missing key starts at 0
missed["Gary"] += 1;
for (const auto& [name, times] : missed) {
    std::cout << name << ": " << times << std::endl;
}
~~~

{{const auto& [name, times]}} is a C++17 **structured binding**: it unpacks each pair.

**std::sort** from {{<algorithm>}} sorts a range:

~~~
std::vector<std::string> list = excuses();
std::sort(list.begin(), list.end());   // alphabetical
~~~

Capital letters and digits sort before lowercase ones, because sorting compares character codes.

**auto** lets the compiler work out the type: {{auto list = excuses();}}. Handy, but do not use it where the type helps the reader.`),
      slides('Slides: planning the final project', [
        ['1. The goal', 'A tiny "no-show tracker": record who missed their own office hours, then find the worst offender.'],
        ['2. The data', 'A **std::map<std::string, int>** of name → times missed. A **std::vector** of session names.'],
        ['3. The rules', 'A function that records a no-show. It throws **std::invalid_argument** for an empty name.'],
        ['4. The report', 'Loop over the map, print each name and count, then announce() the person who missed the most.'],
        ['5. Test it', 'Feed it a wrong input on purpose and check that your catch handles it. Compile with -Wall and fix every warning.'],
      ]),
      code('Exercise 16 (final project): The no-show tracker', `Add {{#include <map>}}. Write {{void record(std::map<std::string, int>& missed, const std::string& name)}} that throws {{std::invalid_argument("empty name")}} if {{name}} is empty, and otherwise adds 1 to that name.

In main, inside a try block, record: Later, Later, Gary, Later, and then an empty name "". Catch the exception and print {{skipped: empty name}}.

Then print every entry as {{Name: N}} (the map keeps them in alphabetical order), and finally {{announce}} the text {{top no-show: Later}} by finding the biggest count with a loop.

Expected output:

~~~
skipped: empty name
Gary: 1
Later: 3
[UU] top no-show: Later
~~~`, `#include <map>
${HDR}
// write record() here

int main() {
    std::map<std::string, int> missed;

    return 0;
}
`, `#include <map>
${HDR}
void record(std::map<std::string, int>& missed, const std::string& name) {
    if (name.empty()) throw std::invalid_argument("empty name");
    missed[name]++;
}

int main() {
    std::map<std::string, int> missed;
    try {
        record(missed, "Later");
        record(missed, "Later");
        record(missed, "Gary");
        record(missed, "Later");
        record(missed, "");
    } catch (const std::invalid_argument& e) {
        std::cout << "skipped: " << e.what() << std::endl;
    }
    std::string top;
    int most = -1;
    for (const auto& [name, times] : missed) {
        std::cout << name << ": " << times << std::endl;
        if (times > most) { most = times; top = name; }
    }
    announce("top no-show: " + top);
    return 0;
}
`, 'skipped: empty name\nGary: 1\nLater: 3\n[UU] top no-show: Later', ['std::map', 'throw', 'catch', 'announce']),
      assign('Reflection: one bug you fixed', `Pick one exercise where your code did not work the first time. Write:

- what you expected and what happened instead,
- the error message (or wrong output) you got,
- what the actual cause was,
- and what you will check first next time.`, { min: 50, keywords: ['error', 'expected', 'output', 'fix', 'compile', 'because'] }),
      forum('Forum: share your cleanest solution', 'Post the solution you are proudest of. Explain one choice you made (a const reference, a range-for, a smart pointer). Prof. Later says he will reply in five minutes. TA Fixwell will actually reply.'),
      quiz('Quiz 10: The standard library', q.m10, { time: 300 }),
    ]),
  ],
  midterm: exam('CPP 210 Midterm: Modules 1–5', [
    q.m1[0], q.m1[2], q.m1[4], q.m2[0], q.m2[1], q.m2[2], q.m2[6], q.m3[0], q.m3[1], q.m4[0], q.m4[2], q.m5[0], q.m5[1],
    out('What does this print?', C`int n = 17;
std::cout << n / 5 << " " << n % 5;`, '3 2', '17 = 3 × 5 + 2.'),
    mcq('Which loop is guaranteed to run its body at least once?', ['for', 'while', 'do-while', 'range-based for'], 2),
  ], { time: 1200, tries: 2, after: 5 }),
  final: exam('CPP 210 Final Exam', [
    q.m2[4], q.m3[2], q.m4[3], q.m5[2], q.m5[5], q.m6[0], q.m6[2], q.m6[3], q.m7[0], q.m7[3], q.m8[1], q.m8[2], q.m8[3], q.m8[5], q.m9[1], q.m9[3], q.m10[0], q.m10[1],
    mcq('Given Codebase* p = new Codebase(3); how do you call fix_bug?', ['p.fix_bug()', 'p->fix_bug()', '*p->fix_bug()', '&p.fix_bug()'], 1, 'p->fix_bug(), the same as (*p).fix_bug().'),
    order('Order these to safely use a heap object by hand.', ['Codebase* c = new Codebase(2);', 'c->fix_bug();', 'delete c;', 'c = nullptr;']),
  ], { time: 1800, tries: 2 }),
};
