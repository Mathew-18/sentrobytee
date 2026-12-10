import { Legal } from '../components/Legal'
import { Header, Footer } from '../components/Nav'
import { Home } from '../components/Home'
import {
  About,
  ServicesPage,
  Industries,
  Technologies,
  Projects,
} from '../components/CompanyPages'
import { Contact } from '../components/Contact'
import { Detail } from '../components/Detail'
import { Assistant } from '../components/Assistant'
import { serviceBy } from '../lib/site'

const sections = {
  '/privacy': () => <Legal kind="privacy" />,
  '/terms': () => <Legal kind="terms" />,
  '/': Home,
  '/about': About,
  '/services': ServicesPage,
  '/industries': Industries,
  '/technologies': Technologies,
  '/projects': Projects,
  '/contact': Contact,
}

export function Site({ route }: { route: string }) {
  const service = route.startsWith('/services/')
    ? serviceBy(route.split('/')[2])
    : undefined
  const Page = sections[route as keyof typeof sections]
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={route} />
      <main id="main">{service ? <Detail s={service} /> : <Page />}</main>
      <Footer />
      <Assistant />
    </>
  )
}
