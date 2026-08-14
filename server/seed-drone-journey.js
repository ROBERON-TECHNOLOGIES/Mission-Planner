import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error('MONGODB_URI is not set')
}

const client = new MongoClient(uri)

async function seedDroneJourney() {
  await client.connect()

  const db = client.db('missing_manual')

  console.log('Connected to MongoDB')

  // -------------------------
  // 1. CREATE SKILLS
  // -------------------------

  const skills = [
    {
      slug: 'programming-fundamentals',
      name: 'Programming Fundamentals',
      category: 'programming',
      level: 'beginner',
      status: 'draft'
    },
    {
      slug: 'intermediate-programming',
      name: 'Intermediate Programming',
      category: 'programming',
      level: 'intermediate',
      status: 'draft'
    },
    {
      slug: 'electronics-fundamentals',
      name: 'Electronics Fundamentals',
      category: 'electronics',
      level: 'beginner',
      status: 'draft'
    },
    {
      slug: 'cad-fundamentals',
      name: 'CAD Fundamentals',
      category: 'design',
      level: 'beginner',
      status: 'draft'
    },
    {
      slug: 'computer-vision-fundamentals',
      name: 'Computer Vision Fundamentals',
      category: 'computer-vision',
      level: 'intermediate',
      status: 'draft'
    }
  ]

  const skillIds = {}

  for (const skill of skills) {
    const existing = await db.collection('skills').findOne({
      slug: skill.slug
    })

    if (existing) {
      skillIds[skill.slug] = existing._id
    } else {
      const result = await db.collection('skills').insertOne({
        ...skill,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      skillIds[skill.slug] = result.insertedId
    }
  }

  console.log('Skills ready')

  // -------------------------
  // 2. CREATE JOURNEY
  // -------------------------

  const journeySlug = 'drone-engineering'

  let journey = await db.collection('journeys').findOne({
    slug: journeySlug
  })

  if (!journey) {
    const result = await db.collection('journeys').insertOne({
      slug: journeySlug,
      title: 'Drone Engineering',
      shortDescription:
        'Learn the knowledge and skills required to build, configure and fly a drone.',
      description:
        'A project-based engineering journey combining core learning with optional modules based on the learner’s existing knowledge.',
      status: 'draft',
      category: 'drones',
      createdAt: new Date(),
      updatedAt: new Date()
    })

    journey = {
      _id: result.insertedId
    }
  }

  console.log('Journey ready:', journey._id)

  // -------------------------
  // 3. CREATE MODULES
  // -------------------------

  const modules = [
    {
      slug: 'drone-fundamentals',
      title: 'Drone Fundamentals',
      type: 'core',
      order: 1,
      description:
        'Understand what a drone is, how its major systems work together, and what you will build.',
      status: 'draft'
    },
    {
      slug: 'electronics-for-drones',
      title: 'Electronics for Drones',
      type: 'core',
      order: 2,
      description:
        'Understand the electronic systems used in a drone and how they work together.',
      status: 'draft'
    },
    {
      slug: 'flight-controllers-and-sensors',
      title: 'Flight Controllers & Sensors',
      type: 'core',
      order: 3,
      description:
        'Understand the role of flight controllers and sensors in a drone.',
      status: 'draft'
    },
    {
      slug: 'drone-assembly-and-wiring',
      title: 'Drone Assembly & Wiring',
      type: 'core',
      order: 4,
      description:
        'Put the physical system together and understand the major connections.',
      status: 'draft'
    },
    {
      slug: 'calibration-and-first-flight',
      title: 'Calibration & First Flight',
      type: 'core',
      order: 5,
      description:
        'Prepare the drone for testing, calibration and its first flight.',
      status: 'draft'
    },
    {
      slug: 'final-drone-build',
      title: 'Final Drone Build',
      type: 'core',
      order: 6,
      description:
        'Complete the journey by bringing the major systems together into a working build.',
      status: 'draft'
    },

    // ELECTIVES

    {
      slug: 'programming-fundamentals',
      title: 'Programming Fundamentals',
      type: 'elective',
      order: 1,
      skillId: skillIds['programming-fundamentals'],
      description:
        'Programming foundations for learners who are new to programming.',
      status: 'draft'
    },
    {
      slug: 'intermediate-drone-programming',
      title: 'Intermediate Drone Programming',
      type: 'elective',
      order: 2,
      skillId: skillIds['intermediate-programming'],
      prerequisites: [
        skillIds['programming-fundamentals']
      ],
      description:
        'Move beyond programming basics and apply programming concepts to drone systems.',
      status: 'draft'
    },
    {
      slug: 'cad-and-drone-design',
      title: 'CAD & Drone Design',
      type: 'elective',
      order: 3,
      skillId: skillIds['cad-fundamentals'],
      description:
        'Learn how digital design and CAD can be used in drone projects.',
      status: 'draft'
    },
    {
      slug: 'computer-vision-for-drones',
      title: 'Computer Vision for Drones',
      type: 'elective',
      order: 4,
      skillId: skillIds['computer-vision-fundamentals'],
      description:
        'Explore computer vision concepts used in drone applications.',
      status: 'draft'
    }
  ]

  for (const module of modules) {
    const existing = await db.collection('modules').findOne({
      journeyId: journey._id,
      slug: module.slug
    })

    if (!existing) {
      await db.collection('modules').insertOne({
        ...module,
        journeyId: journey._id,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }
  }

  console.log('Modules ready')

  console.log('')
  console.log('🚁 Drone Engineering Journey created successfully.')
  console.log('Status: DRAFT')
  console.log('')

  await client.close()
}

seedDroneJourney().catch(async (error) => {
  console.error('Seed failed:')
  console.error(error)

  try {
    await client.close()
  } catch {}

  process.exit(1)
})
