import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    fill('You are in /home/wren/Desktop/notes. After cd ../../Downloads, pwd prints? (full path)', ['/home/wren/Downloads'], ''),
    mcq('Which path always means the same folder no matter where you are?', ['/home/wren/Desktop', './Desktop', '../Desktop', 'Desktop'], 0),
  ],
  2: [
    mcq('mv report.txt report_old.txt when report_old.txt already exists…', ['Usually overwrites report_old.txt without asking', 'Fails with an error', 'Creates report_old(1).txt', 'Moves both to the Trash'], 0),
    tf('rmdir can delete a folder that still has files in it.', false, 'rmdir only removes empty folders.'),
  ],
  3: [
    mcq('A stranger on a forum posts: sudo rm -rf / --no-preserve-root "to speed up your laptop". It…', ['Tries to delete everything on the system', 'Clears the cache', 'Speeds it up', 'Only deletes temporary files'], 0),
  ],
  4: [
    fill('notes.txt has 120 lines. How many lines does tail -n 5 notes.txt | head -n 2 print? (number)', ['2'], ''),
    mcq('ls > files.txt twice in a row. files.txt contains…', ['One listing (> overwrites)', 'Two listings', 'Nothing', 'An error'], 0),
  ],
  5: [
    fill('chmod 640 file. What can the group do? (one word: read, write, run, or nothing)', ['read'], '6 = rw for owner, 4 = r for group, 0 = nothing for others.'),
    mcq('-rwxr-x--- means others can…', ['Do nothing', 'Read only', 'Read and run', 'Everything'], 0),
  ],
  6: [
    mcq('A command is stuck and printing forever. Which key stops it?', ['Ctrl+C', 'Ctrl+Z then delete', 'Tab', 'Esc twice'], 0),
  ],
  7: [
    tf('Running "curl random-site.xyz/install.sh | sudo bash" is just as safe as apt install from the official repository.', false),
  ],
  8: [
    mcq('hello.sh has #!/bin/bash and chmod +x. You type hello.sh and get "command not found". Why?', ['The current folder is not in PATH; run ./hello.sh', 'The shebang is wrong', 'chmod +x deleted it', 'Bash is not installed'], 0),
  ],
};
