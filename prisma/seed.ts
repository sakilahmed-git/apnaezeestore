/**
 * Idempotent seed: owner account, categories, in-house brands, channels,
 * default cart reward tiers. Safe to re-run.
 *
 *   SEED_OWNER_EMAIL=you@example.com SEED_OWNER_PASSWORD='a-long-passphrase' npx prisma db seed
 */
import { PrismaClient, Permission, Role, BrandTier, BrandStatus, ChannelId, RewardType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_OWNER_PASSWORD;
  if (!email || !password) {
    throw new Error('Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD before seeding.');
  }
  if (password.length < 12) {
    throw new Error('SEED_OWNER_PASSWORD must be at least 12 characters.');
  }

  await prisma.employee.upsert({
    where: { email },
    update: {},
    create: {
      name: 'Owner',
      email,
      title: 'Founder / Owner',
      role: Role.OWNER,
      permissions: Object.values(Permission),
      passwordHash: await bcrypt.hash(password, 12),
      mustChangePassword: true,
    },
  });

  const categories = [
    { slug: 'audio-tech', name: 'Audio & Tech' },
    { slug: 'homeware', name: 'Homeware' },
    { slug: 'carry-travel', name: 'Carry & Travel' },
    { slug: 'workspace', name: 'Workspace' },
  ];
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: i },
      create: { ...c, sortOrder: i },
    });
  }

  const inHouse = [
    { slug: 'apnaezee', name: 'ApnaEzee', tagline: 'The house line.' },
    { slug: 'apnaezee-home', name: 'ApnaEzee Home', tagline: 'Considered objects for living spaces.' },
  ];
  for (const b of inHouse) {
    await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {},
      create: { ...b, tier: BrandTier.IN_HOUSE, status: BrandStatus.ACTIVE },
    });
  }

  const channels: Array<{ id: ChannelId; name: string; enabled: boolean }> = [
    { id: ChannelId.WEB, name: 'Web Storefront', enabled: true },
    { id: ChannelId.MOBILE_API, name: 'Mobile App API', enabled: false },
    { id: ChannelId.SOCIAL, name: 'Social Commerce', enabled: false },
    { id: ChannelId.MARKETPLACE, name: 'External Marketplaces', enabled: false },
  ];
  for (const c of channels) {
    await prisma.channelConfig.upsert({ where: { id: c.id }, update: {}, create: c });
  }

  // Thresholds in paise (₹1,499 / ₹2,999). Owner can edit these in the Studio.
  if ((await prisma.cartRewardTier.count()) === 0) {
    await prisma.cartRewardTier.createMany({
      data: [
        { thresholdMinor: 149900, rewardType: RewardType.FREE_SHIPPING, label: 'Free shipping' },
        { thresholdMinor: 299900, rewardType: RewardType.PERCENT_OFF, rewardValue: 10, label: '10% off your bag' },
      ],
    });
  }

  console.log(`Seed complete. Owner login: ${email} (password change required on first sign-in).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
