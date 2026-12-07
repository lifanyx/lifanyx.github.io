// Site data (all content in one place — edit here to update the site)
window.SITE = {
  owner: "Indie Dev",
  tagline: "Indie developer building iOS mini-games and productivity tools",
  email: "fengyuegame@foxmail.com",
  github: "https://github.com/lifanyx",
  twitter: "https://twitter.com/"
};

window.PROJECTS = [
  { icon: "🏙️", name: "City Builder", desc: "A casual city-building game where you grow a bustling skyline from a single block, one tap at a time.", url: "https://apps.apple.com/app/id6483942042", featured: true },
  { icon: "🐍", img: "assets/icons/smart-greedy-snake.jpg", name: "Smart Greedy Snake", desc: "A modern twist on the classic snake game with smarter AI rivals and increasingly tricky arenas.", url: "https://apps.apple.com/app/id6478841809", featured: true },
  { icon: "🀄", img: "assets/icons/joy-mahjong.jpg", name: "Joy Mahjong", desc: "A relaxing, easy-to-pick-up mahjong experience with clean visuals and satisfying tile matches.", url: "https://apps.apple.com/app/id6478065786", featured: true },
  { icon: "🧩", name: "Mahjong Match Merge", desc: "Merge matching mahjong tiles to unlock new levels in this laid-back puzzle loop.", url: "https://apps.apple.com/app/id6478065786", featured: false },
  { icon: "🚗", name: "Draw Parking Pro", desc: "Draw the perfect path to guide each car into its parking spot in this brain-teasing puzzle game.", url: "https://apps.apple.com/app/id6503272119", featured: false },
  { icon: "✏️", name: "Stickman Draw Master", desc: "Sketch clever solutions to guide the stickman through tricky physics-based challenges.", url: "https://apps.apple.com/app/id6503277579", featured: false }
];

window.POSTS = [
  {
    slug: "from-zero-to-one-first-ios-game",
    title: "From 0 to 1: Building My First iOS Mini-Game as an Indie Developer",
    excerpt: "A full retrospective on taking an idea from a blank Xcode project to a live App Store listing — including the parts nobody warns you about.",
    date: "2026-11-20",
    tags: ["Indie Dev", "Retrospective"],
    content: [
      "## The idea that refused to go away",
      "Every indie project starts with the same dangerous sentence: \u201cHow hard could it be?\u201d For me it was a simple puzzle game. No multiplayer, no backend, no in-app economy \u2014 just a core loop I could describe in one sentence.",
      "That constraint turned out to be the most important decision I made. By scoping the first game down to something I could actually finish, I gave myself a real chance of shipping.",
      "## Building the core loop first",
      "I spent the first two weeks ignoring polish and focusing on one thing: does the core mechanic feel good? I built a playable prototype in a weekend, then played it until I was bored \u2014 because if I got bored in an hour, players would get bored in ten minutes.",
      "Only after the loop felt right did I start layering in art, sound and juice. This order \u2014 mechanics before polish \u2014 is the single biggest lesson I'd pass on.",
      "## The launch nobody sees coming",
      "Submitting to the App Store was its own education. Screenshots, keywords, privacy labels, the \u201cApp Privacy\u201d questionnaire \u2014 none of it is glamorous, and all of it is mandatory.",
      "The first submission was rejected. Not for anything dramatic \u2014 a metadata detail I'd glossed over. Fixing it took ten minutes, but the emotional whiplash of that first rejection taught me to read the guidelines like a checklist, not a formality.",
      "## What I'd do differently",
      "Looking back, I'd start marketing before writing a single line of code. I'd set up a simple landing page, start collecting emails, and talk about the game while building it \u2014 instead of building in silence and hoping the store would do the work.",
      "If you're on the fence about your first game: pick something small, finish it, ship it, and learn from the process. The second one gets easier."
    ]
  },
  {
    slug: "aso-basics-going-global",
    title: "ASO Basics for Going Global: Keywords, Titles and Icons",
    excerpt: "What I learned the hard way about App Store optimization — keyword research, title strategy and the icon tests that actually moved the needle.",
    date: "2026-11-10",
    tags: ["ASO", "Going Global"],
    content: [
      "## App Store optimization is not optional",
      "The moment your app goes live, it's competing with millions of others for attention. You can have a great game, but if nobody can find it, nobody will play it. ASO is how you get found.",
      "## Start with keyword research",
      "Before writing your title or subtitle, list every word a potential player might type to find an app like yours. Then check what actually ranks \u2014 search the store yourself, and note which keywords your direct competitors are targeting.",
      "A common mistake is chasing high-volume generic keywords (\u201cgame\u201d, \u201cpuzzle\u201d) that you'll never rank for. Long-tail, specific keywords (\u201cmahjong merge puzzle\u201d) convert better and are winnable.",
      "## Titles and subtitles carry the most weight",
      "Your title is the single most important ASO field. Put your strongest keyword in the title itself, not buried in the description. The subtitle (30 characters) is your second chance \u2014 use it to state value, not repeat the title.",
      "Resist the urge to make the title clever at the expense of clarity. \u201cSmart Greedy Snake \u2013 Classic Arcade Puzzle\u201d beats \u201cSsssatisfying\u201d every time.",
      "## The icon is a conversion machine",
      "Your icon is the first visual impression in search results, and small design decisions move downloads measurably. I ran simple A/B tests \u2014 swapping colors, simplifying shapes \u2014 and saw double-digit changes in tap-through.",
      "The rule that worked for me: an icon should be readable at 20px, instantly describe the game, and stand out against competitors' icons in the same category.",
      "## Measure and iterate",
      "ASO is not a one-time task. Track impressions, product page views and downloads in App Store Connect, and revisit your keywords every month. What ranks today may not rank in three months."
    ]
  },
  {
    slug: "monetization-ads-vs-iap",
    title: "Monetization for Indie Developers: Ads vs. In-App Purchases",
    excerpt: "A frank comparison of rewarded ads, interstitials and in-app purchases — and how I decide which fits a given game.",
    date: "2026-10-28",
    tags: ["Monetization"],
    content: [
      "## There is no single right answer",
      "Ask ten indie developers how they make money and you'll get ten answers. But the decision usually comes down to two families: ads and in-app purchases (IAP). Understanding their trade-offs is what separates a sustainable product from a demo.",
      "## Ads: low friction, high volume",
      "Rewarded ads \u2014 where a player chooses to watch an ad for a bonus \u2014 are the most player-friendly option. They preserve the experience and work well in casual games with frequent natural pauses.",
      "Interstitial ads, shown between levels, generate more impressions but hurt retention if overused. My rule of thumb: never interrupt the player's flow, and always offer an ad-free option.",
      "The catch: ad revenue per user is small, so ads only make sense at meaningful scale. For a niche game, the math rarely adds up.",
      "## In-app purchases: higher value, higher expectation",
      "IAP \u2014 especially \u201cremove ads\u201d and consumable boosts \u2014 earns far more per user, but it asks more of the game. Players who pay expect depth: more levels, more progression, more reason to stay.",
      "For a deep, replayable game, a well-placed IAP can be transformative. For a lightweight arcade game, it can feel like a paywall and drive users away.",
      "## How I decide",
      "My framework is simple: match the monetization to the player's relationship with the game. Session length, depth of progression, and whether the game is competitive all point toward one model or the other.",
      "And the most underrated option for indies: a one-time \u201cremove ads\u201d purchase. It's honest, easy to understand, and often outperforms elaborate currency systems in trust and conversion.",
      "## Test before you commit",
      "Whichever you choose, instrument it from day one. Know your impressions, your conversion rates, your average revenue per daily active user. Data beats instinct \u2014 especially when your instinct is just \u201cads feel safer.\u201d"
    ]
  },
  {
    slug: "surviving-app-review-rejection",
    title: "What I Did After My App Was Rejected by Review",
    excerpt: "A step-by-step account of handling an App Store rejection: reading the guideline, fixing the real issue, and getting back to 'Ready for Sale'.",
    date: "2026-10-15",
    tags: ["Launch", "Review"],
    content: [
      "## The email nobody wants",
      "The first rejection stings, no matter how much you tell yourself it's normal. The message arrives, you open it with your stomach in knots, and the guideline reference looks like a foreign language.",
      "Step one: breathe. Rejection is not failure \u2014 it's a process step that almost every developer hits at least once.",
      "## Read the guideline \u2014 really read it",
      "My first instinct was to reply in frustration. Instead, I opened the exact guideline the reviewer cited and read it slowly. Most rejections are specific and fixable: a missing privacy label, an unclear permission, a metadata mismatch.",
      "The reviewer's message usually names the issue. Your job is to find the precise fix, not to argue the philosophy of the rule.",
      "## Fix the real issue, not the symptom",
      "It's tempting to make the smallest possible change and resubmit. Resist that. If the root cause is unclear metadata, rewrite it properly. If it's a privacy gap, close it honestly. A rushed patch often triggers a second rejection \u2014 which costs more time than doing it right the first time.",
      "## Communicate clearly in Resolution Center",
      "When you resubmit, use the Resolution Center to explain exactly what you changed and why it addresses the guideline. A clear, professional note signals that you understood the feedback and took it seriously.",
      "I kept my reply short: what the issue was, what I changed, and a screenshot where relevant. The app was approved within 24 hours.",
      "## What this taught me",
      "Review is not an adversary \u2014 it's a quality gate that protects the store's trust. Going in prepared: read the guidelines before you build, fill out every metadata field carefully, and treat a rejection as a checklist item rather than a verdict."
    ]
  },
  {
    slug: "indie-dev-time-management",
    title: "Time Management for Solo Indie Developers",
    excerpt: "Without a boss or a team, your only scarce resource is focus. Here's the system I use to ship consistently while holding down a day job.",
    date: "2026-09-28",
    tags: ["Indie Dev", "Productivity"],
    content: [
      "## The real problem is not time, it's context",
      "As a solo developer you wear every hat: designer, coder, marketer, support. The myth is that you don't have enough time. The reality is that you lose more time switching between roles than you spend actually working.",
      "Every time you jump from writing code to answering email to tweaking an icon, your brain pays a context-switching tax. Reduce the switches and the hours you do have go dramatically further.",
      "## Timebox everything, including the fun parts",
      "I divide my week into fixed blocks: coding, marketing, support, and \u2014 just as important \u2014 rest. Each block has a hard start and end. When the coding block ends, I stop, even if I'm mid-flow. That boundary is what makes the next block productive instead of guilty.",
      "The temptation is to let \u201cflow\u201d run forever and starve everything else. But an indie project dies from the work you never get to, not from stopping at a good point.",
      "## Ship in small, boring increments",
      "The most reliable trick I know is to define a \u201cshippable unit\u201d before I start: one feature, one bug fix, one article. Not a vague \u201cwork on the game\u201d, but something I can point to and say it's done.",
      "Small increments create momentum. Momentum, not motivation, is what carries a solo project through the long middle when nobody is watching.",
      "## Protect your energy like an asset",
      "Time management is really energy management. I schedule my hardest thinking \u2014 architecture, level design, writing \u2014 for when I'm freshest, and save mechanical tasks like asset cleanup or metadata entry for when I'm tired.",
      "The goal isn't to squeeze more hours out of the day. It's to make the hours you already have actually move the project forward."
    ]
  },
  {
    slug: "casual-game-user-acquisition-basics",
    title: "User Acquisition for Casual Games: A Beginner's Field Notes",
    excerpt: "Paid user acquisition sounds intimidating until you break it into three questions: where do players come from, what does a user cost, and when is it worth it.",
    date: "2026-09-12",
    tags: ["Marketing", "Going Global"],
    content: [
      "## You don't need a marketing team to start",
      "User acquisition (UA) is just a fancy name for \u201cgetting people to download your game.\u201d For a casual game, the basics are approachable, and you can test them with a budget smaller than your monthly coffee spend.",
      "The first principle: don't buy users until you know your numbers. If you can't yet answer \u201chow much is one player worth,\u201d spend your time on ASO and product instead.",
      "## Know your LTV before you spend a dollar",
      "The math that matters is simple: if a player earns you $0.30 on average over their lifetime (LTV), then paying $0.50 per install (CPI) means you lose money on every user. Acquiring users at a loss only works if retention and monetization are strong enough to recover it.",
      "For most casual games, the realistic path is: keep CPI low through good store optimization and organic reach, and gradually raise monetization until the unit economics turn positive.",
      "## Start with the channels that match casual games",
      "Rewarded-video networks and playable ads convert well for casual games because the ad itself lets players sample the gameplay. A playable that shows your core loop in five seconds often outperforms a static banner by several times.",
      "Social platforms and app-install campaigns are also worth testing, but start small, measure everything, and kill what doesn't work quickly.",
      "## Measure what actually matters",
      "Install count is vanity. What matters is the funnel: install → first session → day-1 retention → monetization. A campaign with fewer installs but higher retention is almost always better than a flood of users who open the game once and leave.",
      "My rule: define success before launching any campaign, track it honestly, and treat every dollar as a question you're asking the market \u2014 not a bet you're hoping to win."
    ]
  }
];

window.TOOLS = [
  { icon: "⏱️", name: "Pomodoro Timer", desc: "A simple focus timer with 25-minute work sessions and short breaks.", url: "tools/pomodoro.html" },
  { icon: "🎲", name: "Decision Picker", desc: "Add your options, spin the wheel, and end indecision with one click.", url: "tools/decision-picker.html" },
  { icon: "📄", name: "Privacy Policy Generator", desc: "Answer a few questions and generate a clean privacy policy draft for your app.", url: "tools/privacy-policy.html" },
  { icon: "🔢", name: "ASO Keyword Helper", desc: "Paste your keywords to dedupe, clean and organize them for App Store optimization.", url: "tools/aso-keywords.html" }
];
