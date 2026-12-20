import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    fill('18 credits, 1 hour in class per credit per week and 2 hours outside class per credit. Total hours per week? (number)', ['54'], '18 × (1 + 2) = 54 hours: more than a full-time job.'),
    mcq('Prof. Later suggests 24 credits "to finish faster". What is the biggest hidden risk?', ['Failing or dropping courses, which costs more time than taking fewer', 'Running out of pens', 'Graduating too early', 'Nothing, more is always faster'], 0),
  ],
  2: [
    mcq('C needs B, and B needs A. A runs only in fall; B and C run every fall and spring. You fail A in fall 2026. Earliest semester you can take C?', ['Fall 2028', 'Spring 2027', 'Fall 2027', 'Spring 2028'], 0, 'A again in fall 2027, B in spring 2028, C in fall 2028. One fall-only failure costs a full year.'),
    mcq('A project is due in week 12. Using backward planning with two weeks per step, when should the outline (three steps before the deadline) be done?', ['Week 6', 'Week 11', 'Week 12', 'Week 1'], 0, 'Draft week 10, sources week 8, outline week 6.'),
  ],
  3: [
    mcq('Classes at 8:00, 13:00 and 17:00 on campus, 1h commute each way. Which tweak saves the most time?', ['Move one class so they are back to back, or use the gaps for planned study on campus', 'Go home between classes', 'Skip the 8:00', 'Add a 19:00 class'], 0),
  ],
  4: [
    fill('You estimate a project at 6 hours. Apply a 1.5× buffer. Hours to block? (number)', ['9'], '6 × 1.5 = 9.'),
    mcq('The planning fallacy happens even when…', ['You have done similar tasks before', 'You never did the task', 'You are a professor', 'You use a calendar'], 0),
  ],
  5: [
    mcq('Which task is important but NOT urgent?', ['Starting the semester project due in 5 weeks', 'A friend asking you to forward a file right now', 'An exam tomorrow', 'Your phone ringing'], 0),
    tf('Most long-term progress comes from the urgent tasks.', false),
  ],
  6: [
    mcq('Your phone is face down on the desk, on silent, during a focus session. What is still the problem?', ['Its presence still pulls at your attention; put it in another room', 'Nothing, silent is enough', 'It should be face up', 'The battery'], 0),
  ],
  7: [
    mcq('Which plan uses spacing AND retrieval?', ['Flashcards on days 1, 3 and 7', 'Re-reading notes 3 times on day 7', 'Highlighting the book', 'Watching the lecture at 2× speed twice'], 0),
  ],
  8: [
    mcq('Coffee at 6 PM, bed at 11 PM. Why can it still hurt your sleep?', ['Caffeine stays active for many hours, so a lot is still in your body at 11', 'It does not, caffeine wears off in 1 hour', 'Only if you drink it cold', 'Because Prof. Later was not there to drink it'], 0),
    mcq('A sustainable semester plan most needs…', ['Realistic hours, buffers, sleep and one free half-day', 'Every hour filled', 'An 8–5–7 day', 'Planning only for exams'], 0),
  ],
};
