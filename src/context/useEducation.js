import { useContext } from 'react'
import { EducationContext } from './EducationContext.js'

// const { points, attempts, accuracy, scoreEvents, resetEducation, ... } = useEducation()
export function useEducation() {
  const context = useContext(EducationContext)
  if (!context) throw new Error('useEducation je treba uporabiti znotraj <EducationProvider>.')
  return context
}
