import { LABELS } from './labels.js'

/** A group of labels as fields, each with its words as the default an author starts from. */
const asFields = (labels) =>
  Object.fromEntries(Object.entries(labels).map(([key, text]) => [key, { type: 'string', default: text }]))

export default {
  family: 'app',
  title: 'Members’ area',
  description: 'The site’s app: members sign in, send in repairs and follow them, and the staff answer them and write the notices',

  // Every address below the page this is on is one of the app's screens. The page says it too.
  subroutes: true,

  content: {
    title: 'What the area is, above the sign-in',
    paragraphs: 'What a member does here [0-2]',
  },

  // The words of each screen. To change some, or translate them, a page writes the group's block:
  // ```yaml:repairs.
  data: Object.fromEntries(Object.entries(LABELS).map(([group, labels]) => [group, asFields(labels)])),
}
