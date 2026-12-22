export default {
  family: 'header',
  area: 'header',
  title: 'Header',
  description: 'The site’s name, links to its pages, and the way into its app',
  sticky: true,

  content: {
    title: 'The site’s name',
    lists: { label: 'Pages [0-1]', hint: 'A list of links' },
    links: { label: 'The app [0-1]', hint: 'A link on its own: the members’ area. Shown only on a site with an Application Engine' },
  },
}
