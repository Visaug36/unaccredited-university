// ASM 220: Assembly Language, as Remembered by a Retired Robot (R-220 "Registra")
// Real skill: RISC-V (RV32I + M) assembly. Registers, arithmetic and immediates, two's complement,
// shifts and masks, loads and stores, branches and loops, functions and the stack, arrays and strings,
// system calls. Registra's lectures are deliberately wrong ("firmware from 1987"); every one carries a
// "Correction by TA Fixwell" (field: fix) with the real thing, and Fixwell's notes after each lecture are fully correct.
// The labs run on the in-page RISC-V simulator (src/engine/labs/rv.js).
import { mcq, tf, fill, match, order, out, lec, read, video, anim, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const A = String.raw; // assembly source, so "\n" inside .asciz stays a backslash-n

// ---------- diagrams ----------
const svg = (vb, inner) => `<svg viewBox="${vb}" role="img"><defs><marker id="asa" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>${inner}</svg>`;
const box = (x, y, w, h, t, s, c = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="an-box an-c${c}"/><text x="${x + w / 2}" y="${y + h / 2 - (s ? 4 : -5)}" text-anchor="middle" class="an-t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="an-s">${s}</text>` : ''}`;
const arr = (d) => `<path d="${d}" class="an-arrow" marker-end="url(#asa)"/>`;

const CYCLE = svg('0 0 620 210', `
  ${box(30, 70, 140, 60, 'Fetch', 'read the instruction at pc', 0)}
  ${box(240, 70, 140, 60, 'Decode', 'which op, which registers', 1)}
  ${box(450, 70, 140, 60, 'Execute', 'ALU, memory or branch', 2)}
  ${arr('M170 100 H236')}${arr('M380 100 H446')}${arr('M520 130 C 520 190, 100 190, 100 134')}
  <text x="310" y="185" text-anchor="middle" class="an-s">pc = pc + 4 (or the branch target), then again. Forever.</text>
  <text x="310" y="40" text-anchor="middle" class="an-t">What every CPU does, billions of times a second</text>`);

const MEMORY = svg('0 0 640 200', `
  <text x="20" y="24" class="an-s">.data   scores: .word 0x12345678, 7</text>
  ${['78', '56', '34', '12', '07', '00', '00', '00'].map((b, i) => `<rect x="${20 + i * 75}" y="50" width="68" height="44" class="an-box an-c${i < 4 ? 0 : 1}"/><text x="${54 + i * 75}" y="77" text-anchor="middle" class="an-t">${b}</text><text x="${54 + i * 75}" y="112" text-anchor="middle" class="an-s">+${i}</text>`).join('')}
  <text x="160" y="140" text-anchor="middle" class="an-s">word 0 = 0x12345678 (lowest byte first)</text>
  <text x="460" y="140" text-anchor="middle" class="an-s">word 1 = 7, at scores + 4</text>
  <text x="320" y="180" text-anchor="middle" class="an-s">la t0, scores   →   lw a0, 4(t0) reads 7   ·   lbu a1, 0(t0) reads 0x78</text>`);

const FRAME = svg('0 0 560 260', `
  <text x="140" y="20" text-anchor="middle" class="an-t">The stack (grows DOWN)</text>
  ${box(40, 30, 200, 40, 'caller\'s stuff', '', 4)}
  ${box(40, 74, 200, 40, 'saved ra', 'sw ra, 12(sp)', 1)}
  ${box(40, 118, 200, 40, 'saved s0', 'sw s0, 8(sp)', 2)}
  ${box(40, 162, 200, 40, 'locals', '', 0)}
  <text x="250" y="210" class="an-s">← sp after addi sp, sp, -16</text>
  <text x="250" y="70" class="an-s">← sp before the call</text>
  <text x="300" y="110" class="an-s">Prologue: addi sp, sp, -16 · save ra and s-registers</text>
  <text x="300" y="135" class="an-s">Body: do the work, call others</text>
  <text x="300" y="160" class="an-s">Epilogue: restore, addi sp, sp, 16 · ret</text>
  <text x="280" y="245" text-anchor="middle" class="an-s">Whatever you take from the stack, give back. The stack keeps receipts.</text>`);

const TWOS = svg('0 0 600 170', `
  <text x="20" y="24" class="an-t">Two's complement, 8-bit example</text>
  ${[['5', '0000 0101'], ['flip the bits', '1111 1010'], ['add 1', '1111 1011'], ['= −5', '0xFB']].map(([a, b], i) => `${box(20 + i * 145, 40, 135, 60, a, b, i)}`).join('')}
  <text x="300" y="130" text-anchor="middle" class="an-s">−1 is all ones: 0xFF in 8 bits, 0xFFFFFFFF in 32 bits.</text>
  <text x="300" y="152" text-anchor="middle" class="an-s">The top bit is the sign. 32-bit range: −2 147 483 648 to 2 147 483 647.</text>`);

// ---------- question bank ----------
const q = {
  m1: [
    mcq('Which register is always zero in RISC-V?', ['x0', 'x1', 'x31', 'The one Registra retired'], 0, 'x0 (also called zero) is hard-wired to 0. Writes to it are ignored.'),
    mcq('How many integer registers does RV32I have?', ['8', '16', '32', '64'], 2, 'x0 to x31. In RV32 each one holds 32 bits.'),
    match('Match the register name to its job.', [['ra', 'return address'], ['sp', 'stack pointer'], ['a0', 'first argument and return value'], ['t0', 'temporary'], ['s0', 'saved register']]),
    tf('The program counter (pc) holds the address of the instruction being run.', true),
    order('Put the CPU cycle in order.', ['Fetch the instruction at pc', 'Decode it', 'Execute it', 'Move pc to the next instruction']),
    mcq('RISC-V is a load/store architecture. That means…', ['Arithmetic works only on registers; memory is reached with loads and stores', 'Every instruction can read memory', 'It can only load, never store', 'It stores registers on a USB stick'], 0),
  ],
  m2: [
    mcq('In **add t2, t0, t1**, which register gets the result?', ['t0', 't1', 't2', 'Registra\'s backup tape'], 2, 'The destination comes first: t2 = t0 + t1.'),
    mcq('Which instruction puts the constant 5 into t0?', ['add t0, 5', 'addi t0, zero, 5', 'mov 5, t0', 'lw t0, 5'], 1, 'addi t0, zero, 5 (or the pseudo-instruction li t0, 5).'),
    fill('What is the largest value an addi immediate can hold? (number)', ['2047'], 'The immediate is 12 bits, signed: −2048 to 2047.'),
    tf('RISC-V has a subi instruction.', false, 'There is no subi. Use addi with a negative immediate: addi t0, t0, -3.'),
    mcq('**mv a0, t1** is really…', ['addi a0, t1, 0', 'add a0, a0, t1', 'lw a0, 0(t1)', 'xor a0, a0, a0'], 0, 'mv is a pseudo-instruction for addi rd, rs, 0.'),
    out('What is in a0 after this? (decimal)', A`li t0, 7
li t1, 2
div a0, t0, t1`, '3', 'Integer division rounds toward zero. (div and rem come from the M extension.)'),
  ],
  m3: [
    mcq('In 32-bit two\'s complement, −1 is…', ['0x80000001', '0xFFFFFFFF', '0x00000001 with a minus flag', '0x7FFFFFFF'], 1, 'All 32 bits set to 1.'),
    fill('Write 0x1F in decimal.', ['31'], '1 × 16 + 15 = 31.'),
    out('What is in a0 after this? (decimal)', A`li t0, 5
slli a0, t0, 3`, '40', 'Shifting left by 3 multiplies by 2³ = 8.'),
    out('What is in a0 after this? (hex, like 0x78)', A`li t0, 0x12345678
andi a0, t0, 0xFF`, '0x78', 'andi with 0xFF keeps only the lowest byte.', { answers: ['0x78', '0x00000078', '120'] }),
    mcq('li t0, -20 then **srai** a0, t0, 2 gives…', ['-5', '5', 'A huge positive number', '-80'], 0, 'srai shifts and keeps the sign bit, so it divides negative numbers correctly (rounding down).'),
    tf('When an add overflows, RISC-V raises an error by default.', false, 'It wraps around silently. If you need to detect overflow, you check for it yourself.'),
  ],
  m4: [
    mcq('What does **lw** do?', ['Lose word', 'Load a 4-byte word from memory into a register', 'Light weight', 'Lock Wi-Fi'], 1),
    mcq('**sw t1, 8(t0)** means…', ['t1 = memory[t0 + 8]', 'memory[t0 + 8] = t1', 'memory[t1 + 8] = t0', 't0 = t1 + 8'], 1, 'For stores, the value register comes first and the address goes in the brackets.'),
    mcq('An array of words starts at address A. Where is element [3]?', ['A + 3', 'A + 12', 'A + 4', 'A × 3'], 1, 'Each word is 4 bytes, so element i is at A + 4i.'),
    tf('RISC-V is little-endian: the lowest byte of a word is stored at the lowest address.', true),
    mcq('A byte in memory is 0xFF. **lb** gives −1. What does **lbu** give?', ['−1', '255', '0', '0xFFFFFFFF'], 1, 'lbu fills the upper bits with zeros (unsigned); lb copies the sign bit.'),
    fill('Which pseudo-instruction loads the address of a label into a register? (one word)', ['la'], 'la t0, scores'),
  ],
  m5: [
    mcq('**bne t0, zero, loop** jumps when…', ['t0 equals 0', 't0 is not 0', 'The printer is out of paper', 'Never'], 1, 'bne = branch if not equal.'),
    order('Order the pieces of a counting loop (i from 0 to 9).', ['li t0, 0', 'loop: (the body)', 'addi t0, t0, 1', 'li t1, 10 / blt t0, t1, loop']),
    mcq('Which is the unconditional jump?', ['beq', 'j', 'bge', 'slt'], 1, 'j label is a pseudo-instruction for jal zero, label.'),
    tf('bgt a, b, label is a pseudo-instruction for blt b, a, label.', true, 'a > b is the same as b < a.'),
    mcq('C: if (x < 10) { … }. The usual assembly branches…', ['when x < 10, into the body', 'when x >= 10, around the body', 'always', 'never'], 1, 'Compilers branch on the opposite condition to skip the body.'),
  ],
  m6: [
    mcq('What does **jal ra, func** (or call func) save?', ['The function\'s result', 'The return address in ra', 'All registers', 'Nothing'], 1),
    mcq('**ret** is really…', ['jalr zero, 0(ra)', 'j main', 'ecall', 'lw ra, 0(sp)'], 0),
    match('Who must keep these registers safe across a call?', [['s0–s11', 'the called function (callee)'], ['t0–t6', 'the caller, if it needs them later'], ['a0', 'holds the return value'], ['sp', 'must be back where it was']]),
    mcq('Why must a function that calls another function save ra first?', ['Because the inner call overwrites ra', 'Because ra is read-only', 'It doesn\'t need to', 'Because sp says so'], 0),
    tf('The stack grows toward lower addresses, so you make room with addi sp, sp, -16.', true),
  ],
  m7: [
    mcq('A string in memory ends with…', ['A newline', 'A byte with value 0', 'The word END', 'Nothing'], 1, 'C-style strings are null-terminated.'),
    fill('ASCII code of \'A\'? (number)', ['65'], '\'A\' = 65, \'a\' = 97. The difference is 32.'),
    mcq('Index t1 into a word array at t0. Which pair gives the address?', ['add t2, t0, t1', 'slli t2, t1, 2 then add t2, t0, t2', 'mul t2, t0, t1', 'lw t2, t1(t0)'], 1, 'Multiply the index by 4 (shift left 2), then add the base.'),
    tf('Arrays in assembly start at index 1.', false, 'They start at 0: the first element is at the base address itself.'),
  ],
  m8: [
    mcq('In RARS, which register picks the ecall service?', ['a0', 'a7', 't0', 'ra'], 1, 'a7 holds the service number; a0 usually holds the argument.'),
    match('Match the RARS ecall service number.', [['1', 'print integer in a0'], ['4', 'print string at a0'], ['11', 'print character in a0'], ['10', 'exit']]),
    tf('Venus (the CS61C web simulator) uses the same ecall numbers in the same registers as RARS.', false, 'Venus puts the service number in a0 and the argument in a1. Always check your simulator.'),
    mcq('Best way to see what assembly a C line becomes?', ['Ask Registra\'s 1987 firmware', 'Compile it with a RISC-V compiler on Compiler Explorer', 'Guess', 'Read Registra\'s lecture'], 1),
  ],
};

export default {
  code: 'ASM 220',
  slug: 'asm220',
  title: 'Assembly Language, as Remembered by a Retired Robot',
  instructor: 'registra',
  credits: 3,
  kind: 'bad',
  category: 'Faculty of Legacy Hardware',
  banner: 'linear-gradient(135deg,#1B1F2A,#7FB685)',
  description: 'A real RISC-V assembly course taught by R-220 "Registra", a grumpy retired robot who thinks only in RISC-V and calls everyone else "high-level". Her firmware was last updated in 1987, so some of her lectures are confidently wrong. Every lecture has a "Correction by TA Fixwell", Fixwell\'s own notes follow it, and the labs run real RISC-V code in a simulator in your browser. You will learn the real thing. Registra will file a complaint.',
  skill: 'Read and write RISC-V (RV32I) assembly: registers, arithmetic and immediates, two\'s complement, shifts and masks, loads and stores, branches and loops, functions and the stack, arrays and strings, and system calls.',
  rejection: 'Enrollment failed: Registra stored your application in register x0. (x0 is always zero, so it is gone.)',
  announcements: [
    { by: 'registra', title: 'Course material', body: 'All lectures are ready. I loaded them from my firmware, which was last updated in 1987. It has never been wrong. Please stop asking about that, high-level beings.' },
    { by: 'fixwell', title: 'Please read my corrections', body: 'Every lecture by Registra has a "Correction by TA Fixwell", and my notes come right after it. Read those. Not the lecture. Please.\n\nThe labs use a RISC-V simulator in the page, with RARS-style system calls. To practise at home, RARS (free, Java) behaves the same way.' },
    { by: 'registra', title: 'Exam results', body: 'I took my own exam to test it. I failed it. The exam is too hard. I will not change it. BEEP.' },
    { by: 'fixwell', title: 'About the exams', body: 'Registra wrote the weekly "answer key" quizzes. I wrote the midterm and the final, and they are graded with the correct answers. You are welcome.' },
  ],
  participants: ['registra', 'fixwell', 'nullptr'],
  gradeFlavor: { letter: 'A (Fixwell-certified)', comment: 'You scored higher than the professor on her own exam. Registra has filed a complaint with the year 1987.' },
  badges: [
    badge('asm-x0', '0️⃣', 'Hard-Wired Zero', 'Finished Module 1. You now know nothing can change x0, not even a grumpy robot.', 'module:1'),
    badge('asm-loop', '🔁', 'Loop de Loop', 'Submitted the branches and loops lab.', 'lab:asm220-m5-5'),
    badge('asm-stack', '🥞', 'Stack Returner', 'Perfect score on the functions and stack quiz.', 'perfect:asm220-m6-6'),
    badge('asm-fixwell', '🔧', 'Newer Than 1987', 'Passed ASM 220. Your firmware is now more recent than the professor\'s.', 'finish'),
  ],
  modules: [
    // ---------------------------------------------------------------- 1
    module('Registers and what a CPU does', 'The fetch-decode-execute cycle, the 32 registers and their names.', [
      lec('Lecture 1: What is a register (by R-220 Registra)', 'A register is where the Registrar\'s Office keeps your grades. The CPU visits it when it feels nostalgic. RISC-V has 32 registers called {{r1}} to {{r32}}, and register {{x0}} holds whatever you put in it last.', {
        fix: 'Correction by TA Fixwell: a register is a tiny, very fast storage slot **inside the CPU**, not an office (and the Registrar\'s Office is closed anyway). RISC-V has 32 integer registers named **x0 to x31**. x0 is **hard-wired to zero**: writing to it does nothing, reading it always gives 0.',
      }),
      read('TA Fixwell\'s notes: registers, pc and the CPU cycle', `A CPU does one thing over and over: **fetch** the instruction at the address in the **program counter (pc)**, **decode** it, **execute** it, and move pc to the next instruction (pc + 4, because every RV32I instruction is 4 bytes), unless it was a jump or a branch.

**Registers** are where the work happens. In RV32I there are 32 of them, each 32 bits. Each has a number (x0–x31) and an **ABI name** that says what it is used for:

- {{zero}} (x0): always 0
- {{ra}} (x1): return address
- {{sp}} (x2): stack pointer
- {{gp}} (x3), {{tp}} (x4): global and thread pointers (leave them alone)
- {{t0}}–{{t6}}: temporaries
- {{s0}}–{{s11}}: saved registers (s0 is also {{fp}}, the frame pointer)
- {{a0}}–{{a7}}: function arguments; a0 (and a1) also return the result

RISC-V is a **load/store** architecture: arithmetic only works on registers. To use a value in memory you **load** it into a register first, and **store** it back afterwards.

The base instruction set is **RV32I**. Extensions add more: **M** adds multiply and divide, **F/D** floating point, **C** compressed 2-byte instructions.`),
      diagram('Diagram: the CPU cycle', CYCLE),
      anim('Interactive: watch registers change', 'registers', 'Press Step. Each instruction changes one register. x0 never changes.'),
      video('Video: RISC-V assembly #1, course intro and registers', 'VEQL5bJeWB0', 'The register file and what each register is for.'),
      quiz('Quiz 1: Registers', q.m1, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 2
    module('Arithmetic and immediates', 'add, sub, addi, the 12-bit immediate, li, mv, and multiply and divide.', [
      lec('Lecture 2: Your first instruction (by R-220 Registra)', A`To add two numbers, write:

~~~
add 5, 3, x1    # puts 8 in x1
~~~

The numbers go first and the answer goes last. To subtract, use {{subi}}. This is how it worked in 1987.`, {
        fix: A`Correction by TA Fixwell: the **destination register comes first**, and add only works on registers. Load constants with addi first:

~~~
addi t0, zero, 5    # t0 = 5
addi t1, zero, 3    # t1 = 3
add  t2, t0, t1     # t2 = 8
~~~

There is **no subi**. Use addi with a negative number: {{addi t0, t0, -3}}.`,
      }),
      read('TA Fixwell\'s notes: the arithmetic instructions', A`Almost every RISC-V arithmetic instruction looks like {{op rd, rs1, rs2}}: **destination first**, then the two sources.

~~~
add  t2, t0, t1     # t2 = t0 + t1
sub  t2, t0, t1     # t2 = t0 - t1
addi t0, t0, 10     # t0 = t0 + 10   (i = immediate, a constant)
~~~

- An **immediate** is a constant stored inside the instruction. For addi it is **12 bits, signed**: −2048 to 2047.
- Bigger constants need two instructions: {{lui}} loads the upper 20 bits, then addi adds the rest. You do not have to work that out: the **pseudo-instruction** {{li t0, 100000}} makes the assembler do it.
- Other handy pseudo-instructions: {{mv a0, t1}} (= addi a0, t1, 0), {{neg}}, {{not}}, {{nop}} (= addi x0, x0, 0).
- The **M extension** adds {{mul}}, {{div}}, {{rem}}. Division rounds toward zero. RISC-V does **not** trap on division by zero: div gives −1 and rem gives the dividend, so check the divisor yourself.

Writing to x0 is allowed and silently does nothing. That is how {{nop}} works.`),
      video('Video: CS61C, RISC-V add and sub', '-Vv4UaG9o9k', 'Berkeley CS61C: the first arithmetic instructions.'),
      video('Video: CS61C, RISC-V immediates', 'vGIEgP2ZZP8', 'Why immediates are 12 bits and how addi works.'),
      lab('Lab 1: Fix Registra\'s arithmetic', 'rv', { tasks: [
        { title: '5 + 3', text: 'Put 5 in t0 and 3 in t1 with addi, then add them into t2. Press Run.', starter: A`# t2 = 5 + 3
addi t0, zero, 5
`, expect: { regs: { t2: 8 } }, hint: 'add t2, t0, t1 — destination first.', solution: 'addi t0, zero, 5\naddi t1, zero, 3\nadd t2, t0, t1' },
        { title: 'Registra\'s line', text: 'Registra wrote "add 10, x0, x5" to put 10 in x5 (which is t0). Run it to see the assembler error, then fix it.', starter: A`add 10, x0, x5
`, expect: { regs: { t0: 10 } }, hint: 'addi x5, x0, 10 (or li t0, 10).', solution: 'addi x5, x0, 10' },
        { title: 'The $50 split', text: 'Three students share a $50 textbook voucher. Compute a0 = 50 / 3 (each share) and a1 = 50 % 3 (the leftover). Use li, div and rem.', starter: A`li t0, 50
li t1, 3
`, expect: { regs: { a0: 16, a1: 2 } }, hint: 'div a0, t0, t1 and rem a1, t0, t1.', solution: 'li t0, 50\nli t1, 3\ndiv a0, t0, t1\nrem a1, t0, t1' },
        { title: 'Too big for addi', text: 'Put 5000 in a2. Try addi a2, zero, 5000 first and read the error. Then do it properly.', starter: A`addi a2, zero, 5000
`, expect: { regs: { a2: 5000 } }, hint: 'li a2, 5000 (the assembler builds it from lui + addi).', solution: 'li a2, 5000' },
      ] }, 'Run real RISC-V in your browser. Fix each task until it says Correct.'),
      quiz('Quiz 2: Arithmetic', q.m2, { time: 300 }),
    ], { surprise: { type: 'pop', text: 'Registra wrote a pop quiz with her own answer key. TA Fixwell checked it. It went badly for Registra.', quiz: quiz('Pop quiz: Registra\'s answer key', [
      mcq('In add t2, t0, t1, which register gets the result?', ['t0', 't1', 't2', 'None'], 2, 'Destination first.', { key: 0, fix: '**t2.** The destination is always the first operand. Registra\'s key says t0 because "in 1987 the first one was the most important".' }),
      mcq('Which register is always 0?', ['x0', 'x1', 'sp', 'ra'], 0, 'x0 is hard-wired to zero.', { key: 1, fix: '**x0.** x1 is ra, the return address. Registra says x0 "retired" and moved to x1, like she did. It did not.' }),
      mcq('addi t0, t0, -1 does…', ['t0 = t0 − 1', 't0 = −1', 'Nothing', 'An error'], 0, 'Adding −1 subtracts one.'),
    ], { time: 120, tries: 1, badKey: true }) } }),
    // ---------------------------------------------------------------- 3
    module('Binary, hex, two\'s complement and bit tricks', 'How numbers really look in a register, negative numbers, and logic and shift instructions.', [
      lec('Lecture 3: Negative numbers (by R-220 Registra)', 'Negative numbers have a minus sign bit at the front, so −1 is {{1000 0000 … 0001}}. Hex is a font for numbers, popular in 1987. To multiply by 8 you need {{mul}}, there is no other way.', {
        fix: 'Correction by TA Fixwell: RISC-V uses **two\'s complement**. To negate, **flip every bit and add 1**. So −1 is **all ones** (0xFFFFFFFF). Hex is base 16, where each digit is exactly 4 bits. And multiplying by 8 is just a **shift left by 3** ({{slli}}), which is cheaper than mul.',
      }),
      read('TA Fixwell\'s notes: bits, hex and two\'s complement', A`**Binary and hex.** A register holds 32 bits. Writing them all is painful, so we use **hexadecimal**: one hex digit = 4 bits. 0x1F = 0001 1111 = 31. 0xFF = 255. 0x10 = 16.

**Two's complement.** The top bit is the sign. To get −x: invert every bit, then add 1. In 32 bits the range is −2 147 483 648 to 2 147 483 647. The same add instruction works for signed and unsigned numbers, which is why everyone uses it.

**Overflow** wraps around: 0x7FFFFFFF + 1 becomes the most negative number. RISC-V does not stop you; you check yourself if it matters.

**Logic instructions** work bit by bit:

- {{and / andi}}: keep only some bits (a **mask**). {{andi a0, t0, 0xFF}} keeps the lowest byte.
- {{or / ori}}: set bits. {{xor / xori}}: flip bits. {{xori a0, t0, -1}} flips all of them (that is {{not}}).

**Shifts:**

- {{slli a0, t0, 3}}: shift left 3 = multiply by 8.
- {{srli}}: shift right, filling with zeros (unsigned divide by 2ⁿ).
- {{srai}}: shift right, copying the sign bit (signed divide by 2ⁿ, rounding down).

{{slt a0, t0, t1}} sets a0 to 1 if t0 < t1 (signed), else 0. {{sltu}} does the same for unsigned.`),
      diagram('Diagram: negating a number', TWOS),
      video('Video: Two\'s complement, explained', 'TYuACk3d3n8', 'Why flipping the bits and adding one gives a negative number.'),
      lab('Lab 2: Bit tricks', 'rv', { tasks: [
        { title: 'Multiply without mul', text: 't0 holds 5. Put t0 × 8 in a0 using a shift.', starter: A`li t0, 5
`, expect: { regs: { a0: 40 } }, hint: 'slli a0, t0, 3', solution: 'li t0, 5\nslli a0, t0, 3' },
        { title: 'Grab the low byte', text: 't0 holds 0x12345678. Put just its lowest byte (0x78) in a0 with a mask.', starter: A`li t0, 0x12345678
`, expect: { regs: { a0: 0x78 } }, hint: 'andi a0, t0, 0xFF', solution: 'li t0, 0x12345678\nandi a0, t0, 0xFF' },
        { title: 'Signed versus unsigned', text: 't0 holds −20. Put t0 / 4 in a1 with the shift that keeps the sign, and the unsigned shift result in a2. Turn on "hex" to see why a2 is huge.', starter: A`li t0, -20
`, expect: { regs: { a1: -5, a2: 0x3FFFFFFB } }, hint: 'srai a1, t0, 2 and srli a2, t0, 2', solution: 'li t0, -20\nsrai a1, t0, 2\nsrli a2, t0, 2' },
        { title: 'Negate it', text: 't0 holds 42. Put −42 in a0 using only xori and addi (flip, then add 1).', starter: A`li t0, 42
`, expect: { regs: { a0: -42 } }, hint: 'xori a0, t0, -1 then addi a0, a0, 1', solution: 'li t0, 42\nxori a0, t0, -1\naddi a0, a0, 1' },
      ] }),
      quiz('Quiz 3: Numbers and bits', q.m3, { time: 360 }),
    ]),
    // ---------------------------------------------------------------- 4
    module('Memory: loads and stores', '.data, labels, lw and sw, bytes and words, little-endian and alignment.', [
      lec('Lecture 4: Load and store (by R-220 Registra)', '{{lw}} means "lose word" and deletes a value from memory. {{sw}} means "swap word" and exchanges two memory cells when they look bored. Memory is numbered by words, so address 1 is the second word. My firmware is very sure about this.', {
        fix: A`Correction by TA Fixwell: **lw = load word** (memory → register), **sw = store word** (register → memory). Nothing is deleted. Memory is numbered by **bytes**, and a word is 4 bytes, so the second word is at **address + 4**.

~~~
lw t0, 8(sp)    # t0 = the word at sp + 8
sw t0, 12(sp)   # the word at sp + 12 = t0
~~~`,
      }),
      read('TA Fixwell\'s notes: memory', A`Memory is a huge row of **bytes**, each with an address. A **word** is 4 bytes.

~~~
.data
scores:   .word 50, 20, 5     # three words, at scores, scores+4, scores+8
msg:    .asciz "owl"         # 'o' 'w' 'l' 0
.text
la   t0, scores               # t0 = address of scores
lw   a0, 4(t0)              # a0 = 20
sw   a0, 8(t0)              # third word becomes 20
~~~

- The number before the brackets is a **byte offset** from the base register (12 bits signed).
- For **stores**, the value comes first and the address is in the brackets: {{sw value, offset(base)}}.
- **Bytes and halves:** {{lb}}/{{sb}} (1 byte), {{lh}}/{{sh}} (2 bytes). {{lb}} copies the sign bit into the upper bits; {{lbu}} fills them with zeros.
- **Little-endian:** the lowest byte of a word sits at the lowest address. 0x12345678 is stored as 78 56 34 12.
- **Alignment:** words live at addresses divisible by 4. Simulators like RARS (and this one) refuse a misaligned lw.
- {{.data}} is where variables go, {{.text}} is where code goes.`),
      diagram('Diagram: words and bytes in memory', MEMORY),
      video('Video: CS61C, RISC-V lw and sw', 'Vo2WL9acC5M', 'Data transfer instructions and memory addresses.'),
      lab('Lab 3: Moving scores around', 'rv', { tasks: [
        { title: 'Read one item', text: 'Load the third word of scores (index 2) into a0.', starter: A`.data
scores: .word 4, 8, 15, 16
.text
la t0, scores
`, expect: { regs: { a0: 15 } }, hint: 'Index 2 is 8 bytes in: lw a0, 8(t0)', solution: '.data\nscores: .word 4, 8, 15, 16\n.text\nla t0, scores\nlw a0, 8(t0)' },
        { title: 'Swap', text: 'Swap the first two words in memory, so scores becomes 8, 4, 15, 16.', starter: A`.data
scores: .word 4, 8, 15, 16
.text
la t0, scores
`, expect: { mem: [['scores', 8], ['scores+4', 4], ['scores+8', 15]] }, hint: 'lw both into t1 and t2, then sw them back the other way round.', solution: '.data\nscores: .word 4, 8, 15, 16\n.text\nla t0, scores\nlw t1, 0(t0)\nlw t2, 4(t0)\nsw t2, 0(t0)\nsw t1, 4(t0)' },
        { title: 'Little-endian', text: 'scores holds 0x12345678. Load just the byte at scores + 1 into a0 (unsigned).', starter: A`.data
scores: .word 0x12345678
.text
la t0, scores
`, expect: { regs: { a0: 0x56 } }, hint: 'Bytes are stored 78 56 34 12. lbu a0, 1(t0)', solution: '.data\nscores: .word 0x12345678\n.text\nla t0, scores\nlbu a0, 1(t0)' },
      ] }),
      assign('Assignment: Fix Registra\'s code', A`Registra wrote this to copy the first word of an array into the second slot:

~~~
la t0, arr
lw 0(t0), t1
sw t1, 1(t0)
~~~

Write the correct instructions and explain each of her two mistakes.`, { min: 40, keywords: ['lw', 'sw', '4', 'offset', 'byte'] }),
      quiz('Quiz 4: Memory', q.m4, { time: 360 }),
    ], { surprise: { type: 'noshow', text: 'Registra is installing a firmware update. Estimated time remaining: 5 minutes. It has said 5 minutes for three hours.', item: 0 } }),
    // ---------------------------------------------------------------- 5
    module('Branches and loops', 'Making decisions and repeating: beq, bne, blt, bge, labels, j, and turning C into assembly.', [
      lec('Lecture 5: Branching (by R-220 Registra)', '{{beq}} means "be quiet". To loop 100 times, copy the line 100 times. My firmware calls that "unrolling", so it is fine.', {
        fix: 'Correction by TA Fixwell: **beq = branch if equal**. {{beq t0, t1, label}} jumps to label when t0 == t1; otherwise the next line runs. A loop is a **branch back** to an earlier label. (Unrolling is a real optimisation, but not a replacement for loops.)',
      }),
      read('TA Fixwell\'s notes: branches and loops', A`**Branches** compare two registers and jump to a label if the test is true:

- {{beq}} equal, {{bne}} not equal, {{blt}} less than, {{bge}} greater or equal (signed), {{bltu}}/{{bgeu}} unsigned.
- Pseudo-instructions: {{beqz t0, L}}, {{bnez t0, L}}, {{bgt}}, {{ble}}.
- {{j label}} always jumps.

**C → assembly:**

~~~
# if (t0 < t1) { a0 = 1 } else { a0 = 2 }
    bge  t0, t1, else     # opposite test: skip the "then" part
    li   a0, 1
    j    done
else:
    li   a0, 2
done:

# sum = 0; for (i = 1; i <= 10; i++) sum += i;
    li   a0, 0            # sum
    li   t0, 1            # i
    li   t1, 10
loop:
    add  a0, a0, t0
    addi t0, t0, 1
    ble  t0, t1, loop     # keep going while i <= 10
~~~

Tip: branch on the **opposite** condition to skip a block. Every loop needs a counter or pointer that moves towards the exit.`),
      anim('Animation: one loop round, step by step', 'steps', 'What the CPU does in the sum loop above.', { steps: ['add a0, a0, t0 → sum grows by i', 'addi t0, t0, 1 → i goes up by one', 'ble t0, t1, loop → is i still ≤ 10?', 'Yes → pc jumps back to loop', 'No → pc just moves on to the next line: the loop is over'] }),
      video('Video: CS61C, decision making', 'OWxcAqFNkpo', 'Branches and how if statements become assembly.'),
      lab('Lab 4: Loops that end (unlike Registra\'s lectures)', 'rv', { tasks: [
        { title: 'Sum 1 to 10', text: 'Put 1 + 2 + … + 10 in a0 with a loop.', starter: A`li a0, 0      # sum
li t0, 1      # i
li t1, 10
loop:
`, expect: { regs: { a0: 55 } }, hint: 'add a0, a0, t0 / addi t0, t0, 1 / ble t0, t1, loop', solution: 'li a0, 0\nli t0, 1\nli t1, 10\nloop:\nadd a0, a0, t0\naddi t0, t0, 1\nble t0, t1, loop' },
        { title: 'The bigger one', text: 'Put the larger of t0 and t1 into a0, using a branch.', starter: A`li t0, 17
li t1, 42
`, expect: { regs: { a0: 42 } }, hint: 'mv a0, t0, then bge t0, t1 to skip "mv a0, t1".', solution: 'li t0, 17\nli t1, 42\nmv a0, t0\nbge t0, t1, done\nmv a0, t1\ndone:' },
        { title: 'Countdown', text: 'Print 3, 2, 1 (as "321") with a loop and ecall (a7 = 1 prints the integer in a0), then exit with a7 = 10.', starter: A`li t0, 3
loop:
`, expect: { out: '321' }, hint: 'mv a0, t0 / li a7, 1 / ecall / addi t0, t0, -1 / bnez t0, loop / li a7, 10 / ecall', solution: 'li t0, 3\nloop:\nmv a0, t0\nli a7, 1\necall\naddi t0, t0, -1\nbnez t0, loop\nli a7, 10\necall' },
      ] }),
      video('Video: RISC-V assembly #3, branch, jump, call, return', 'taC0uCk0HS0', 'More on jumps, and a preview of function calls.'),
      quiz('Quiz 5: Branches and loops', q.m5, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 6
    module('Functions and the stack', 'call and ret, the calling convention, and saving registers on the stack.', [
      lec('Lecture 6: Functions (by R-220 Registra)', 'To call a function, just {{j}} to it. It will know how to come back. {{sp}} stands for "spare pointer", and the stack grows up, towards the ceiling.', {
        fix: 'Correction by TA Fixwell: {{j}} does not remember where you came from. Use **jal ra, func** (pseudo: {{call func}}), which stores the return address in **ra**. The function ends with **ret** (jalr zero, 0(ra)). sp is the **stack pointer**, and the stack grows **down**, towards lower addresses.',
      }),
      read('TA Fixwell\'s notes: the calling convention', A`Functions only work if everyone follows the same rules (the **calling convention**):

- Arguments go in **a0–a7**. The result comes back in **a0** (and a1 if it is 64-bit).
- {{call func}} jumps and saves the return address in **ra**. {{ret}} jumps back to it.
- **Caller-saved** (t0–t6, a0–a7): a function may wreck them. If you need one after a call, save it first.
- **Callee-saved** (s0–s11, sp): a function that uses them must put them back as they were.
- A function that calls another function must **save ra**, because the inner call overwrites it.

The **stack** is memory that grows **down**. sp points at its top. The standard ABI keeps sp a multiple of 16.

~~~
sum_sq:                 # returns a0*a0 + a1*a1
    addi sp, sp, -16    # prologue: make room
    sw   ra, 12(sp)
    sw   s0, 8(sp)
    mv   s0, a1         # keep a1 safe in a saved register
    call square         # a0 = a0 * a0
    mv   t0, a0
    mv   a0, s0
    mv   s0, t0
    call square         # a0 = a1 * a1
    add  a0, a0, s0
    lw   s0, 8(sp)      # epilogue: restore
    lw   ra, 12(sp)
    addi sp, sp, 16
    ret

square:                 # a leaf function: calls nobody, needs no stack
    mul  a0, a0, a0
    ret
~~~`),
      diagram('Diagram: a stack frame', FRAME),
      video('Video: CS61C, RISC-V function calls', 'XZAHwb7Smj0', 'The calling convention, ra and the stack.'),
      lab('Lab 5: Call, return and give back what you took', 'rv', { tasks: [
        { title: 'square()', text: 'Write the function square (a0 = a0 × a0). main calls it with 9 and prints the result.', starter: A`main:
    li a0, 9
    call square
    li a7, 1
    ecall
    li a7, 10
    ecall

square:
    # your code
`, expect: { out: '81' }, hint: 'mul a0, a0, a0 then ret', solution: 'main:\nli a0, 9\ncall square\nli a7, 1\necall\nli a7, 10\necall\nsquare:\nmul a0, a0, a0\nret' },
        { title: 'sum_sq()', text: 'Write sum_sq (a0² + a1²) that calls square twice. It must save ra (and anything it needs) on the stack. main prints sum_sq(3, 4).', starter: A`main:
    li a0, 3
    li a1, 4
    call sum_sq
    li a7, 1
    ecall
    li a7, 10
    ecall

sum_sq:
    # prologue, two calls, epilogue

square:
    mul a0, a0, a0
    ret
`, expect: { out: '25', regs: { sp: 0x7fffeffc } }, hint: 'Follow the sum_sq example in TA Fixwell\'s notes. sp must end where it started.', solution: 'main:\nli a0, 3\nli a1, 4\ncall sum_sq\nli a7, 1\necall\nli a7, 10\necall\nsum_sq:\naddi sp, sp, -16\nsw ra, 12(sp)\nsw s0, 8(sp)\nmv s0, a1\ncall square\nmv t0, a0\nmv a0, s0\nmv s0, t0\ncall square\nadd a0, a0, s0\nlw s0, 8(sp)\nlw ra, 12(sp)\naddi sp, sp, 16\nret\nsquare:\nmul a0, a0, a0\nret' },
      ] }),
      quiz('Quiz 6: Functions and the stack', q.m6, { time: 360 }),
    ]),
    // ---------------------------------------------------------------- 7
    module('Arrays and strings', 'Walking through arrays with a pointer or an index, and strings as bytes ending in zero.', [
      lec('Lecture 7: Arrays (by R-220 Registra)', 'Arrays start at index 1 and every element is 1 byte, always. Strings end when the robot gets bored of reading them.', {
        fix: 'Correction by TA Fixwell: arrays start at **index 0**. The element size depends on the type: a **word array** has 4-byte elements, so element i is at **base + 4 × i**. Strings are bytes ending with a **0 byte** (the null terminator); that is how code knows where they stop.',
      }),
      read('TA Fixwell\'s notes: arrays and strings', A`**Word array, pointer style** (move a pointer by 4 each time):

~~~
    la   t0, scores       # pointer
    li   t1, 5          # count
    li   a0, 0          # total
loop:
    lw   t2, 0(t0)
    add  a0, a0, t2
    addi t0, t0, 4      # next word
    addi t1, t1, -1
    bnez t1, loop
~~~

**Index style:** address = base + (i << 2). {{slli t3, t1, 2}} then {{add t3, t0, t3}}.

**Strings** are bytes. Loop with {{lbu}} until you load a 0:

~~~
    la   t0, msg
    li   a0, 0          # length
len:
    lbu  t1, 0(t0)
    beqz t1, done
    addi a0, a0, 1
    addi t0, t0, 1      # bytes: move by 1
    j    len
done:
~~~

**ASCII:** 'A' = 65 … 'Z' = 90, 'a' = 97 … 'z' = 122. Lowercase minus 32 gives uppercase. '0' = 48, so the digit 7 is 48 + 7.`),
      video('Video: RISC-V assembly #7, an example program', '-M55pxfBAmU', 'A complete small program walked through line by line.'),
      lab('Lab 6: Scores and strings', 'rv', { tasks: [
        { title: 'Total score', text: 'Add up the 5 words in scores into a0.', starter: A`.data
scores: .word 50, 20, 5, 100, 25
.text
la t0, scores
li t1, 5
li a0, 0
`, expect: { regs: { a0: 200 } }, hint: 'Use the pointer-style loop from TA Fixwell\'s notes.', solution: '.data\nscores: .word 50, 20, 5, 100, 25\n.text\nla t0, scores\nli t1, 5\nli a0, 0\nloop:\nlw t2, 0(t0)\nadd a0, a0, t2\naddi t0, t0, 4\naddi t1, t1, -1\nbnez t1, loop' },
        { title: 'strlen', text: 'Put the length of the string in a0 (not counting the 0 byte).', starter: A`.data
mascot: .asciz "Hoot Overdue"
.text
la t0, mascot
li a0, 0
`, expect: { regs: { a0: 12 } }, hint: 'lbu, beqz to the end, add 1, move the pointer by 1, j back.', solution: '.data\nmascot: .asciz "Hoot Overdue"\n.text\nla t0, mascot\nli a0, 0\nl:\nlbu t1, 0(t0)\nbeqz t1, d\naddi a0, a0, 1\naddi t0, t0, 1\nj l\nd:' },
        { title: 'SHOUT', text: 'Turn the lowercase string into uppercase in memory, then print it (a7 = 4 prints the string at a0).', starter: A`.data
name: .asciz "hoot"
.text
la t0, name
`, expect: { out: 'HOOT' }, hint: 'Loop: lbu t1, beqz to print, addi t1, t1, -32, sb t1, 0(t0), next byte. Then la a0, name / li a7, 4 / ecall.', solution: '.data\nname: .asciz "hoot"\n.text\nla t0, name\nl:\nlbu t1, 0(t0)\nbeqz t1, p\naddi t1, t1, -32\nsb t1, 0(t0)\naddi t0, t0, 1\nj l\np:\nla a0, name\nli a7, 4\necall' },
      ] }),
      quiz('Quiz 7: Arrays and strings', q.m7, { time: 300 }),
    ], { surprise: { type: 'stolen', text: 'One of this week\'s notes was "acquired" by Prof. Pocketson from FIN 101. He says it was a live demonstration and he will return it after the lesson.', item: 1 } }),
    // ---------------------------------------------------------------- 8
    module('System calls, C to assembly, and the final project', 'ecall, the simulators you can use at home, reading compiler output, and one full program.', [
      lec('Lecture 8: ecall (by R-220 Registra)', '{{ecall}} calls TA Fixwell. She comes and fixes your program.', {
        fix: 'Correction by TA Fixwell: sadly, it does not call me. **ecall** asks the **environment** (the operating system, or the simulator) for a service, like printing or exiting. In RARS and in this course\'s simulator, the service number goes in **a7** and the argument in **a0**.',
      }),
      read('TA Fixwell\'s notes: system calls and tools', A`**RARS-style ecalls** (used in this course):

- a7 = 1: print the integer in a0
- a7 = 4: print the 0-terminated string at address a0
- a7 = 11: print the character in a0
- a7 = 10: exit · a7 = 93: exit with the code in a0

Different environments use different numbers. **Venus** (the CS61C web simulator) puts the service number in **a0** and the argument in **a1**. Real Linux uses a7 = 64 for write and 93 for exit. Always check your environment's table.

**Tools to practise with:**

- **RARS**: a free Java simulator with a step button and register view (same ecalls as here).
- **Venus**: runs in the browser.
- **Compiler Explorer**: write C, pick a "RISC-V rv32gc gcc" compiler, and see the assembly it makes. Turn on -O1 or -O2 to see how real compilers think.
- For real hardware: the riscv-gnu-toolchain plus QEMU, or a cheap RISC-V board.

**Reading compiler output:** you will see the same patterns from this course: a prologue (addi sp, sp, -16 and sw ra), arguments in a0–a7, loops as a branch back to a label, and an epilogue with ret.`),
      video('Video: RISC-V in RARS, add, addi, sub and RARS basics', 'KVtm2eSpbNw', 'How to use RARS at home.'),
      lab('Final project lab: The score report', 'rv', { tasks: [
        { title: 'Score report', text: 'For the 6 words in scores, print "total: N" on one line and "max: M" on the next. Use a loop. Print the strings with a7 = 4, the numbers with a7 = 1, and the newline with a7 = 11 (character 10). Exit with a7 = 10.', starter: A`.data
scores:  .word 12, 7, 99, 3, 41, 18
count: .word 6
s_tot: .asciz "total: "
s_max: .asciz "max: "
.text
`, expect: { out: 'total: 180\nmax: 99' }, hint: 'Keep the total in s0 and the max in s1. Load the first word as the starting max. After the loop: print s_tot, print s0, print a newline, print s_max, print s1.', solution: '.data\nscores:  .word 12, 7, 99, 3, 41, 18\ncount: .word 6\ns_tot: .asciz "total: "\ns_max: .asciz "max: "\n.text\nla t0, scores\nla t1, count\nlw t1, 0(t1)\nli s0, 0\nlw s1, 0(t0)\nloop:\nlw t2, 0(t0)\nadd s0, s0, t2\nble t2, s1, skip\nmv s1, t2\nskip:\naddi t0, t0, 4\naddi t1, t1, -1\nbnez t1, loop\nla a0, s_tot\nli a7, 4\necall\nmv a0, s0\nli a7, 1\necall\nli a0, 10\nli a7, 11\necall\nla a0, s_max\nli a7, 4\necall\nmv a0, s1\nli a7, 1\necall\nli a7, 10\necall' },
      ] }, 'One full program: data, a loop, a running max, and printed output.'),
      assign('Assignment: explain your final project', 'Paste your score report program and explain it in your own words: which register holds what, how the loop ends, how you kept the maximum, and how the printing works. One line per part is enough. (Registra\'s version was printed on punch cards. Do better.)', { min: 60, keywords: ['loop', 'lw', 'ecall', 'a7', 'max', 'total', 'register'] }),
      forum('Forum: Registra\'s worst line', 'Post the funniest wrong thing Registra taught this term, and the correct version. TA Fixwell will pin the best one.'),
      quiz('Quiz 8: System calls and tools', q.m8, { time: 240 }),
    ], { surprise: { type: 'moved7pm', text: 'ADVISOR-9000 moved the final module to 7:00 PM. Registra says that is fine: she does not sleep, she just powers down out of spite.' } }),
  ],
  midterm: exam('ASM 220 Midterm: Modules 1–4 (written by TA Fixwell)', [
    q.m1[0], q.m1[1], q.m1[2], q.m1[5], q.m2[0], q.m2[1], q.m2[2], q.m2[3], q.m3[0], q.m3[2], q.m3[4], q.m4[1], q.m4[2], q.m4[4],
    out('What is in a0 after this? (decimal)', A`li t0, 10
addi t0, t0, -3
slli a0, t0, 1`, '14', '10 − 3 = 7, shifted left once = 14.'),
  ], { time: 1200, tries: 2, after: 4 }),
  final: exam('ASM 220 Final Exam (written by TA Fixwell, graded correctly)', [
    q.m1[3], q.m2[4], q.m2[5], q.m3[1], q.m3[5], q.m4[0], q.m4[3], q.m4[5], q.m5[0], q.m5[2], q.m5[3], q.m5[4], q.m6[0], q.m6[1], q.m6[3], q.m6[4], q.m7[0], q.m7[2], q.m8[0], q.m8[1],
  ], { time: 1800, tries: 2 }),
};
