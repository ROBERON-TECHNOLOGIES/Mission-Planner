import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error('MONGODB_URI is not set')
}

const client = new MongoClient(uri)

async function seedAssessment() {
  await client.connect()

  const db = client.db('missing_manual')

  const journey = await db.collection('journeys').findOne({
    slug: 'drone-engineering'
  })

  if (!journey) {
    throw new Error('Drone Engineering journey not found')
  }

  const skills = await db.collection('skills')
    .find({})
    .toArray()

  const skillMap = new Map(
    skills.map(skill => [skill.slug, skill._id])
  )

  const assessments = [
    {
      journeyId: journey._id,

      skillSlug: 'programming-fundamentals',
      skillId: skillMap.get('programming-fundamentals'),

      title: 'Programming Fundamentals Assessment',

      description:
        'Checks whether the learner needs introductory programming content.',

      questions: [
        {
          id: 'programming-1',
          question: 'How comfortable are you with variables and data types?',
          options: [
            {
              id: 'beginner',
              text: 'I am new to these concepts.',
              level: 'beginner'
            },
            {
              id: 'basic',
              text: 'I understand them but need practice.',
              level: 'basic'
            },
            {
              id: 'intermediate',
              text: 'I can use them comfortably.',
              level: 'intermediate'
            }
          ]
        },

        {
          id: 'programming-2',
          question: 'How comfortable are you writing functions?',
          options: [
            {
              id: 'beginner',
              text: 'I have never written one.',
              level: 'beginner'
            },
            {
              id: 'basic',
              text: 'I understand the idea.',
              level: 'basic'
            },
            {
              id: 'intermediate',
              text: 'I regularly write functions in projects.',
              level: 'intermediate'
            }
          ]
        }
      ],

      status: 'draft',

      createdAt: new Date(),
      updatedAt: new Date()
    },

    {
      journeyId: journey._id,

      skillSlug: 'electronics-fundamentals',
      skillId: skillMap.get('electronics-fundamentals'),

      title: 'Electronics Fundamentals Assessment',

      description:
        'Checks the learner’s existing electronics knowledge.',

      questions: [
        {
          id: 'electronics-1',
          question: 'How comfortable are you with voltage, current and resistance?',
          options: [
            {
              id: 'beginner',
              text: 'I am new to these concepts.',
              level: 'beginner'
            },
            {
              id: 'basic',
              text: 'I understand the basics.',
              level: 'basic'
            },
            {
              id: 'intermediate',
              text: 'I can apply them in projects.',
              level: 'intermediate'
            }
          ]
        }
      ],

      status: 'draft',

      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]

  const collection = db.collection('assessments')

  for (const assessment of assessments) {
    const existing = await collection.findOne({
      journeyId: assessment.journeyId,
      skillSlug: assessment.skillSlug
    })

    if (existing) {
      console.log(`Already exists: ${assessment.title}`)
      continue
    }

    await collection.insertOne(assessment)

    console.log(`Created: ${assessment.title}`)
  }

  await client.close()

  console.log('')
  console.log('Assessment structure created successfully.')
}

seedAssessment().catch(async error => {
  console.error('Assessment setup failed:')
  console.error(error)

  try {
    await client.close()
  } catch {}

  process.exit(1)
})
