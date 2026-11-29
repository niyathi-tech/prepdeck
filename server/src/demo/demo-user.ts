import { randomUUID } from 'node:crypto';
import { prisma } from '../db.js';

const DEMO_LIFETIME_MS = 24 * 60 * 60 * 1000;

const closuresNote = `A closure is a function that remembers the variables from the scope it was created in, even after that scope has finished running.

\`\`\`js
function makeCounter() {
  let count = 0;
  return () => ++count;
}

const next = makeCounter();
next(); // 1
next(); // 2
\`\`\`

\`count\` isn't global and isn't recreated on each call. The arrow function keeps a reference to it.

Where it shows up: private state, event handlers, \`setTimeout\` callbacks, memoization.

Classic gotcha: \`var\` in a loop shares one variable, so every callback sees the last value. \`let\` creates a new binding per iteration.`;

const closureCards = [
  {
    front: 'What is a closure?',
    back: 'A function plus the variables from the scope it was created in. It can still read and change them after that scope has returned.',
  },
  {
    front: 'Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))` log 3, 3, 3?',
    back: '`var` is function-scoped, so all three callbacks share one `i`. By the time they run, the loop is done and `i` is 3. Using `let` gives each iteration its own `i`.',
  },
  {
    front: 'Name two practical uses of closures.',
    back: 'Private state (e.g. a counter or cache that nothing else can touch) and callbacks that need context, like event handlers or `setTimeout`.',
  },
];

const publicUser = { id: true, name: true, email: true, isDemo: true } as const;

// Every visitor gets their own copy, so nobody can mess up the demo for anyone else.
// IDs are made up front so everything goes to the database in one batch.
export async function createDemoUser() {
  const userId = randomUUID();
  const javascriptId = randomUUID();
  const closuresId = randomUUID();
  const noteId = randomUUID();

  const [user] = await prisma.$transaction([
    prisma.user.create({
      data: {
        id: userId,
        email: `demo-${userId}@prepdeck.app`,
        name: 'Demo',
        isDemo: true,
        passwordHash: '!', // never matches; demo accounts can't log in with a password
      },
      select: publicUser,
    }),
    prisma.topic.create({ data: { id: javascriptId, userId, name: 'JavaScript' } }),
    prisma.topic.create({
      data: { id: closuresId, userId, name: 'Closures', parentId: javascriptId },
    }),
    prisma.note.create({
      data: { id: noteId, userId, topicId: closuresId, title: 'Closures', contentMd: closuresNote },
    }),
    prisma.card.createMany({
      data: closureCards.map((card) => ({ ...card, userId, topicId: closuresId, noteId })),
    }),
  ]);

  return user;
}

export function deleteExpiredDemoUsers() {
  return prisma.user.deleteMany({
    where: { isDemo: true, createdAt: { lt: new Date(Date.now() - DEMO_LIFETIME_MS) } },
  });
}
