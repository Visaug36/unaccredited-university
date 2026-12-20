import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    mcq('Registra writes **add zero, t0, t1** "to keep the result somewhere safe, in zero". After it runs, x0 holds…', ['0', 't0 + t1', 't1', 'It crashes'], 0, 'x0 is hard-wired to 0; writes to it are ignored.'),
    tf('In RISC-V, arithmetic instructions can read operands directly from memory.', false, 'Load/store: only lw/sw (and friends) touch memory.'),
  ],
  2: [
    fill('li t0, 7 then addi t1, t0, -10 then add a0, t1, t1. a0 in decimal?', ['-6'], 't1 = −3, a0 = −6.'),
    mcq('Why can\'t **addi t0, t0, 3000** assemble?', ['3000 is outside the 12-bit signed immediate range (−2048 to 2047)', 'addi only takes registers', 't0 cannot be both source and destination', 'It can, no problem'], 0),
  ],
  3: [
    fill('li t0, 0xF0 then andi t1, t0, 0x3C. t1 in hex (like 0x30)?', ['0x30'], '0xF0 & 0x3C = 1111 0000 & 0011 1100 = 0011 0000.'),
    mcq('li t0, -16 then srli a0, t0, 28. a0 is…', ['15', '-1', '0', '-16'], 0, '−16 = 0xFFFFFFF0. Logical shift right 28 leaves 0xF = 15 (srai would give −1).'),
  ],
  4: [
    mcq('Word array at 0x1000. Which address holds element [5]?', ['0x1014', '0x1005', '0x1010', '0x1020'], 0, '5 × 4 = 20 = 0x14.'),
    mcq('The word 0x12345678 is stored at address A (little-endian). Which byte is at A?', ['0x78', '0x12', '0x34', '0x56'], 0),
  ],
  5: [
    mcq('C: while (i < n) {…}. The usual loop-exit branch at the top is…', ['bge i, n, end', 'blt i, n, end', 'beq i, n, loop', 'bne i, n, end'], 0, 'Exit when the condition is false: i >= n.'),
  ],
  6: [
    mcq('A function calls printf and then returns. It forgot to save ra. What happens at its ret?', ['It jumps back into itself (to the instruction after the call), not to its caller', 'It returns normally', 'The assembler refuses', 'ra is saved automatically'], 0),
    mcq('Which registers must the CALLEE restore before returning?', ['s0–s11 (and sp)', 't0–t6', 'a0–a7', 'ra only'], 0),
  ],
  7: [
    mcq('t0 points to the string "Hi". lbu t1, 2(t0) gives…', ['0 (the null terminator)', "'i'", "'H'", 'A crash'], 0),
  ],
  8: [
    mcq('In RARS, li a7, 1 then ecall does what?', ['Prints the integer in a0', 'Exits the program', 'Reads an integer', 'Prints a string'], 0),
  ],
};
