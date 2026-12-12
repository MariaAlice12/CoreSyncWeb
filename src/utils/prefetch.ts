/**
 * As telas são carregadas sob demanda (lazy). No primeiro clique em "+ Criar
 * Treino" o pedaço da página ainda vinha da rede e o clique parecia não fazer
 * nada. Os painéis chamam isto para baixar, com o navegador ocioso, as telas
 * para as quais costumam levar. São os mesmos imports do main.tsx, então o
 * navegador reaproveita o arquivo já baixado.
 */
const loaders = {
  createTraining: () => import('../pages/CreateTraining'),
  editTraining: () => import('../pages/EditTraining'),
  createEvent: () => import('../pages/CreateEvent'),
  editEvent: () => import('../pages/EditEvent'),
  eventDetail: () => import('../pages/EventDetail'),
  agenda: () => import('../pages/Agenda'),
  profile: () => import('../pages/ProfilePage'),
}

export type PrefetchPage = keyof typeof loaders

export function prefetchPages(pages: PrefetchPage[]) {
  const run = () => pages.forEach(p => loaders[p]().catch(() => {}))
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 3000 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(run, 1500)
  return () => window.clearTimeout(id)
}
