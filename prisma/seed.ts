import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { serializeInterests } from "../src/lib/profile-mapper";
import type {
  SeedDemoUserInput,
  SeedProfileInput,
} from "../src/types/profile";
import { DEMO_USER, SEED_PROFILES } from "./data/profiles";

const MIN_PROFILES = 30;
const MIN_AGE = 21;
const MAX_AGE = 32;
const MIN_INTERESTS = 3;
const MAX_INTERESTS = 6;

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Check your .env file.");
}

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url }),
});

function validateSeedData(
  demo: SeedDemoUserInput,
  profiles: readonly SeedProfileInput[],
): void {
  if (profiles.length < MIN_PROFILES) {
    throw new Error(
      `Expected at least ${MIN_PROFILES} profiles, found ${profiles.length}.`,
    );
  }

  const ids = new Set<string>([demo.id]);

  for (const profile of profiles) {
    if (ids.has(profile.id)) {
      throw new Error(`Duplicate profile id: ${profile.id}`);
    }
    ids.add(profile.id);

    if (
      !Number.isInteger(profile.age) ||
      profile.age < MIN_AGE ||
      profile.age > MAX_AGE
    ) {
      throw new Error(
        `${profile.id}: age ${profile.age} is outside ${MIN_AGE}-${MAX_AGE}.`,
      );
    }

    const count = profile.interests.length;
    if (count < MIN_INTERESTS || count > MAX_INTERESTS) {
      throw new Error(
        `${profile.id}: needs ${MIN_INTERESTS}-${MAX_INTERESTS} interests, has ${count}.`,
      );
    }
    if (new Set(profile.interests).size !== count) {
      throw new Error(`${profile.id}: duplicate interest tags.`);
    }
  }
}

function toProfileFields(profile: SeedDemoUserInput) {
  return {
    name: profile.name,
    age: profile.age,
    photoUrl: profile.photoUrl,
    bio: profile.bio,
    city: profile.city,
    college: profile.college,
    interestsJson: serializeInterests(profile.interests),
  };
}

async function main(): Promise<void> {
  validateSeedData(DEMO_USER, SEED_PROFILES);

  const likers = SEED_PROFILES.filter((p) => p.hasLikedDemoUser);
  const nonLikerIds = SEED_PROFILES.filter((p) => !p.hasLikedDemoUser).map(
    (p) => p.id,
  );

  await prisma.$transaction(
    async (tx) => {
      await tx.profile.upsert({
        where: { id: DEMO_USER.id },
        create: { id: DEMO_USER.id, ...toProfileFields(DEMO_USER), isDemoUser: true },
        update: { ...toProfileFields(DEMO_USER), isDemoUser: true },
      });

      for (const profile of SEED_PROFILES) {
        const fields = toProfileFields(profile);
        await tx.profile.upsert({
          where: { id: profile.id },
          create: { id: profile.id, ...fields },
          update: fields,
        });
      }

      for (const liker of likers) {
        await tx.swipe.upsert({
          where: {
            fromId_toId: { fromId: liker.id, toId: DEMO_USER.id },
          },
          create: { fromId: liker.id, toId: DEMO_USER.id, direction: "LIKE" },
          update: { direction: "LIKE" },
        });
      }

      // Keep seeded inbound likes in sync if the dataset flags change.
      await tx.swipe.deleteMany({
        where: { toId: DEMO_USER.id, fromId: { in: nonLikerIds } },
      });
    },
    { timeout: 30_000 },
  );

  const [profileCount, inboundLikeCount] = await Promise.all([
    prisma.profile.count(),
    prisma.swipe.count({
      where: { toId: DEMO_USER.id, direction: "LIKE" },
    }),
  ]);

  const candidates = profileCount - 1;
  const percent = ((inboundLikeCount / candidates) * 100).toFixed(1);

  console.log(
    `Seeded ${profileCount} profiles (1 demo user + ${candidates} candidates).`,
  );
  console.log(
    `Inbound likes for ${DEMO_USER.id}: ${inboundLikeCount}/${candidates} (${percent}%).`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });