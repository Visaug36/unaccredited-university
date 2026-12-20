import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    mcq('Gary\'s fix made the problem worse. According to the method, Gary should…', ['Undo the change, then try the next theory', 'Try 5 more fixes at once', 'Restart the router again', 'Blame the printer'], 0),
  ],
  2: [
    mcq('Windows with Fast Startup on: which action fully clears the system\'s running state?', ['Restart', 'Shut down then power on', 'Sleep', 'Closing the lid'], 0),
  ],
  3: [
    mcq('PC fans spin and lights are on, but nothing shows on the screen and it beeps. The most likely area is…', ['RAM or graphics (the beep pattern points to it)', 'The power cable', 'The keyboard', 'Wi-Fi'], 0),
  ],
  4: [
    mcq('A laptop shows IP 169.254.12.3. What is the first thing to check?', ['Its connection to the router/DHCP (Wi-Fi joined? cable?)', 'DNS servers', 'The browser', 'The screen resolution'], 0),
    mcq('ping 192.168.1.1 fails, Wi-Fi shows connected. Where is the problem most likely?', ['Between the device and the router (local network)', 'The DNS server', 'The website', 'The ISP only'], 0),
  ],
  5: [
    fill('Windows command that flushes the DNS cache? (exact command)', ['ipconfig /flushdns'], ''),
    mcq('nslookup example.com returns an IP, but the browser says "site can\'t be reached". DNS is…', ['Probably fine; look at the connection, firewall or the site itself', 'Definitely broken', 'The only possible cause', 'Turned off'], 0),
  ],
  6: [
    mcq('Laptop on 5 GHz is fast next to the router but drops two walls away. Why?', ['5 GHz is faster but has shorter range and goes through walls worse than 2.4 GHz', '5 GHz has longer range', 'Walls only block 2.4 GHz', 'The laptop needs a restart'], 0),
  ],
  7: [
    mcq('Which is strongest?', ['correct-horse-battery-staple-49!', 'Gary2026!', 'P@ssw0rd', 'Qw3rty!!'], 0, 'Length beats tricks.'),
    tf('An SMS code is the strongest kind of 2FA.', false, 'App codes or security keys are stronger than SMS, though SMS is still better than nothing.'),
  ],
  8: [
    mcq('Your backup is an external drive you plug in once a month. Which part of 3-2-1 is still missing?', ['An off-site copy (cloud or another place)', 'A second copy', 'Two kinds of media', 'Nothing'], 0),
  ],
};
