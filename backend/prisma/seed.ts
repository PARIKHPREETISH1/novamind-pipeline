import { PrismaClient, Persona } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedContact {
  firstName: string;
  lastName: string;
  email: string;
  persona: Persona;
}

const contacts: SeedContact[] = [
  // STRATEGIST (10)
  { firstName: "Alexandra", lastName: "Chen", email: "a.chen@sunsetcreative.co", persona: "STRATEGIST" },
  { firstName: "Marcus", lastName: "Williams", email: "marcus@prismstudios.io", persona: "STRATEGIST" },
  { firstName: "Priya", lastName: "Nair", email: "p.nair@apexagency.com", persona: "STRATEGIST" },
  { firstName: "David", lastName: "Goldstein", email: "david.g@northstarbranding.com", persona: "STRATEGIST" },
  { firstName: "Rachel", lastName: "Okafor", email: "rachel@luminousgroup.co", persona: "STRATEGIST" },
  { firstName: "Kenji", lastName: "Tanaka", email: "kenji@visioncraft.jp", persona: "STRATEGIST" },
  { firstName: "Sofia", lastName: "Morales", email: "sofia.m@elevatecreative.co", persona: "STRATEGIST" },
  { firstName: "Benjamin", lastName: "Harper", email: "ben@stratford.agency", persona: "STRATEGIST" },
  { firstName: "Ling", lastName: "Zhang", email: "ling.z@summitdesign.cn", persona: "STRATEGIST" },
  { firstName: "Natasha", lastName: "Ivanova", email: "natasha@boldcollective.ru", persona: "STRATEGIST" },

  // BUILDER (10)
  { firstName: "Jordan", lastName: "Park", email: "jordan@buildflow.dev", persona: "BUILDER" },
  { firstName: "Sam", lastName: "Torres", email: "sam.t@automatelab.co", persona: "BUILDER" },
  { firstName: "Lena", lastName: "Fischer", email: "lena@operationsco.de", persona: "BUILDER" },
  { firstName: "Raj", lastName: "Patel", email: "raj.p@devfactory.in", persona: "BUILDER" },
  { firstName: "Emily", lastName: "Nakamura", email: "emily.n@systemsync.io", persona: "BUILDER" },
  { firstName: "Andrei", lastName: "Volkov", email: "andrei@codeforge.dev", persona: "BUILDER" },
  { firstName: "Dana", lastName: "Wright", email: "dana.w@pipelineops.co", persona: "BUILDER" },
  { firstName: "Tomás", lastName: "Herrera", email: "tomas@stackcraft.lat", persona: "BUILDER" },
  { firstName: "Yuki", lastName: "Sato", email: "yuki.s@techloom.jp", persona: "BUILDER" },
  { firstName: "Grace", lastName: "Kim", email: "grace@integratehq.com", persona: "BUILDER" },

  // EXPLORER (10)
  { firstName: "Tyler", lastName: "Brooks", email: "tylerb@freelance.me", persona: "EXPLORER" },
  { firstName: "Mia", lastName: "Johnson", email: "mia.j@creativepod.io", persona: "EXPLORER" },
  { firstName: "Carlos", lastName: "Rivera", email: "carlos.r@soloagency.lat", persona: "EXPLORER" },
  { firstName: "Aisha", lastName: "Mohammed", email: "aisha@wanderwork.co", persona: "EXPLORER" },
  { firstName: "Finn", lastName: "O'Brien", email: "finn@pixelwild.ie", persona: "EXPLORER" },
  { firstName: "Luna", lastName: "Bergström", email: "luna@creativehustle.se", persona: "EXPLORER" },
  { firstName: "Zara", lastName: "Ali", email: "zara.a@makerstudio.pk", persona: "EXPLORER" },
  { firstName: "Noah", lastName: "Evans", email: "noah.e@sideproject.dev", persona: "EXPLORER" },
  { firstName: "Isla", lastName: "Campbell", email: "isla@brightideas.nz", persona: "EXPLORER" },
  { firstName: "Leo", lastName: "Dubois", email: "leo.d@nomadcreative.fr", persona: "EXPLORER" },
];

async function main() {
  console.log("Seeding 30 contacts...");

  for (const contact of contacts) {
    await prisma.contact.upsert({
      where: { email: contact.email },
      update: {},
      create: contact,
    });
  }

  const count = await prisma.contact.count();
  console.log(`Seeded ${count} contacts successfully.`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
