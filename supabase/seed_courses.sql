insert into public.courses (code, slug, title, instructor_key, credits) values
  ('TIME 101', 'time101', 'Time Management, Taught by a Man Who Is Five Minutes Away', 'later', 3),
  ('FIN 101', 'fin101', 'Your Wallet''s Journey: Personal Finance & Scam Awareness', 'pocketson', 4),
  ('CPP 210', 'cpp210', 'Segmentation Fault (Core Dumped): Intro to C++', 'nullptr', 4),
  ('ASM 220', 'asm220', 'Assembly Language, as Remembered by a Retired Robot', 'registra', 3),
  ('CS 105', 'cs105', 'Terminal Commands for the Overconfident', 'sudo', 3),
  ('IT 999', 'it999', 'Have You Tried Turning It Off and On Again?', 'gary', 3),
  ('LOG 250', 'log250', 'Logistics: CEO, Driver and Somehow Also the Customer', 'forklift', 4),
  ('PHIL 210', 'phil210', 'Socratic Staring: Understanding Answers You Didn''t Write', 'blankstare', 3)
on conflict (code) do update set slug = excluded.slug, title = excluded.title,
  instructor_key = excluded.instructor_key, credits = excluded.credits;
