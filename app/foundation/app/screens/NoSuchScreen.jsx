import { SubrouteLink } from '@uniweb/kit'
import { button } from '../../components/button.js'
import { Message } from '../parts/States.jsx'
import { useWords } from '../words.js'

export default function NoSuchScreen() {
  const t = useWords('states')
  return (
    <Message>
      {t.noSuchScreen}
      <SubrouteLink to="/" className={button.solid}>
        {t.home}
      </SubrouteLink>
    </Message>
  )
}
