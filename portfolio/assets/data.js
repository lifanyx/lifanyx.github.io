// Site data (all content in one place — edit here to update the site)
window.SITE = {
  owner: "Indie Dev",
  tagline: "Indie developer building iOS mini-games and productivity tools",
  email: "fengyuegame@foxmail.com",
  github: "https://github.com/lifanyx",
  twitter: "https://twitter.com/"
};

window.PROJECTS = [
  { icon: "🏙️", name: "City Builder", category: "Casual", rating: "4.7", downloads: "100K+", desc: "A casual city-building game where you grow a bustling skyline from a single block, one tap at a time.", url: "https://apps.apple.com/app/id6483942042", featured: true },
  { icon: "🐍", img: "assets/icons/smart-greedy-snake.jpg", name: "Smart Greedy Snake", category: "Arcade", rating: "4.8", downloads: "500K+", desc: "A modern twist on the classic snake game with smarter AI rivals and increasingly tricky arenas.", url: "https://apps.apple.com/app/id6478841809", featured: true },
  { icon: "🀄", img: "assets/icons/joy-mahjong.jpg", name: "Joy Mahjong", category: "Puzzle", rating: "4.6", downloads: "1M+", desc: "A relaxing, easy-to-pick-up mahjong experience with clean visuals and satisfying tile matches.", url: "https://apps.apple.com/app/id6478065786", featured: true },
  { icon: "🧩", name: "Mahjong Match Merge", category: "Puzzle", rating: "4.5", downloads: "200K+", desc: "Merge matching mahjong tiles to unlock new levels in this laid-back puzzle loop.", url: "https://apps.apple.com/app/id6478065786", featured: false },
  { icon: "🚗", name: "Draw Parking Pro", category: "Puzzle", rating: "4.7", downloads: "300K+", desc: "Draw the perfect path to guide each car into its parking spot in this brain-teasing puzzle game.", url: "https://apps.apple.com/app/id6503272119", featured: false },
  { icon: "✏️", name: "Stickman Draw Master", category: "Puzzle", rating: "4.6", downloads: "150K+", desc: "Sketch clever solutions to guide the stickman through tricky physics-based challenges.", url: "https://apps.apple.com/app/id6503277579", featured: false }
];

window.POSTS = [
  {
    slug: "from-zero-to-one-first-ios-game",
    title: "How to Ship Your First iOS Game: A Step-by-Step Guide for Solo Developers",
    excerpt: "The complete, actionable path from a blank Xcode project to a live App Store listing — scoping, core loop, submission, and the checklist that keeps you on track.",
    date: "2026-11-20",
    tags: ["Indie Dev", "Tutorial"],
    content: [
      "## Step 1: Scope it down to something you can finish",
      "Every indie project starts with the same dangerous sentence: \u201cHow hard could it be?\u201d The single biggest reason indie games die is scope creep \u2014 starting something too big to ever finish.",
      "Before you write a line of code, write a one-sentence description of your core loop. If you can't describe it in one sentence, it's too big. \u201cSwipe to merge matching tiles into higher numbers\u201d is a game. \u201cA multiplayer RPG with crafting and a story campaign\u201d is a multi-year project.",
      "## Step 2: Build the core loop first",
      "Spend your first two weeks on one question only: does the core mechanic feel good? Build a playable prototype in a weekend, then play it until you're bored. If you're bored in an hour, players will be bored in ten minutes.",
      "Only after the loop feels right should you layer in art, sound, and polish. Mechanics before polish \u2014 this order alone will save you months.",
      "## Step 3: Prepare the store listing you'll need",
      "Submitting to the App Store is its own education, and it's best done early. Here's the concrete checklist:",
      "- App icon (readable at 20px, describes the game instantly)",
      "- 3\u201310 screenshots showing actual gameplay, not menus",
      "- A keyword-rich title (30 chars) and a value-stating subtitle",
      "- The App Privacy questionnaire filled out honestly",
      "- A privacy policy URL (use a generator if you don't have one)",
      "Preparing these before you think you're \u201cready to launch\u201d removes the last-week panic.",
      "## Step 4: Expect the first rejection",
      "The first submission is often rejected \u2014 not for anything dramatic, but a metadata detail you glossed over. Read the cited guideline carefully, fix the root issue (not the symptom), and reply clearly in Resolution Center explaining what changed.",
      "Treat rejection as a checklist item, not a verdict. Almost everyone hits it at least once.",
      "## Step 5: Start marketing before launch",
      "The mistake I see most: building in silence and hoping the store does the work. Set up a simple landing page, start collecting emails, and talk about the game while you build it.",
      "If you're on the fence about your first game: pick something small, finish it, ship it, and learn from the process. The second one gets dramatically easier."
    ]
  },
  {
    slug: "aso-basics-going-global",
    title: "App Store ASO in 2026: The Complete Keyword, Title and Icon Guide",
    excerpt: "A practical App Store optimization guide — how to research keywords, write a title that ranks, and design an icon that converts. With a copy-paste checklist.",
    date: "2026-11-10",
    tags: ["ASO", "Guide"],
    content: [
      "## Why ASO is the highest-leverage marketing you have",
      "Your app competes with millions of others, and the store's search is how most users find you. ASO is not optional \u2014 it's the only marketing channel that keeps working 24/7 without a budget. Get found, or get ignored.",
      "## Step 1: Research keywords like it's your job",
      "List every word a potential player might type to find an app like yours. Then verify what actually ranks: search the store yourself, and note which keywords your direct competitors target.",
      "The most common mistake is chasing high-volume generic keywords (\u201cgame\u201d, \u201cpuzzle\u201d) you'll never rank for. Long-tail, specific keywords (\u201cmahjong merge puzzle\u201d) are winnable and convert better.",
      "## Step 2: Put your best keyword in the title",
      "Your title is the single most important ASO field. Put your strongest keyword in the title itself \u2014 not buried in the description. The subtitle (30 characters) is your second chance: state value, don't repeat the title.",
      "Resist cleverness at the expense of clarity. \u201cSmart Greedy Snake \u2013 Classic Arcade Puzzle\u201d beats \u201cSsssatisfying\u201d every time.",
      "## Step 3: Fill the keyword field to (but not over) 100 characters",
      "The keyword field is a 100-character budget. Dedupe every word, drop stopwords like \u201cthe\u201d and \u201cand\u201d, and separate keywords with commas. Don't waste characters repeating words already in your title.",
      "Use my free ASO Keyword Helper to clean and count your keywords against the limit in real time.",
      "## Step 4: Design an icon that converts",
      "Your icon is the first visual impression in search results, and small changes move downloads measurably. The rules that worked for me:",
      "- Readable at 20px (the size it appears in search)",
      "- Instantly describes the game",
      "- Stands out against competitors in the same category",
      "Run simple A/B tests \u2014 swap colors, simplify shapes \u2014 and watch tap-through move in double digits.",
      "## Step 5: Measure and iterate every month",
      "ASO is not one-and-done. Track impressions, product page views, and downloads in App Store Connect, and revisit your keywords monthly. What ranks today may not rank in three months.",
      "## The ASO checklist",
      "- [ ] Keyword research done and competitor targets noted",
      "- [ ] Strongest keyword in the title",
      "- [ ] Subtitle states value (30 chars)",
      "- [ ] Keyword field deduped and under 100 chars",
      "- [ ] Icon readable at 20px and category-appropriate",
      "- [ ] Screenshots show gameplay, not menus"
    ]
  },
  {
    slug: "monetization-ads-vs-iap",
    title: "Ads vs. In-App Purchases: How to Choose the Right Monetization for Your Game",
    excerpt: "A practical framework for indie developers — rewarded ads, interstitials and IAP compared, with the ROI math and a decision checklist for picking the right model.",
    date: "2026-10-28",
    tags: ["Monetization", "Guide"],
    content: [
      "## There is no single right answer \u2014 but there is a framework",
      "Ask ten indie developers how they make money and you'll get ten answers. The decision comes down to two families: ads and in-app purchases (IAP). Understanding their trade-offs is what separates a sustainable product from a demo.",
      "## Ads: low friction, high volume",
      "Rewarded ads \u2014 where a player chooses to watch an ad for a bonus \u2014 are the most player-friendly option. They preserve the experience and work well in casual games with frequent natural pauses.",
      "Interstitial ads, shown between levels, generate more impressions but hurt retention if overused. The rule of thumb: never interrupt the player's flow, and always offer an ad-free option.",
      "The catch is the math. Ad revenue per user is small (often $0.01\u2013$0.05 per user per session), so ads only make sense at meaningful scale.",
      "## In-app purchases: higher value, higher expectation",
      "IAP \u2014 especially \u201cremove ads\u201d and consumable boosts \u2014 earns far more per user, but it asks more of the game. Players who pay expect depth: more levels, more progression, more reason to stay.",
      "For a deep, replayable game, a well-placed IAP can be transformative. For a lightweight arcade game, it can feel like a paywall and drive users away.",
      "## The ROI math you should run before choosing",
      "The number that matters is LTV vs. CPI:",
      "- LTV (lifetime value) = average revenue per user over their whole life",
      "- CPI (cost per install) = what you pay to acquire one user",
      "If LTV > CPI, you can profitably buy users. If not, focus on organic growth and ASO first. For most casual games, the realistic path is to keep CPI low through store optimization, and gradually raise monetization until the math turns positive.",
      "## The monetization decision checklist",
      "- [ ] Is the game casual (frequent pauses) or deep (long sessions)?",
      "- [ ] Do you have the scale for ads to add up?",
      "- [ ] Does your game have enough depth to justify IAP?",
      "- [ ] Have you included a one-time \u201cremove ads\u201d option?",
      "The most underrated option for indies is a one-time \u201cremove ads\u201d purchase. It's honest, easy to understand, and often outperforms elaborate currency systems in both trust and conversion.",
      "## Instrument it from day one",
      "Whichever you choose, track impressions, conversion rates, and average revenue per daily active user. Data beats instinct \u2014 especially when your instinct is just \u201cads feel safer.\u201d"
    ]
  },
  {
    slug: "surviving-app-review-rejection",
    title: "App Store Rejected? A Step-by-Step Guide to Getting Approved Fast",
    excerpt: "Exactly what to do when Apple rejects your app — read the guideline, fix the root cause, and write a Resolution Center reply that gets you back to 'Ready for Sale'.",
    date: "2026-10-15",
    tags: ["Launch", "Review"],
    content: [
      "## Step 1: Breathe \u2014 rejection is a process step, not a failure",
      "The first rejection stings, no matter how much you tell yourself it's normal. But rejection is not failure \u2014 it's a process step that almost every developer hits at least once. The store is a quality gate, not an adversary.",
      "## Step 2: Read the guideline \u2014 really read it",
      "Your first instinct may be to reply in frustration. Instead, open the exact guideline the reviewer cited and read it slowly. Most rejections are specific and fixable: a missing privacy label, an unclear permission, a metadata mismatch.",
      "The reviewer's message usually names the issue. Your job is to find the precise fix, not to argue the philosophy of the rule.",
      "## Step 3: Fix the root cause, not the symptom",
      "It's tempting to make the smallest possible change and resubmit. Resist that. If the root cause is unclear metadata, rewrite it properly. If it's a privacy gap, close it honestly.",
      "A rushed patch often triggers a second rejection \u2014 which costs more time than doing it right the first time.",
      "## Step 4: Write a clear Resolution Center reply",
      "When you resubmit, use the Resolution Center to explain exactly what you changed and why it addresses the guideline. Keep it short:",
      "- What the issue was",
      "- What you changed",
      "- A screenshot where relevant",
      "A clear, professional note signals that you understood the feedback and took it seriously. In my case, the app was approved within 24 hours of a clean resubmission.",
      "## The rejection recovery checklist",
      "- [ ] Re-read the exact guideline cited",
      "- [ ] Identified the root cause (not just the symptom)",
      "- [ ] Applied a complete fix, not a patch",
      "- [ ] Wrote a concise Resolution Center note",
      "- [ ] Resubmitted and tracked status",
      "## How to avoid rejections in the first place",
      "Prevention beats recovery. Read the guidelines before you build, fill out every metadata field carefully, and complete the privacy questionnaire honestly. Treat each rejection as a checklist item rather than a verdict."
    ]
  },
  {
    slug: "indie-dev-time-management",
    title: "Time Management for Solo Indie Developers: A System That Actually Works",
    excerpt: "Without a boss or a team, your only scarce resource is focus. Here's a practical timeboxing system to ship consistently while holding down a day job.",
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
    title: "User Acquisition for Casual Games: A Beginner's Guide to Buying Users Profitably",
    excerpt: "Paid user acquisition, broken into three questions every indie should answer: where do players come from, what does a user cost, and when is it actually worth it.",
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
  { icon: "🔢", name: "ASO Keyword Helper", desc: "Clean and dedupe App Store keywords with a live 100-character counter.", url: "tools/aso-keywords.html" },
  { icon: "✅", name: "App Launch Checklist", desc: "A step-by-step checklist to ship your iOS app without missing a step.", url: "tools/app-launch-checklist.html" },
  { icon: "📄", name: "Privacy Policy Generator", desc: "Answer a few questions and generate a clean privacy policy draft for your app.", url: "tools/privacy-policy.html" }
];
