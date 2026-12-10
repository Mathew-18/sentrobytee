import { hydrateRoot } from 'react-dom/client'
import { Site } from './Site'
import { setPageRoot } from './hosting'

const mount = document.getElementById('site')
if (mount?.dataset.route && mount.dataset.root) {
  setPageRoot(mount.dataset.root)
  hydrateRoot(mount, <Site route={mount.dataset.route} />)
}
