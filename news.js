/* ============================================================
   RJ's Portfolio — News
   This is the only file you edit to update the News channel.

   TO ADD A LINKEDIN POST
   1. Copy one { ... } block in "posts" and paste it at the top of its group
      (newest first). Keep the comma after the closing } .
      kind decides the order on the site, whatever order the file is in:
        'career' (work, internships, awards, school) always shows first,
        'life'   (clubs, hobbies, personal) next,
        'site'   (new games, site updates) last.
   2. Fill in date, place, title, text and link.
      Optional: label (the chip, default 'LinkedIn'); for a post about the site
      itself use goTo + button instead of link, e.g. goTo: 'games'.
   3. Photos (optional): put the image files in the news/ folder and list them,
      e.g.  photos: ['news/hackathon1.jpg', 'news/hackathon2.jpg'],
      Use JPG or PNG, about 1400px wide. Leave photos: [] for none.
   4. Commit and push. That's it.

   HIGHLIGHTS are the cards under the posts (current role, what's next, etc.).
   "goTo" opens a section of the site. Valid values:
   resume, experience, projects, research, skills, leadership, education,
   awards, plaza, games, news, work, contact
   (projects:cu and research:ga jump straight to one case.)

   TICKER is the scrolling bar at the bottom of the News channel.
   ============================================================ */
window.SITE_NEWS = {

  posts: [
    {
      kind: 'career',
      date: 'Aug 2026',
      place: 'Applied Materials, Billerica',
      title: 'First weeks as an ECD process engineer co-op',
      text: 'Learning how bath chemistry, recipes and tool settings all push on each other, with plenty of cleanroom time in the bunny suit.',
      link: 'https://www.linkedin.com/posts/rjportacion_agtg-ugcPost-7486653899681009664-AguR/',
      photos: ['news/amat.jpg'],
    },
    {
      kind: 'career',
      date: 'Nov 2026',
      place: 'UMass Lowell',
      title: 'Named a Shah Academy Scholar, on the second try',
      text: 'Missed the interview round last year, kept showing up to every event anyway, and got in this year.',
      link: 'https://www.linkedin.com/feed/update/urn:li:activity:7522055447625789440/',
      photos: ['news/shah.jpg'],
    },
    {
      kind: 'life',
      date: 'Nov 2026',
      place: 'Northeastern University',
      title: 'Danced for the first time, at Kamayan 2026',
      text: 'Went on stage with UML TFC in 4 of 5 numbers after five weeks of practice and a hell week that ran to midnight every night.',
      link: 'https://www.linkedin.com/feed/update/urn:li:activity:7528580307722199040/',
      photos: ['news/kamayan.jpg'],
    },
    {
      kind: 'site',
      label: 'New game',
      date: 'Dec 2026',
      place: 'rojann.com',
      title: 'Lucky 37 Casino is open',
      text: 'Fifteen games under one roof: blackjack, baccarat, roulette, craps, three slot machines, video poker, chess, billiards and more. Everything runs on play money, and the house banker spots you another $1,000 whenever you go broke.',
      goTo: 'games',
      button: 'Play Lucky 37 Casino',
    },
    {
      kind: 'site',
      label: 'New game',
      date: 'Dec 2026',
      place: 'rojann.com',
      title: 'Bottoms Up is live: a chip-making mini game',
      text: 'Run a chip sample through a copper plating tool: cleave it, plate it with copper, and find out what your chip can power. Play it in the Games channel.',
      goTo: 'games',
      button: 'Play Bottoms Up',
    },
  ],

  highlights: [
    { label: 'Now', title: 'Wrapping up a process engineering co-op at Applied Materials', when: 'Jul – Dec 2026 · Billerica, MA',
      text: 'Cu electroplating for advanced packaging. Customer wafer fill time cut in half, from 10 hours to 5.', goTo: 'projects:cu', button: 'Open the project case' },
    { label: 'Next', title: 'Joining UMass Lowell’s Core Research Facilities as an incoming nanofabrication engineer', when: 'Jan – May 2027 · Lowell, MA',
      text: 'Lithography, deposition and etch, plus leading a project on superhydrophobic microstructures.', goTo: 'experience', button: 'See the timeline' },
    { label: 'Exploring', title: 'Chip design and digital hardware', when: 'On the horizon',
      text: 'Building on logic design, FPGA work and Quartus Prime.', goTo: 'skills', button: 'See the skills' },
    { label: 'Open to', title: 'Summer/fall 2027 co-ops in semiconductor process, packaging or equipment engineering', when: 'Based in Massachusetts',
      text: 'Or just to talk shop. The quickest way to reach R.J. is the message board.', goTo: 'contact', button: 'Open the message board' },
    { label: 'Spotlight', title: 'Featured in UMass Lowell’s STEP Research Initiative highlights', when: '2025–26 · Ga₂O₃ by LPCVD with Dr. Anhar Bhuiyan',
      text: 'Profiled for growing gallium oxide films for next-generation power electronics.', goTo: 'research:ga', button: 'See the research' },
    { label: 'Fellowship', title: 'Wayfair Applied AI Automation Engineering Fellowship', when: 'Dec 2025 – Feb 2026',
      text: 'Built multi-agent AI workflows, data pipelines and dashboards for market intelligence.', goTo: 'work', button: 'See work history' },
    { label: 'Leadership', title: 'Founded IGNITE at UMass Lowell', when: 'Nov 2025',
      text: 'Built the mission, governance and first mentorship and career-development programs.', goTo: 'leadership', button: 'See leadership' },
  ],

  ticker: [
    'Looking for summer/fall 2027 co-ops in semiconductor process, packaging or equipment engineering',
    'Incoming nanofabrication engineer at UMass Lowell Core Research Facilities (Jan 2027)',
    'Applied Materials co-op: wafer fill time cut 50%',
    'Exploring chip design next',
    'New in Games: Lucky 37 Casino, fifteen games on play money',
    'Also in Games: Bottoms Up, a chip-making mini game',
  ],
};
