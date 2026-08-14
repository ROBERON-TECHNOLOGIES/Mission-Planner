export function resolveLearningAccess({ enrollment, journeyId, moduleId }) {
  if (!enrollment) {
    return { allowed: true, accessType: 'free', source: 'published_content' }
  }

  if (enrollment.accessType === 'full_journey' && enrollment.journeyId === journeyId) {
    return { allowed: true, accessType: 'full_journey', source: 'enrollment' }
  }

  if (enrollment.accessType === 'module' && enrollment.moduleId === moduleId) {
    return { allowed: true, accessType: 'module', source: 'enrollment' }
  }

  return { allowed: false, accessType: enrollment.accessType, source: 'enrollment' }
}
