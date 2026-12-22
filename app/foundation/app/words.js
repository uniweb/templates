import { createContext, useContext } from 'react'

const Words = createContext({})

/** Gives the app its words, which its section type takes from the page (sections/MembersArea). */
export const WordsProvider = Words.Provider

/** One group of the app's words: `useWords('repairs').title`. */
export const useWords = (group) => useContext(Words)[group]

/** Words with what they name filled in: `fill('We sent a code to {email}', { email })`. */
export const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '')
