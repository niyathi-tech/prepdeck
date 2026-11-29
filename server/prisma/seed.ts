import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@prepdeck.app';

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

async function main() {
  // The demo account can't log in with a password, only through the "Try the demo" button
  const unusablePassword = await bcrypt.hash(randomBytes(32).toString('hex'), 12);

  const demo = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: { email: DEMO_EMAIL, name: 'Demo', isDemo: true, passwordHash: unusablePassword },
  });

  // Start fresh each time the seed runs
  await prisma.topic.deleteMany({ where: { userId: demo.id } });

  const javascript = await prisma.topic.create({
    data: { userId: demo.id, name: 'JavaScript' },
  });

  const closures = await prisma.topic.create({
    data: { userId: demo.id, name: 'Closures', parentId: javascript.id },
  });

  const note = await prisma.note.create({
    data: { userId: demo.id, topicId: closures.id, title: 'Closures', contentMd: closuresNote },
  });

  await prisma.card.createMany({
    data: closureCards.map((card) => ({
      ...card,
      userId: demo.id,
      topicId: closures.id,
      noteId: note.id,
    })),
  });

  console.log(`Seeded demo user ${DEMO_EMAIL} with 1 note and ${closureCards.length} cards`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
