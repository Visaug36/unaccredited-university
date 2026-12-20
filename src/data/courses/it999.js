// IT 999: Have You Tried Turning It Off and On Again? (Gary from IT)
// Real skill: everyday IT troubleshooting. The method, restarting, hardware basics,
// IP/DHCP/DNS, Wi-Fi, security (passwords, 2FA, phishing, updates) and backups.
import { mcq, tf, fill, match, order, lec, read, slides, video, anim, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const svg = (vb, inner) => `<svg viewBox="${vb}" role="img">${inner}</svg>`;
const box = (x, y, w, h, t, c = 0, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="an-box an-c${c}"/><text x="${x + w / 2}" y="${y + h / 2 + (s ? -2 : 5)}" text-anchor="middle" class="an-t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="an-s">${s}</text>` : ''}`;
const arrow = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" class="an-arrow" marker-end="url(#ia)"/>`;
const defs = '<defs><marker id="ia" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>';

const PC_PARTS = svg('0 0 560 230', `${defs}
  ${box(20, 20, 150, 60, 'CPU', 0, 'does the thinking')}${box(205, 20, 150, 60, 'RAM', 1, 'short-term memory')}${box(390, 20, 150, 60, 'Storage', 2, 'SSD / HDD, keeps files')}
  ${box(20, 150, 150, 60, 'PSU', 3, 'power supply')}${box(205, 150, 150, 60, 'Motherboard', 4, 'connects everything')}${box(390, 150, 150, 60, 'GPU / screen', 0, 'shows the picture')}
  ${arrow(280, 150, 280, 82)}${arrow(205, 165, 172, 70)}${arrow(355, 165, 390, 70)}${arrow(170, 180, 203, 180)}${arrow(355, 180, 388, 180)}
  <text x="280" y="125" text-anchor="middle" class="an-s">RAM is wiped when power is cut. Storage is not.</text>`);

const HOME_NET = svg('0 0 620 200', `${defs}
  ${box(10, 70, 110, 56, 'Phone', 0, '192.168.1.23')}${box(150, 70, 120, 56, 'Router', 1, '192.168.1.1')}${box(300, 70, 120, 56, 'ISP', 2, 'public IP')}${box(450, 20, 160, 56, 'DNS server', 3, 'name → IP')}${box(450, 120, 160, 56, 'Website', 4, '93.184.x.x')}
  ${arrow(120, 98, 148, 98)}${arrow(270, 98, 298, 98)}${arrow(420, 90, 448, 55)}${arrow(420, 106, 448, 145)}
  <text x="140" y="160" class="an-s">DHCP on the router hands out the 192.168.x.x addresses.</text>
  <text x="140" y="178" class="an-s">The router shares one public IP for the whole house (NAT).</text>`);

const LAYERS = svg('0 0 520 250', `
  ${['1. Power: is it on? cable in? light on?', '2. Physical link: Wi-Fi connected? cable clicked in?', '3. IP address: did you get one from DHCP? (ipconfig)', '4. Gateway: can you ping the router?', '5. Internet: can you ping 8.8.8.8 (an IP, no names)?', '6. DNS: does a name work? (nslookup / ping google.com)'].map((t, i) => `<rect x="${20 + i * 10}" y="${10 + i * 38}" width="${480 - i * 20}" height="32" rx="8" class="an-box an-c${i % 5}"/><text x="${32 + i * 10}" y="${31 + i * 38}" class="an-t">${t}</text>`).join('')}`);

const BACKUP = svg('0 0 520 170', `
  ${box(20, 20, 140, 60, '3 copies', 0, 'original + 2 backups')}${box(190, 20, 140, 60, '2 media', 1, 'e.g. laptop + USB drive')}${box(360, 20, 140, 60, '1 offsite', 2, 'cloud or another house')}
  <text x="260" y="120" text-anchor="middle" class="an-t">The 3-2-1 rule</text>
  <text x="260" y="145" text-anchor="middle" class="an-s">A backup you never tested restoring is a hope, not a backup.</text>`);

const q = {
  m1: [
    order('Put the troubleshooting steps in order.', ['Identify the problem (ask questions, reproduce it)', 'Make a theory of the probable cause (question the obvious)', 'Test the theory', 'Plan the fix and carry it out (or escalate)', 'Verify everything works and prevent it happening again', 'Document what you found and did']),
    tf('"Question the obvious" means checking simple things like power and cables first.', true, 'Most "broken" devices are unplugged, switched off or on the wrong input.'),
    mcq('A user says "the internet is broken". Best first question?', ['What operating system version?', 'What exactly happens, and did anything change recently?', 'Have you bought a new router?', 'Do you have a virus?'], 1, 'Identify the problem: symptoms and recent changes give you the most information for the least effort.'),
    mcq('Your fix did not work. According to the method you should…', ['Give up', 'Make a new theory (or escalate) and test again', 'Reinstall Windows immediately', 'Blame the user'], 1, 'Theory not confirmed → new theory, or escalate to someone with more access or experience.'),
  ],
  m2: [
    mcq('Why does restarting fix so many problems?', ['It deletes viruses', 'It clears RAM and restarts every program and driver from a clean state', 'It speeds up the internet provider', 'It updates the hardware'], 1, 'Stuck processes, memory leaks and confused drivers are all wiped when RAM is cleared.'),
    tf('On Windows with Fast Startup, "Shut down" then "power on" is exactly the same as "Restart".', false, 'Fast Startup saves the kernel to disk on shutdown (a kind of hibernation). Restart does a full fresh start, which is what you want when troubleshooting.'),
    fill('Keyboard shortcut that opens Task Manager directly on Windows?', ['ctrl+shift+esc', 'ctrl shift esc', 'ctrl + shift + esc', 'control+shift+escape'], 'Ctrl + Shift + Esc. (Ctrl + Alt + Del also gets you there through a menu.)'),
    mcq('A "memory leak" means…', ['RAM physically leaking', 'A program keeps taking memory and never gives it back', 'The hard drive is full', 'The battery is draining'], 1, 'Over hours the program hogs more and more RAM until the system slows down. Restarting the program frees it.'),
  ],
  m3: [
    match('Match the part to its job.', [['CPU', 'Runs the instructions'], ['RAM', 'Fast memory, wiped at power-off'], ['SSD / HDD', 'Keeps files when powered off'], ['PSU', 'Turns wall power into DC for the parts']]),
    tf('An SSD has no moving parts and is usually much faster than a hard disk (HDD).', true, 'SSDs use flash memory. HDDs have spinning platters and a moving head.'),
    mcq('A desktop shows no lights and no fans at all when you press power. Most likely first check?', ['Reinstall the OS', 'Power cable, wall socket and the switch on the back of the PSU', 'Replace the CPU', 'Update the graphics driver'], 1, 'No power at all points to power delivery. Start with the cheapest checks.'),
    mcq('Before opening a desktop PC case you should…', ['Keep it plugged in so it stays grounded', 'Unplug it, then hold the power button a few seconds, and touch bare metal to discharge static', 'Spray it with water', 'Nothing special'], 1, 'Unplug first, drain leftover charge, and ground yourself. Never open the power supply itself.'),
  ],
  m4: [
    mcq('What does DHCP do?', ['Translates names into IP addresses', 'Automatically gives devices an IP address, gateway and DNS', 'Encrypts Wi-Fi', 'Blocks viruses'], 1, 'Your router usually runs the DHCP server for your home.'),
    mcq('Which is a private (home network) IP address?', ['8.8.8.8', '192.168.1.15', '1.1.1.1', '142.250.0.1'], 1, '192.168.x.x, 10.x.x.x and 172.16–31.x.x are private ranges.'),
    tf('An address starting with 169.254 usually means the device could not get an address from DHCP.', true, 'That is APIPA, a self-assigned fallback. Check the cable or Wi-Fi and the router.'),
    fill('Windows command that shows your IP address, gateway and more?', ['ipconfig', 'ipconfig /all'], 'ipconfig (or ipconfig /all for the full details). On Mac/Linux: ip a or ifconfig.'),
    mcq('ping 192.168.1.1 works, ping 8.8.8.8 fails. Where is the problem?', ['Your network card', 'Between your router and the internet (router WAN or the ISP)', 'DNS only', 'The website'], 1, 'You reach the router but not beyond it.'),
  ],
  m5: [
    mcq('DNS turns…', ['IP addresses into MAC addresses', 'Names like google.com into IP addresses', 'Wi-Fi into Ethernet', 'HTTP into HTTPS'], 1, 'The Domain Name System is the internet\'s phone book.'),
    mcq('ping 8.8.8.8 works but websites by name do not load. Most likely?', ['The cable is unplugged', 'A DNS problem', 'The CPU is broken', 'The screen is off'], 1, 'Raw IPs work, names do not: DNS. Try another DNS server or flush the cache.'),
    fill('Windows command to clear the local DNS cache?', ['ipconfig /flushdns', 'ipconfig/flushdns'], 'ipconfig /flushdns'),
    tf('nslookup lets you ask a DNS server for the IP of a name.', true, 'For example: nslookup example.com'),
  ],
  m6: [
    mcq('Compared to 5 GHz, 2.4 GHz Wi-Fi usually…', ['Is faster but shorter range', 'Has longer range and goes through walls better, but is slower and more crowded', 'Does not work with phones', 'Uses cables'], 1, 'Lower frequency travels further and penetrates walls better; 5 GHz has more bandwidth and less interference.'),
    order('Order these Wi-Fi fixes from least effort to most.', ['Check Wi-Fi is on and not in airplane mode', 'Turn Wi-Fi off and on / restart the phone', 'Restart the router (unplug, wait 30 s)', '"Forget" the network and reconnect with the password', 'Reset the router to factory settings (last resort)']),
    tf('Putting the router inside a metal cabinet improves the signal.', false, 'Metal blocks radio waves. Put the router high, central and in the open.'),
    mcq('Everyone at home has slow internet only in the evening. Likely cause?', ['Your laptop', 'Congestion: lots of users on the same ISP or the same channels at peak time', 'DNS', 'Low RAM'], 1, 'Peak-hour slowdowns point to shared capacity, not one device.'),
  ],
  m7: [
    mcq('Which password is strongest?', ['P@ssw0rd!', 'Gary2026', 'correct-horse-battery-staple-owl', 'qwertyuiop'], 2, 'Length beats tricks. A long random passphrase is far harder to guess than a short "complex" one.'),
    tf('Using the same password on many sites is fine if it is strong.', false, 'When one site leaks, attackers try that password everywhere ("credential stuffing"). Use a password manager for unique passwords.'),
    mcq('Two-factor authentication (2FA) means…', ['Two passwords', 'Something you know plus something you have (like a code from an app)', 'Logging in twice', 'A longer password'], 1, 'Even if your password leaks, the attacker still needs your phone or key.'),
    mcq('Biggest red flag in an email?', ['It has your name', 'It creates urgency and asks you to log in through a link', 'It has a logo', 'It is short'], 1, 'Phishing pushes you to act fast through a fake login page. Go to the site yourself instead of clicking.'),
    tf('Installing updates is mostly about new features; security fixes are rare.', false, 'Updates patch security holes constantly. Install them.'),
  ],
  m8: [
    mcq('The 3-2-1 backup rule is…', ['3 passwords, 2 emails, 1 phone', '3 copies, on 2 different media, 1 offsite', '3 drives in 2 PCs on 1 desk', '3 backups a day, 2 a week, 1 a month'], 1, 'Three copies of the data, two kinds of storage, one copy somewhere else.'),
    tf('A USB drive plugged into the same laptop all the time protects you from ransomware.', false, 'Ransomware encrypts every connected drive. Keep a backup disconnected or offsite with version history.'),
    mcq('Best way to know your backup works?', ['Trust the software', 'Actually restore a file from it', 'Check the drive light', 'Ask Gary'], 1, 'Test restores. A backup is only as good as your last successful restore.'),
  ],
};

const ticket = (from, symptom, screen, steps, lesson) => ({ from, symptom, screen, steps, lesson });
const S_ = (label, result, good = false, fixes = false, cost) => ({ label, result, good, fixes, ...(cost !== undefined ? { cost } : {}) });

export default {
  code: 'IT 999',
  slug: 'it999',
  title: 'Have You Tried Turning It Off and On Again?',
  instructor: 'gary',
  credits: 3,
  kind: 'real',
  category: 'Faculty of IT (Gary)',
  banner: 'linear-gradient(135deg,#0F4C5C,#7FB685)',
  description: 'Real IT troubleshooting from the only person on campus who actually fixes things. The method professionals use, why restarting works, PC parts, IP addresses, DNS, Wi-Fi, passwords, phishing and backups. Taught by Gary between ticket #4,812 and ticket #4,813.',
  skill: 'Troubleshoot everyday computer and network problems with a real method: restart properly, read ipconfig and ping, tell a DNS problem from a Wi-Fi one, secure accounts with long passwords and 2FA, spot phishing and keep 3-2-1 backups.',
  rejection: 'Enrollment error 0x8000FFFF. Have you tried turning it off and on again?',
  announcements: [
    { by: 'gary', title: 'Office hours', body: 'Office hours are 24/7. Not because I want them to be. Because the ticket queue never sleeps, so neither do I. Current queue: 4,812 open tickets and one cold coffee.' },
    { by: 'gary', title: 'Lecture moved', body: 'Lecture 3 moved by 20 minutes. A professor reported that "the internet is broken". The monitor was off.' },
    { by: 'gary', title: 'About the simulator', body: 'The Fix-the-PC lab charges points for every useless or risky step. Just like real life, except in real life I don\'t get the points either.' },
  ],
  participants: ['gary', 'fixwell', 'sudo', 'blankstare', 'advisor'],
  gradeFlavor: { letter: 'A', comment: 'Correct. Now please stop opening tickets for printer problems. Gary is begging you.' },
  badges: [
    badge('it-helpdesk', '🎧', 'Junior Helpdesk', 'Closed the first batch of Fix-the-PC tickets.', 'lab:it999-m2-4'),
    badge('it-netdetective', '🕵️', 'Network Detective', 'Closed the network tickets lab.', 'lab:it999-m6-4'),
    badge('it-gary', '🔧', 'Gary\'s Apprentice', 'Passed IT 999. Gary will now forward his tickets to YOU.', 'finish'),
  ],
  modules: [
    module('The troubleshooting method', 'How professionals fix things: a fixed method instead of random clicking.', [
      lec('Lecture 1: The six steps', `Random clicking fixes things by luck. Professionals follow a method (this is the one CompTIA A+ teaches):

- **1. Identify the problem.** Ask what exactly happens, what the error says, when it started and **what changed recently**. Try to reproduce it.
- **2. Make a theory of the probable cause.** Start with the obvious: power, cables, switches, the wrong input or account.
- **3. Test the theory.** If it is confirmed, move on. If not, make a new theory or **escalate**.
- **4. Plan the fix and carry it out.** Think about side effects first: will this delete data? Back up first if so.
- **5. Verify** the whole system works, and add **preventive** measures so it does not come back.
- **6. Document** what you found and what you did, so the next person (or future you) saves time.

Gary's rule on top: **least effort, most information first.** Reading the error message costs nothing. Reinstalling Windows costs a day.`),
      video('Video: How to troubleshoot (CompTIA A+ method)', '_MhEZbyHbyk', 'The same method from the CompTIA A+ course.'),
      read('Case file: Ticket #4,811, the professor\'s printer', `Dr. Blankstare opens a ticket: "the printer is broken". Gary walks three floors.

- **Identify:** "What happens?" "Nothing prints." "Any error?" "It says Paused. But how do you KNOW it is paused?"
- **Theory:** the print queue is paused (question the obvious).
- **Test:** open the queue. Yes, paused.
- **Fix:** resume it. It prints 47 copies of the same exam.
- **Verify and prevent:** clear the duplicate jobs, show the professor where the button is.
- **Document:** a sticky note on the printer.

Total technical skill used: low. Total walking: three floors, twice.`),
      quiz('Quiz 1: The method', q.m1, { time: 300 }),
    ]),
    module('Why restarting works', 'RAM, stuck programs, and the right way to restart.', [
      lec('Lecture 2: What a restart actually does', `When a computer runs for a long time:

- programs can **leak memory** (take RAM and never give it back);
- a process can get **stuck** waiting for something that will never happen;
- drivers can end up in a confused state after sleep, a dock or a new device.

**RAM is wiped when the power goes off.** A restart throws all of that away and starts every program and driver fresh. That is why it fixes so much, and why it is step one for many problems, not a joke.

**Restart vs Shut down on Windows:** with **Fast Startup** (on by default on many PCs), "Shut down" saves the system kernel to disk and reloads it, a bit like hibernating. **"Restart" does a full fresh start.** When troubleshooting, use Restart.

Before restarting, save your work. If one app is frozen, close just that app first in **Task Manager (Ctrl + Shift + Esc)**.`),
      anim('Animation: a leak, then a restart', 'restart', 'Memory slowly fills up until things crawl. Restart, and it is clean again.'),
      lec('Lecture 3: Task Manager basics', `Open it with **Ctrl + Shift + Esc**.

- **Processes:** see which app uses the most CPU, memory or disk. Select it and press **End task** to close a frozen app.
- **Performance:** live graphs. Memory near 100% means the PC is swapping to disk and feels slow.
- **Startup apps:** disable programs that start with Windows and slow the boot.

On a Mac the equivalents are **Activity Monitor** and **Force Quit (Cmd + Option + Esc)**.`),
      lab('Lab 1: Fix-the-PC, the first tickets', 'fixpc', { cases: [
        ticket('Milo', 'My laptop is super slow since this morning and the fan is loud.', 'Memory: 97% · Chrome (61 tabs): 6.1 GB', [
          S_('Reinstall Windows', 'You lost a day and all his files. The problem was 61 tabs.', false, false, 40),
          S_('Open Task Manager (Ctrl+Shift+Esc)', 'Chrome is using 6.1 GB of RAM with 61 tabs open.', true),
          S_('Close the extra tabs / end the runaway process', 'Memory drops to 45%. The fan calms down.', true, true),
          S_('Buy a new laptop', 'Milo is not answering your messages about money. Also, it was never the laptop.', false, false, 30),
        ], 'Look before you act: Task Manager showed the cause in five seconds.'),
        ticket('Theo', 'My game froze, the screen is stuck and nothing responds.', 'Space Goat Simulator (Not Responding)', [
          S_('Wait 5 minutes', 'Theo waited 5 minutes. Then 5 more. The game did not notice.', false, false, 10),
          S_('Ctrl+Shift+Esc → End task on the game', 'The game closes. The desktop is back.', true, true),
          S_('Hold the power button for 10 s', 'It works, but you risked unsaved work and disk errors. Try the gentle way first.', false, true, 25),
        ], 'Close the one frozen app before you force off the whole machine.'),
        ticket('Prof. Later (by email, from five minutes away)', 'Since yesterday\'s update, my external webcam is not detected.', 'Device Manager: Unknown device (!)', [
          S_('Restart (not Shut down)', 'After a full restart the driver loads properly. The camera works.', true, true),
          S_('Throw the camera away', 'Prof. Later is not happy. The camera was fine. He was also not there.', false, false, 30),
          S_('Ask what changed recently', 'An update installed yesterday. Good clue: driver state after an update.', true),
        ], 'After updates or driver changes, a full Restart is the cheapest fix to try.'),
      ] }, 'Each ticket has a real cause. Pick steps like a pro: the right step early keeps your score high.'),
      quiz('Quiz 2: Restarting and Task Manager', q.m2, { time: 300 }),
    ]),
    module('Inside the computer', 'The main parts, what each one does, and what it looks like when one fails.', [
      lec('Lecture 4: The parts', `- **CPU** (processor): runs the instructions. Overheating CPUs slow down ("throttle").
- **RAM**: fast working memory, **wiped at power-off**. Too little RAM = slow when many apps are open.
- **Storage**: **SSD** (flash, no moving parts, fast) or **HDD** (spinning disk, slower, cheaper per GB). Keeps your files.
- **Motherboard**: connects everything.
- **PSU** (power supply): turns wall AC into the low-voltage DC the parts use.
- **GPU**: draws the picture; can be built into the CPU or a separate card.

**Symptoms that point to hardware:** clicking noises from an HDD, random shutdowns under load (heat or power), repeated blue screens mentioning memory, no power at all.`),
      diagram('Diagram: the main parts', PC_PARTS),
      lec('Lecture 5: Safe hands', `- **Laptops:** most fixes do not need opening it. If you must, power off, unplug the charger and, if possible, disconnect the battery first.
- **Desktops:** unplug, then hold the power button for a few seconds to drain leftover charge. Touch bare metal on the case to discharge static before touching parts.
- **Never open the power supply (PSU) or a monitor.** They contain capacitors that can hold a dangerous charge even when unplugged.
- **Swollen battery** (laptop lid lifting, phone back bulging): stop using it, do not puncture it, and take it to a repair shop.`),
      assign('Assignment: diagnose from symptoms', `For each, give the most likely cause and the first thing you would check:

- A desktop shows no lights, no fans, nothing.
- A laptop shuts down every time you play a game for 10 minutes.
- An old laptop takes 6 minutes to boot and the drive light is always on.`, { min: 50, keywords: ['power', 'cable', 'heat', 'fan', 'dust', 'ssd', 'hdd', 'disk', 'startup'] }),
      quiz('Quiz 3: Hardware', q.m3, { time: 300 }),
    ]),
    module('Networks without tears', 'IP addresses, DHCP, the router, and testing a connection layer by layer.', [
      lec('Lecture 6: IP addresses and DHCP', `Every device on a network needs an **IP address**, like a street address for data.

- At home, the **router** runs a **DHCP** server that hands out addresses automatically, plus the **gateway** (the router\'s own address, often 192.168.1.1 or 192.168.0.1) and **DNS** servers.
- Home addresses are **private**: 192.168.x.x, 10.x.x.x or 172.16–31.x.x. They only work inside your network.
- The router shares one **public IP** from your ISP for the whole house (that trick is called **NAT**).
- An address starting with **169.254** means the device gave up waiting for DHCP: check the Wi-Fi/cable and restart the router.

**See yours:** Windows **ipconfig** (or ipconfig /all). Mac/Linux: **ip a** or **ifconfig**.`),
      diagram('Diagram: a home network', HOME_NET),
      video('Video: Public vs private IP addresses', 'po8ZFG0Xc4Q', 'What NAT does and why your laptop\'s IP is not your public IP.'),
      lec('Lecture 7: Testing layer by layer', `When "the internet is broken", walk from the bottom up. Each test tells you which half the problem is in.

- **ping 192.168.1.1** (your gateway): works → your device and Wi-Fi are fine.
- **ping 8.8.8.8** (an IP on the internet, no names involved): works → the router and ISP are fine.
- **ping google.com**: fails while 8.8.8.8 works → it is **DNS** (next module).

{{ping}} sends small test packets and reports the round-trip time. Some servers ignore ping on purpose, so a failure on one random site proves less than a failure on the gateway or 8.8.8.8.`),
      diagram('Diagram: the bottom-up checklist', LAYERS),
      quiz('Quiz 4: IP addresses and testing', q.m4, { time: 360 }),
    ]),
    module('DNS: the internet\'s phone book', 'Names, addresses, and the most common "internet works but nothing loads" problem.', [
      lec('Lecture 8: How DNS works', `Computers connect to IP addresses; humans type names. **DNS** (Domain Name System) translates.

- Your device asks its configured **DNS resolver** (usually your router, which asks your ISP\'s).
- If it is not cached, the resolver asks the root servers → the .com servers → the domain\'s own servers, then caches the answer for a while (the **TTL**).
- Public resolvers you can use instead: **8.8.8.8** (Google), **1.1.1.1** (Cloudflare), **9.9.9.9** (Quad9).

**Symptoms of DNS trouble:** ping 8.8.8.8 works, but names fail; some sites load and others say "server not found".

**Fixes:** {{ipconfig /flushdns}} (clear the local cache), restart the router, or set a public DNS on the device or router. Check with {{nslookup example.com}}.`),
      video('Video: DNS explained through animation', '6IhBMIJ5HHg', 'The lookup chain from your laptop to the root servers.'),
      anim('Animation: a DNS lookup', 'flow', 'Your question travels down the chain once, then the answer is cached.', { nodes: ['Laptop', 'Resolver', 'Root', '.com', 'example.com'], label: '"what is the IP of example.com?"', speed: 4 }),
      forum('Discussion: your worst "internet is down" story', 'Describe it, then say which test from the bottom-up checklist would have found the cause fastest.'),
      quiz('Quiz 5: DNS', q.m5, { time: 300 }),
    ], { surprise: { type: 'pop', text: 'Ticket #4,813 came in (someone could not find the "any" key), so Gary left a pop quiz instead.', quiz: quiz('Pop quiz: quick network check', [
      tf('ping 8.8.8.8 involves DNS.', false, 'It is a raw IP address. No name lookup happens.'),
      mcq('Which gives devices their IP automatically?', ['DNS', 'DHCP', 'HTTP', 'USB'], 1, 'DHCP.'),
    ], { time: 90, tries: 1 }) } }),
    module('Wi-Fi troubleshooting', 'Bands, placement, interference and a fix order that saves time.', [
      lec('Lecture 9: Wi-Fi in plain words', `- **2.4 GHz:** longer range, better through walls, but slower and crowded (microwaves, Bluetooth and every neighbour\'s router share it).
- **5 GHz:** much faster and less crowded, but shorter range and weaker through walls. (Newer routers add 6 GHz with Wi-Fi 6E/7.)
- **Placement:** high, central, in the open. Not on the floor, not in a metal cabinet, not behind the TV.
- **Interference:** thick concrete or brick walls, mirrors, aquariums, microwaves.
- **Too many devices or peak hours** can make everything slow even with a perfect signal.

**Fix order, least effort first:** Wi-Fi on and not in airplane mode → toggle Wi-Fi / restart the device → move closer → restart the router (unplug for 30 s) → forget the network and reconnect → update router firmware → factory reset (last resort, you will need the setup details).`),
      slides('Slides: reading the symptom', [
        ['Only one device has a problem', 'The problem is that device: restart it, forget and rejoin the network, check its date/time and VPN.'],
        ['All devices have a problem', 'The problem is the router or the ISP: restart the router, check its lights, test with a cable.'],
        ['Fast near the router, slow far away', 'Signal: move the router, use 2.4 GHz for range, or add a mesh node or access point.'],
        ['Slow only in the evening', 'Congestion: shared ISP capacity or crowded channels. Try 5 GHz or a different channel.'],
      ]),
      video('Video: Troubleshooting networks (CompTIA A+)', '6Y3v6Z85O-4', 'CompTIA A+ 5.7: common network symptoms and their causes.'),
      lab('Lab 2: Fix-the-PC, network tickets', 'fixpc', { cases: [
        ticket('Wren', 'Chat apps work but no website loads on my laptop.', 'C:\\> ping 8.8.8.8 → Reply ✓   ping google.com → could not find host', [
          S_('Restart the router', 'Same problem. Everyone else in the house is fine.', false, false, 15),
          S_('Run ipconfig /flushdns', 'Cache cleared. Still failing: the laptop\'s DNS server itself is wrong.', true),
          S_('Check the adapter\'s DNS setting', 'Someone typed a dead DNS server by hand. (Duke Sudo was "optimising" it.)', true),
          S_('Set DNS back to automatic, or to 1.1.1.1', 'Websites load again.', true, true),
        ], 'Raw IP works, names fail → DNS. Fix the setting, not the router.'),
        ticket('Juniper', 'No internet on any device since the power cut.', 'Router: Internet light OFF · ipconfig: 192.168.1.40', [
          S_('Reinstall Windows on the laptop', 'Every device is affected. It was never the laptop.', false, false, 40),
          S_('ping 192.168.1.1', 'Reply ✓. Devices reach the router fine.', true),
          S_('ping 8.8.8.8', 'Request timed out. The problem is between the router and the internet.', true),
          S_('Restart the router and wait 2 minutes', 'The Internet light comes back. It just needed to reconnect to the ISP.', true, true),
        ], 'All devices down + router OK locally → router\'s internet side or the ISP.'),
        ticket('Otto', 'My phone says "Connected, no internet". Everyone else is fine.', 'Wi-Fi details: IP 169.254.12.7', [
          S_('Call the ISP', 'The ISP says your line is fine. It is.', false, false, 15),
          S_('Forget the network and reconnect', 'The phone gets 192.168.1.52 from DHCP. Internet works.', true, true),
          S_('Factory reset the router', 'Everybody lost Wi-Fi for an hour. For one phone.', false, false, 35),
        ], '169.254 = no DHCP lease for that device. Fix the one device first.'),
      ] }, 'Use the bottom-up checklist. The lab charges for every unnecessary or risky step.'),
      quiz('Quiz 6: Wi-Fi', q.m6, { time: 300 }),
    ], { surprise: { type: 'moved7pm', text: 'ADVISOR-9000 moved this module to 7:00 PM because the Wi-Fi is "better at night".' } }),
    module('Security basics', 'Passwords, 2FA, phishing and updates: the habits that stop most attacks.', [
      lec('Lecture 10: Passwords and 2FA', `- **Length beats complexity.** "correct-horse-battery-staple-owl" is much stronger than "P@ssw0rd!". Aim for 14+ characters or a 4–5 word random passphrase.
- **One password per site.** When a site leaks, attackers try the same email and password everywhere (credential stuffing).
- **Use a password manager** (Bitwarden, 1Password, the one built into your browser or phone) so you only remember one strong master password.
- **Turn on 2FA** (two-factor authentication) for email, banking and social media. An authenticator app or a security key is safer than SMS.
- **Your email account is the master key**: it can reset every other password. Protect it best.`),
      lec('Lecture 11: Phishing', `Phishing messages try to make you click and type your password into a fake page. Red flags:

- **Urgency or fear:** "your account will be closed in 24 hours".
- **A link to log in.** Check the real address: a look-alike like {{rnybank.com}} (an r and an n, not an m) is not {{mybank.com}}.
- **Unexpected attachments**, especially .zip, .exe or Office files asking to "enable content".
- **Requests for codes or money**, even from a "friend" whose account may be hacked.

**What to do:** do not click. Open the app or type the site address yourself. Never share a 2FA code: no real company asks for it.`),
      video('Video: What is phishing?', '9JD7E4-ITvM', 'How phishing works and how to recognise it.'),
      lab('Lab 3: Phish or legit?', 'sorter', { title: 'Phish or legit?', help: 'Tap a message, then tap the box it belongs in. Then check.', buckets: ['🎣 Phishing', '✅ Probably legit'], cards: [
        { text: '"URGENT: your bank account is locked. Log in here within 1 hour: bank-verify-login.co"', bucket: 0, why: 'Urgency plus a look-alike link.' },
        { text: '"Your parcel is held. Pay $1.99 customs fee at this link."', bucket: 0, why: 'A classic SMS scam: tiny fee to steal card details.' },
        { text: 'Your own bank app shows a notification inside the app about a statement', bucket: 1, why: 'Inside the official app you opened yourself.' },
        { text: '"Hey it\'s Milo, new number. Send me the 6-digit code I just sent you"', bucket: 0, why: 'Nobody needs your code. That code is your account.' },
        { text: 'A login alert email for a sign-in you just did yourself, with no link to click', bucket: 1, why: 'Expected, matches what you did, asks for nothing.' },
        { text: '"You won an iPhone 17! Enter your password to claim"', bucket: 0, why: 'Prize + password request.' },
      ] }, 'Real-world messages, simplified. Read each one like Gary: what does it want you to do?'),
      quiz('Quiz 7: Security', q.m7, { time: 360 }),
    ]),
    module('Backups and the final project', 'Never lose your files, and write a fix-it guide someone at home can actually use.', [
      lec('Lecture 12: Backups', `Drives die, phones get acquired (hi, Prof. Pocketson), laptops fall, and ransomware encrypts everything. A **backup** is the only real fix.

**The 3-2-1 rule:**
- **3** copies of your important data (the original + 2 backups);
- on **2** different kinds of storage (for example the laptop + an external drive);
- **1** copy **offsite** (a cloud service, or a drive at another house).

Use **versioned** backups (File History, Time Machine, most cloud drives keep old versions) so a deleted or encrypted file can be rolled back. Keep at least one backup **disconnected** most of the time, because ransomware encrypts every drive it can reach.

**Test it:** restore one file now and then. A backup you never restored is only a hope.`),
      diagram('Diagram: the 3-2-1 rule', BACKUP),
      video('Video: Data backup, the 3-2-1 rule', 'rFO6NyLIP7M', 'Why three copies, two media and one offsite.'),
      assign('Final project: the family fix-it card', `Write a one-page guide for someone at home who is not technical (a parent, a grandparent, a roommate). It should cover:

- What to try first when "the internet is broken" (in order).
- How to restart properly.
- How to spot a phishing message.
- How their photos are backed up (and what to set up if they are not).

Use simple words. After they read it, Gary should get one fewer ticket.`, { min: 90, keywords: ['restart', 'router', 'wi-fi', 'password', 'phishing', 'backup', 'link', 'cloud'] }),
      quiz('Quiz 8: Backups', q.m8, { time: 240 }),
    ]),
  ],
  midterm: exam('IT 999 Midterm: Modules 1–4', [
    ...q.m1.slice(0, 3), q.m2[0], q.m2[1], q.m2[3], q.m3[1], q.m3[2], q.m4[0], q.m4[1], q.m4[2], q.m4[4],
  ], { time: 1200, tries: 2, after: 4 }),
  final: exam('IT 999 Final Exam', [
    q.m1[0], q.m2[2], q.m3[0], q.m4[3], q.m5[0], q.m5[1], q.m5[2], q.m6[0], q.m6[1], q.m6[2], q.m7[0], q.m7[1], q.m7[2], q.m7[3], q.m8[0], q.m8[1], q.m8[2],
    mcq('One phone shows IP 169.254.x.x; every other device works. First fix?', ['Factory reset the router', 'Forget the network on that phone and reconnect', 'Call the ISP', 'Change the DNS on the router'], 1, 'One device without a DHCP lease: fix that device first.'),
  ], { time: 1800, tries: 2 }),
};
