/**
 * Answer templates for the story bank. Each template fills the answer boxes with a skeleton:
 * replace everything in [brackets] with your own details. The example shows the shape of a
 * finished answer. It is made up, so never use it as your own story.
 */
export interface StoryTemplate {
  /** Skeleton per answer box: `text` for free answers, s / t / a / r for STAR answers */
  fields: Record<string, string>;
  /** Things that make this answer land */
  tips: string[];
  /** A short finished answer, to show the shape */
  example: string;
}

const star = (s: string, t: string, a: string, r: string) => ({ s, t, a, r });

export const TEMPLATES: Record<string, StoryTemplate> = {
  intro: {
    fields: {
      text: `Present: I'm a [final-year B.Tech / degree] student in [branch] at [college], focused on [area, e.g. backend and machine learning].

Past: I've built [project 1], which [what it does and one number]. I also [project 2 / internship / course], where I learned [skill].

Why this role: I'm looking for [kind of role] because [reason], and [company]'s work on [specific product or team] fits that.`,
    },
    tips: ['Present, past, then why this role. About 90 seconds', 'One number per project', 'End on the role, so the next question is about you fitting it'],
    example:
      "I'm a final-year computer science student, focused on backend development. My main project is a study tracker that syncs progress to MongoDB for a few hundred practice problems, and I built its login and API myself. I've also finished the IBM AI Engineering courses, where I built a small RAG app. I'm looking for a backend role where I can ship real features early, and your payments team's work on reliability is exactly the kind of problem I want to learn on.",
  },
  'why-company': {
    fields: {
      text: `The product: I use / follow [product], and I like [specific thing].

The work: This role works on [team / tech], which matches what I've been building: [your project or skill].

Growth: I want to get better at [skill], and [company] is known for [mentorship / scale / engineering culture, with one real detail].`,
    },
    tips: ['Name something specific from their site, blog or product', 'Link it to something you have already done', 'Avoid salary, brand name or location as the main reason'],
    example:
      "I use your app every week, and I noticed how fast search feels even on a slow connection. The role is on the search platform team, and I've spent the last few months on caching and indexing in my own projects. I'd like to learn how that works at real scale, and your engineering blog posts on how you test performance made me want to work with this team.",
  },
  'proud-project': {
    fields: star(
      'For [course / hackathon / personal need], I built [project], which [what it does] for [who uses it].',
      'I was responsible for [your part], and the goal was [measurable goal].',
      'First I [step 1]. The hard part was [challenge], so I [decision and why]. I also [step 3, testing or deploying].',
      'It [result with a number: users, speed, accuracy, grade]. I learned [lesson], and next time I would [improvement].',
    ),
    tips: ['Pick the project you can go deepest on, they will ask follow-ups', 'Say "I", not "we", for your part', 'Know the trade-offs you made'],
    example:
      'For my final-year project I built a practice tracker for interview prep. I owned the backend and login. The hard part was keeping progress in sync across devices, so I stored one validated state document per user and merged old saves safely. Around 40 classmates used it before placements, and I learned how much validation on load prevents bugs later.',
  },
  'hard-problem': {
    fields: star(
      'While working on [project], [what broke or what was hard].',
      'I needed to [goal] by [deadline or constraint].',
      'I narrowed it down by [how you debugged or researched]. I considered [option A] and [option B], and chose [choice] because [reason].',
      'It [fixed / improved by a number]. Since then I [habit you kept, e.g. writing a test first].',
    ),
    tips: ['Explain why it was hard, not just what it was', 'Show the options you weighed', 'Prove it worked'],
    example:
      'My app crashed for some users after an update. I needed to fix it before a demo two days later. Logs showed it only failed for accounts created before the update, so the old saved data was missing new fields. I compared migrating every record with filling defaults on load, and chose defaults on load because it was safer and covered future changes. The crash stopped, and I now test every change against an old saved record.',
  },
  failure: {
    fields: star(
      'In [project / role], I [what went wrong, said plainly].',
      'I was responsible for [your part].',
      'I owned it by [telling the team / fixing the immediate problem]. Then I [what you changed in how you work].',
      'The result was [how it ended]. Since then I [the new habit], and it helped when [later example].',
    ),
    tips: ['A real mistake, not a disguised strength', 'Spend most of the time on what you changed', 'End with proof the change stuck'],
    example:
      'In a team project I promised a feature by Friday without checking how long the database part would take, and I missed the date. I told the team on Thursday instead of Friday night and cut the feature to the part that worked. After that I break work into small pieces and estimate each before committing, and the next two deadlines in that project were on time.',
  },
  conflict: {
    fields: star(
      'On [project], a teammate and I disagreed about [the decision].',
      'We had to decide [what] before [deadline].',
      'I asked them to explain their view and [what you learned from listening]. Then I suggested we [compare with data / build a small test / ask the mentor].',
      'We went with [decision] because [reason]. We [still work well together / finished on time].',
    ),
    tips: ['Disagree about the work, never the person', 'Show you listened first', 'Settle it with facts, and show the relationship survived'],
    example:
      'In a hackathon my teammate wanted to use a new framework and I wanted the one we knew. Instead of arguing, we each spent 30 minutes building the login page in our choice. Mine was done and working, theirs was half done, so we agreed to use the familiar one and try theirs after the event. We finished in time and placed second.',
  },
  ownership: {
    fields: star(
      'In [club / team / project], I noticed [problem nobody was handling].',
      'Nobody had asked me to, but [why it mattered].',
      'I [steps you took], and I got others involved by [how].',
      'As a result [outcome with a number]. It became [a regular practice / the way the team works].',
    ),
    tips: ['Something nobody asked you to do', 'Show how you brought others along', 'Leadership without a title counts'],
    example:
      'In my coding club, new members stopped coming after two weeks. Nobody owned onboarding, so I wrote a starter guide and paired each new member with a senior for their first contest. Retention after a month went from about 30% to over 60%, and the club now runs the pairing every semester.',
  },
  deadline: {
    fields: star(
      'For [project], we had [time] to deliver [what].',
      'My part was [your part].',
      'I listed everything, cut [what you cut] because [reason], and focused on [the must-haves]. I [how you managed time].',
      'We shipped [what] on time, and [what happened after, e.g. added the rest later].',
    ),
    tips: ['Show how you chose what to cut', 'Quality held where it mattered', 'Say what you added afterwards'],
    example:
      'We had 48 hours in a hackathon to build a working app. I wrote the must-haves on one card and moved everything else to a later list, including dark mode and a settings page. We shipped login, the core feature and a demo on time, and added the rest the following week.',
  },
  'learn-fast': {
    fields: star(
      'For [project / course], I needed to learn [tool / topic], which I had never used.',
      'I had [time] before [deadline].',
      'I started with [official docs / a small tutorial], built [a tiny version], then [applied it to the real thing]. When stuck I [how you got unstuck].',
      'I [delivered what], and I now use [it] in [later work].',
    ),
    tips: ['Your courses and side projects are good material', 'Show a method: docs, small prototype, then the real thing', 'End with how you still use it'],
    example:
      'I needed MongoDB for my project and had only used SQL. I had a week. I read the official getting-started guide, built a tiny notes app in a day, then moved my project’s storage over. Sign-up and saved progress worked by the end of the week, and I have used it in two projects since.',
  },
  feedback: {
    fields: star(
      'After [presentation / code review / internship task], [who] told me [specific feedback].',
      'I wanted to [improve that thing].',
      'I [concrete change you made], and I checked my progress by [how].',
      'Next time [what improved], and [who] noticed [how you know].',
    ),
    tips: ['Specific feedback, specific change', 'Not defensive', 'Show the result'],
    example:
      'In my first code review, a senior said my functions were too long to review. I started splitting work into functions that each did one thing and wrote a short comment on why, not what. My next pull request was approved with only one comment, and reviews became much faster.',
  },
  beyond: {
    fields: star(
      'While working on [task], I noticed [opportunity].',
      'The task only required [the minimum].',
      'I also [the extra thing you did], and I [made sure it did not delay the main task].',
      'This [outcome with a number], and [who] [used / adopted] it.',
    ),
    tips: ['Extra effort that changed the outcome', 'Did not hurt the main task'],
    example:
      'My assignment was to build a feature, but I noticed every teammate set up the project by hand and it took an hour. I wrote a one-command setup script on the side. New setup dropped to five minutes and the whole class started using it.',
  },
  ambiguity: {
    fields: star(
      'I was asked to [vague request] without clear requirements.',
      'I needed to [deliver what] by [when].',
      'I [asked targeted questions / looked at similar solutions], wrote down my assumptions, and built [a small first version] to get feedback.',
      'The feedback showed [what changed], and the final version [outcome].',
    ),
    tips: ['Show progress before you have every answer', 'Write down assumptions and check them early'],
    example:
      'My professor asked for "a dashboard for the lab" with no details. I asked three lab members what they checked daily, wrote my assumptions down, and showed a rough version in two days. They actually cared about equipment bookings, not usage charts, so I changed direction early and the lab still uses it.',
  },
  strengths: {
    fields: {
      text: `Strength: [one strength], for example when I [short proof].

Weakness: [real weakness]. It showed when [example]. I'm working on it by [specific action], and [early progress].`,
    },
    tips: ['One strength with proof', 'A real weakness, not "perfectionism"', 'Spend the weakness answer on what you are doing about it'],
    example:
      "My strength is finishing things: I've shipped three projects end to end, including deployment. My weakness is that I used to stay quiet in group discussions when I disagreed. I've started writing my point down before meetings and saying it early, and in my last team project I pushed back on a design that would have cost us a week.",
  },
  future: {
    fields: {
      text: `In five years I want to be [the kind of engineer: e.g. someone who owns a system end to end].

I'd like to get there by [skills you will build], and by taking on [more responsibility, e.g. mentoring, leading features].

This role helps because [link to the role].`,
    },
    tips: ['Growth in skill and responsibility', 'Tie it to this role, not to leaving it'],
    example:
      'In five years I want to own a backend system end to end and mentor newer engineers. I plan to get there by going deep on distributed systems and taking on bigger features each year. Starting on your platform team gives me exactly that kind of problem early.',
  },
  questions: {
    fields: {
      text: `1. What does a new engineer on this team work on in their first three months?
2. How is success measured for this role in the first year?
3. What is the team working on that you are most excited about?
4. [A question about something specific you read about the company]`,
    },
    tips: ['Always ask at least two', 'Ask about the work and the team, not leave or salary, in the first rounds', 'One question that shows you researched them'],
    example:
      'What does a new engineer work on in the first three months? How do you decide when a feature is good enough to ship? I read about your move to event-driven services last year: what was the hardest part?',
  },
};
