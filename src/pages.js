/* Titles, descriptions and shared copy. Used by the app and by scripts/prerender.mjs, so search engines and visitors read the same words. */
export const SITE = 'https://desertdevs.ae';
export const EMAIL = 'desertdevs7@gmail.com';
export const PAGES = {
  home: { path: '/', title: 'Desert Devs | The Developer Community in the UAE', desc: 'Desert Devs is a free developer community in the UAE. Find hackathon teammates, get help with code, show your projects and join meetups in Dubai and beyond.' },
  challenges: { path: '/challenges/', nav: 'Challenges', title: 'UAE Hackathons & Coding Challenges 2027 | Desert Devs', h1: 'UAE hackathons and challenges', desc: 'Hackathons and AI challenges you can enter from the UAE, with prizes, deadlines, costs and who can apply. Find teammates in Dubai, Abu Dhabi and Sharjah.', sub: 'Competitions you can enter from the UAE. Read the details, then leave a request if you want teammates.' },
  events: { path: '/events/', nav: 'Events', title: 'UAE Tech Events, Meetups & Hackathons 2027 | Desert Devs', h1: 'Meetups and hackathons', desc: 'Upcoming tech events in Dubai, Abu Dhabi and Sharjah for 2027, plus Desert Devs meetups and hackathons. Register in a minute, no account needed.', sub: 'Developer meetups, hackathons and tech events across the UAE. Ours come first. Register without an account.' },
  showcase: { path: '/showcase/', nav: 'Showcase', title: 'Projects Built by UAE Developers | Desert Devs', h1: 'Showcase', desc: 'Apps, tools and side projects by developers in the UAE. Vote for the ones you like, give feedback and publish your own build.', sub: 'Things people here built. Vote for what you like and tell the maker why.' },
  learn: { path: '/learn/', nav: 'Learn', title: 'Get Coding Help From UAE Developers | Desert Devs', h1: 'Learn from each other', desc: 'Stuck on code? Post what you want to learn with a sample, and a developer in the UAE who knows it can help. Free, and you can say thanks with a coffee.', sub: 'Say what you want to learn and add a sample. Someone who knows it will help.' },
  chat: { path: '/chat/', nav: 'Chat', title: 'UAE Developer Chat Rooms | Desert Devs', h1: 'Developer chat', desc: 'Free chat rooms for developers in the UAE: general, hackathons, AI, mobile, web and careers. Read without an account, sign in with Google to post.', sub: 'Six open rooms: general, hackathons, AI, mobile, web and careers. Read without an account and sign in to post.' },
  news: { path: '/news/', nav: 'News', title: 'UAE Tech & AI News Today | Desert Devs', h1: 'UAE tech news', desc: 'UAE technology, AI and startup headlines from local and regional sources, refreshed through the day, plus the national tech targets worth building towards.', sub: 'Headlines from local and regional sources.' },
  builders: { path: '/builders/', nav: 'Builders', title: 'Find Developers in Dubai & the UAE | Desert Devs', h1: 'UAE builders', desc: 'Find developers in Dubai, Abu Dhabi, Sharjah and every emirate by skill or location. Add your own profile so teammates can find you.', sub: 'Find someone by what they know or where they are.' },
  about: { path: '/about/', title: 'About Desert Devs, the UAE Developer Community', h1: 'About Desert Devs', desc: 'What Desert Devs is, who can join, what it costs and how to take part in the UAE developer community, online and in person.', sub: 'Desert Devs is a free community for people who build software in the UAE.' },
  feedback: { path: '/feedback/', title: 'Send Feedback | Desert Devs', h1: 'Help us improve', desc: 'Tell Desert Devs what to fix, add or keep. It goes straight to the team, and you don\u2019t need an account.', sub: 'Tell us what to fix, what to add or what to keep. You don\u2019t need an account.' },
  rules: { path: '/rules/', title: 'Community Rules | Desert Devs', h1: 'Community rules', desc: 'The rules for posting, chatting and asking for help in the Desert Devs community: be respectful, no spam, protect privacy and follow UAE law.', sub: 'Eight short rules for posts, replies and chat.' },
  privacy: { path: '/privacy/', title: 'Privacy | Desert Devs', h1: 'Privacy', desc: 'What Desert Devs stores when you sign in, post, register for an event or send feedback, who can see it and how to have it deleted.', sub: 'What we store, who can see it and how to have it deleted.' },
};
export const ABOUT = [
  ['What is Desert Devs?', 'A developer community based in the UAE. Members find hackathon teammates, help each other learn, show what they\u2019ve built and meet in person. It covers all seven emirates: Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah and Fujairah.'],
  ['Who can join?', 'Anyone who builds software or wants to start. Mobile, web, AI, data, games, design and product are all welcome, at any level and with any stack. Students are welcome too.'],
  ['How much does it cost?', 'Nothing. Joining, posting, chatting and registering for Desert Devs events here is free. If an event of ours ever has an entry fee, its page will say so. If someone solves your problem you can buy them a coffee, but that\u2019s between the two of you.'],
  ['How do I join?', 'Select Sign in and continue with Google. You can also join the WhatsApp group, or follow @desertdevs7 on Instagram, TikTok and X. You can read everything here and register for events without an account.'],
  ['How do I find a hackathon team in the UAE?', 'Open the Challenges page, pick a competition and post what you need and what you bring. People who want in reply to your request.'],
  ['Do you run meetups and hackathons?', 'The first Desert Devs meetup and hackathon are being planned. Register your interest on the Events page and we\u2019ll email you when the date is set.'],
  ['Do you post jobs?', 'We share openings from other companies. Desert Devs isn\u2019t hiring and never asks for your CV. Apply through the company\u2019s own post.'],
];
export const RULES = [
  ['Be respectful', 'No insults, harassment or discrimination.'],
  ['No spam', 'Share your own projects in Showcase, not repeatedly in Chat.'],
  ['Ask well', 'Say what you tried and add a sample, so people can help.'],
  ['Share only what\u2019s yours to share', 'No pirated content, and no client or employer code.'],
  ['Protect privacy', 'Don\u2019t post passwords, API keys or anyone\u2019s personal details.'],
  ['Jobs are welcome in Careers', 'Name the company and link to the original post. Never ask anyone to pay to apply.'],
  ['Coffee tips are optional', 'Never demand money for help.'],
  ['Follow UAE law', 'Keep illegal, hateful and adult content out.'],
  ['If someone breaks a rule', 'Report the post or message. We may remove it, and repeat offenders can lose access.'],
];
export const PRIVACY = [
  ['When you sign in', 'Google gives us your name, email address and a user ID. Your name and the profile you write are public. Other members can\u2019t see your email address.'],
  ['When you post', 'Projects, requests, replies, votes and chat messages are public, with your name on them. You can delete your own posts and messages.'],
  ['When you register for an event', 'We store the details in the form to run that event. Only Desert Devs organisers can see them.'],
  ['When you send feedback', 'We store your message, and your email address if you add one. A copy reaches our inbox through FormSubmit, an email delivery service that keeps messages for about 30 days.'],
  ['Where it lives', 'Posts, profiles, registrations and feedback are stored in Google Firebase, in a data centre in Doha. Google may process sign-in data in other countries. We count visits with Cloudflare Web Analytics. We don\u2019t show ads or sell your data.'],
  ['Deleting your data', `Email ${EMAIL} from the address you used and tell us what to remove.`],
];
export const challengePage = c => ({ path: `/challenges/${c.id}/`, title: `${c.title}: ${c.prize.startsWith('No ') ? 'Dates, Cost' : 'Prize, Dates'} & How to Enter`, h1: c.title, desc: `${c.title} by ${c.by}. ${c.prize}. ${c.where}. Cost: ${c.cost}. See who can enter, deadlines and find teammates.`.replace('by With', 'with').slice(0, 175) });
export const pathOf = r => PAGES[r]?.path || '/';
