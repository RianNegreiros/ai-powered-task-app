import { addDays, startOfDay } from 'date-fns'
import type { Priority } from '@/types/task'

export interface QuickAddResult {
  title: string
  priority: Priority
  dueDate: Date | null
  tagNames: string[]
}

type SetPriority = Exclude<Priority, 'none'>

const PRIORITY_TOKENS: Record<string, SetPriority> = {
  '!high': 'high',
  '!h': 'high',
  '!medium': 'medium',
  '!med': 'medium',
  '!m': 'medium',
  '!low': 'low',
  '!l': 'low',
}

const WEEKDAYS: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  weds: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
}

function parseDateWord(word: string, today: Date): Date | null {
  if (word === 'today' || word === 'tod') return today
  if (word === 'tomorrow' || word === 'tmr' || word === 'tom') return addDays(today, 1)

  const weekday = WEEKDAYS[word]
  if (weekday !== undefined) {
    const delta = (weekday - today.getDay() + 7) % 7
    return addDays(today, delta)
  }

  return null
}

export function parseQuickAdd(input: string, now: Date = new Date()): QuickAddResult {
  const today = startOfDay(now)
  const words = input.trim().split(/\s+/).filter(Boolean)
  const titleWords: string[] = []
  const tagNames: string[] = []
  let priority: Priority = 'none'
  let dueDate: Date | null = null

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    const lower = word.toLowerCase()

    const priorityToken = PRIORITY_TOKENS[lower]
    if (priorityToken && priority === 'none') {
      priority = priorityToken
      continue
    }

    if (lower.startsWith('#') && word.length > 1) {
      const name = word.slice(1)
      if (!tagNames.some((n) => n.toLowerCase() === name.toLowerCase())) tagNames.push(name)
      continue
    }

    if (!dueDate && lower === 'next' && words[i + 1]?.toLowerCase() === 'week') {
      dueDate = addDays(today, 7)
      i++
      continue
    }

    const parsedDate: Date | null = dueDate ? null : parseDateWord(lower, today)
    if (parsedDate) {
      dueDate = parsedDate
      continue
    }

    titleWords.push(word)
  }

  return { title: titleWords.join(' '), priority, dueDate, tagNames }
}
