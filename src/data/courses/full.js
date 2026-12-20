// Full course data (every lecture, quiz and lab), for Node scripts and the outline builder.
// The app itself loads src/data/courses/index.js: a small outline, plus each course on demand.
import time101 from './time101.js';
import fin101 from './fin101.js';
import cpp210 from './cpp210.js';
import asm220 from './asm220.js';
import cs105 from './cs105.js';
import it999 from './it999.js';
import log250 from './log250.js';
import phil210 from './phil210.js';

export const COURSES = [
  time101,
  fin101,
  cpp210,
  asm220,
  cs105,
  it999,
  log250,
  phil210,
];
