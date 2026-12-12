import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './style.css'
import NotificationBell from '../../components/NotificationBell'
import SegmentationPanel from '../../components/SegmentationPanel'
import NewProfessorDialog from '../../components/NewProfessorDialog'
import { useAuth } from '../../contexts/auth'
import { logout } from '../../services/auth.service'
import { getUsers, deleteUser, updateUser } from '../../services/user.service'
import { getTrainings, deleteTraining } from '../../services/training.service'
import { getEvents, deleteEvent } from '../../services/event.service'
import { getAdminOverview } from '../../services/analytics.service'
import ProfessorFilter from '../../components/ProfessorFilter'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorBanner from '../../components/ErrorBanner'
import { filterByProfessor } from '../../utils/professorFilter'
import { bracketLabel } from '../../utils/events'
import { prefetchPages } from '../../utils/prefetch'
import { SHIFT_LABELS, type User, type Training, type Event, type AdminOverview, type Shift } from '../../types'

type Tab = 'professores' | 'atletas' | 'treinos' | 'eventos' | 'insights'
const TABS: Tab[] = ['professores', 'atletas', 'treinos', 'eventos', 'insights']

const TAB_LABEL: Record<Tab, string> = {
  professores: 'Professores',
  atletas: 'Atletas',
  treinos: 'Treinos',
  eventos: 'Eventos',
  insights: 'Insights',
}

function AdminDashboard() {
  // A aba fica na URL (?tab=eventos): voltar de "Criar evento" cai nela.
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') as Tab | null
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : 'professores'
  const [users, setUsers] = useState<User[]>([])
  const [trainings, setTrainings] = useState<Training[]>([])
  const [professorFilter, setProfessorFilter] = useState('')
  const [events, setEvents] = useState<Event[]>([])
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingOverview, setLoadingOverview] = useState(true)
  const [error, setError] = useState('')
  const [overviewError, setOverviewError] = useState('')
  // Erro de uma ação (excluir, salvar) aparece no aviso fixo no alto da tela.
  const [actionError, setActionError] = useState('')
  const clearActionError = useCallback(() => setActionError(''), [])
  const [busy, setBusy] = useState(false)
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<User | null>(null)
  const [confirmDeleteTraining, setConfirmDeleteTraining] = useState<Training | null>(null)
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState<Event | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [creatingProfessor, setCreatingProfessor] = useState(false)
  const [editName, setEditName] = useState('')
  const [editTelephone, setEditTelephone] = useState('')
  const [editCourse, setEditCourse] = useState('')
  const [editShift, setEditShift] = useState('')
  const [editCampus, setEditCampus] = useState('')
  const { signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => prefetchPages(['createTraining', 'editTraining', 'createEvent', 'editEvent', 'agenda']), [])

  useEffect(() => {
    Promise.all([getUsers(), getTrainings(), getEvents()])
      .then(([u, t, e]) => {
        setUsers(u)
        setTrainings(t)
        setEvents(e)
      })
      .catch(() => setError('Não foi possível carregar os dados'))
      .finally(() => setLoading(false))
  }, [])

  // Recarrega a cada abertura da aba para refletir exclusões e alterações
  // feitas no painel desde o último carregamento.
  useEffect(() => {
    if (tab !== 'insights') return
    setLoadingOverview(true)
    setOverviewError('')
    getAdminOverview()
      .then(setOverview)
      .catch(() => {
        setOverview(null)
        setOverviewError('Não foi possível carregar os insights')
      })
      .finally(() => setLoadingOverview(false))
  }, [tab])

  function setTab(next: Tab) {
    setActionError('')
    setSearchParams(next === 'professores' ? {} : { tab: next }, { replace: true })
  }

  const describeError = (err: unknown, fallback: string) =>
    err instanceof Error && err.message ? err.message : fallback

  function handleLogout() {
    logout()
    signOut()
    navigate('/')
  }

  async function handleDeleteUser() {
    if (!confirmDeleteUser) return
    const id = confirmDeleteUser.id
    setBusy(true)
    try {
      await deleteUser(id)
      setUsers(prev => prev.filter(u => u.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível remover o usuário'))
    } finally {
      setBusy(false)
      setConfirmDeleteUser(null)
    }
  }

  async function handleDeleteTraining() {
    if (!confirmDeleteTraining) return
    const id = confirmDeleteTraining.id
    setBusy(true)
    try {
      await deleteTraining(id)
      setTrainings(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível excluir o treino'))
    } finally {
      setBusy(false)
      setConfirmDeleteTraining(null)
    }
  }

  async function handleDeleteEvent() {
    if (!confirmDeleteEvent) return
    const id = confirmDeleteEvent.id
    setBusy(true)
    try {
      await deleteEvent(id)
      setEvents(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível excluir o evento'))
    } finally {
      setBusy(false)
      setConfirmDeleteEvent(null)
    }
  }

  function openEditUser(user: User) {
    setEditingUser(user)
    setEditName(user.name)
    setEditTelephone(user.telephone)
    setEditCourse(user.course ?? '')
    setEditShift(user.shift ?? '')
    setEditCampus(user.campus ?? '')
  }

  async function handleSaveUser() {
    if (!editingUser) return
    try {
      const isAthlete = editingUser.userType === 'aluno'
      const changes = {
        name: editName,
        telephone: editTelephone,
        campus: editCampus,
        ...(isAthlete ? { course: editCourse, ...(editShift ? { shift: editShift as Shift } : {}) } : {}),
      }
      await updateUser(editingUser.id, changes)
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...changes } : u))
      setEditingUser(null)
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível atualizar o usuário'))
    }
  }

  const professors = users.filter(u => u.userType === 'professor')
  const shownTrainings = filterByProfessor(trainings, professorFilter)

  function showProfessorTrainings(professorId: number) {
    setProfessorFilter(String(professorId))
    setTab('treinos')
  }
  const athletes = users.filter(u => u.userType === 'aluno')

  const WEEKDAY_LABEL: Record<string, string> = {
    segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta',
    quinta: 'Quinta', sexta: 'Sexta', sabado: 'Sábado', domingo: 'Domingo',
  }

  function renderUserList(list: User[]) {
    if (loading) return <p className="empty-state">Carregando...</p>
    if (list.length === 0) return <p className="empty-state">Nenhum usuário encontrado.</p>
    return (
      <div className="admin-user-list">
        {list.map(u => (
          <div key={u.id} className="admin-user-row">
            <span className="admin-user-avatar">{u.name[0].toUpperCase()}</span>
            <div className="admin-user-info">
              <span className="admin-user-name">{u.name}</span>
              <span className="admin-user-meta">
                {u.email} · {u.telephone}
                {u.course && ` · ${u.course}`}
                {u.shift && ` · ${SHIFT_LABELS[u.shift]}`}
                {u.campus && ` · ${u.campus}`}
              </span>
            </div>
            <div className="admin-user-actions">
              {u.userType === 'professor' && (
                <button className="row-btn row-btn--edit" onClick={() => showProfessorTrainings(u.id)}>Ver treinos</button>
              )}
              <button className="row-btn row-btn--edit" onClick={() => openEditUser(u)}>Editar</button>
              <button className="row-btn row-btn--delete" onClick={() => setConfirmDeleteUser(u)}>Remover</button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <span className="admin-header__brand">CoreSync</span>
        <nav className="admin-nav">
          {(['professores', 'atletas', 'treinos', 'eventos', 'insights'] as Tab[]).map(t => (
            <button
              key={t}
              className={`admin-nav__tab${tab === t ? ' admin-nav__tab--active' : ''}`}
              onClick={() => setTab(t)}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>
        <div className="admin-header__actions">
          {tab === 'professores' && (
            <button className="admin-header__create" onClick={() => setCreatingProfessor(true)}>+ Professor</button>
          )}
          {tab === 'treinos' && (
            <button className="admin-header__create" onClick={() => navigate('/criar-treino')}>+ Treino</button>
          )}
          {tab === 'eventos' && (
            <button className="admin-header__create" onClick={() => navigate('/criar-evento')}>+ Evento</button>
          )}
        </div>
        <button className="admin-header__agenda" onClick={() => navigate('/agenda')}>Agenda</button>
        <NotificationBell />
        <button className="admin-header__logout" onClick={handleLogout}>Sair</button>
      </header>

      <main className="admin-content">
        {error && <p className="empty-state error">{error}</p>}
        <ErrorBanner message={actionError} onClose={clearActionError} />

        {tab === 'professores' && (
          <>
            <h2 className="section-title">Professores</h2>
            {renderUserList(professors)}
          </>
        )}

        {tab === 'atletas' && (
          <>
            <h2 className="section-title">Atletas</h2>
            {renderUserList(athletes)}
          </>
        )}

        {tab === 'treinos' && (
          <>
            <h2 className="section-title">Treinos Cadastrados</h2>
            <div className="filter-bar">
              <ProfessorFilter
                trainings={trainings}
                value={professorFilter}
                onChange={setProfessorFilter}
                professors={professors}
              />
            </div>
            {loading && <p className="empty-state">Carregando...</p>}
            {!loading && trainings.length === 0 && <p className="empty-state">Nenhum treino cadastrado.</p>}
            {!loading && trainings.length > 0 && shownTrainings.length === 0 && (
              <p className="empty-state">Nenhum treino para este professor.</p>
            )}
            <div className="admin-list">
              {shownTrainings.map(t => (
                <div key={t.id} className="admin-row">
                  <div className="admin-row__info">
                    <span className="admin-row__name">{t.modality}</span>
                    <span className="admin-row__meta">
                      {(t.weekdays ?? []).map(d => WEEKDAY_LABEL[d] ?? d).join(', ')} · {t.hour} · {t.address}
                      {' · '}{t.professor ? `Prof. ${t.professor.name}` : 'Sem professor'}
                    </span>
                  </div>
                  <span className="admin-row__badge">{t.maxStudents} vagas</span>
                  <div className="admin-row__actions">
                    <button className="row-btn row-btn--edit" onClick={() => navigate(`/editar-treino/${t.id}`)}>Editar</button>
                    <button className="row-btn row-btn--delete" onClick={() => setConfirmDeleteTraining(t)}>Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'eventos' && (
          <>
            <h2 className="section-title">Eventos</h2>
            {loading && <p className="empty-state">Carregando...</p>}
            {!loading && events.length === 0 && <p className="empty-state">Nenhum evento cadastrado.</p>}
            <div className="admin-list">
              {events.map(e => (
                <div key={e.id} className="admin-row">
                  <div className="admin-row__info">
                    <span className="admin-row__name">{e.title}</span>
                    <span className="admin-row__meta">
                      {e.date ? new Date(e.date).toLocaleDateString('pt-BR') : 'Sem data'} · {e.description}
                    </span>
                  </div>
                  {e.tournamentBracket && (
                    <span className="admin-row__badge">Chave: {bracketLabel(e.tournamentBracket.type)}</span>
                  )}
                  <div className="admin-row__actions">
                    <button className="row-btn row-btn--edit" onClick={() => navigate(`/editar-evento/${e.id}`)}>Editar</button>
                    <button className="row-btn row-btn--delete" onClick={() => setConfirmDeleteEvent(e)}>Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'insights' && (
          <>
            <h2 className="section-title">Participação segmentada</h2>
            {!loading && <SegmentationPanel trainings={trainings} users={users} />}

            <h2 className="section-title">Visão Geral dos Treinos</h2>
            {loadingOverview && <p className="empty-state">Carregando...</p>}
            {!loadingOverview && overviewError && <p className="empty-state error">{overviewError}</p>}
            {!loadingOverview && overview && overview.trainings.length === 0 && (
              <p className="empty-state">Nenhum treino cadastrado ainda.</p>
            )}
            {!loadingOverview && overview && overview.trainings.length > 0 && (
              <>
                <div className="admin-row" style={{ marginBottom: 20 }}>
                  <div className="admin-row__info">
                    <span className="admin-row__name">Resumo</span>
                    <span className="admin-row__meta">
                      {overview.totals.totalActiveStudents} alunos ativos · {overview.totals.totalTrainings} treinos · {overview.totals.trainingsBelowMinimum} abaixo do mínimo
                    </span>
                  </div>
                </div>
                <div className="admin-list">
                  {overview.trainings.map(row => (
                    <div key={row.trainingId} className="admin-row">
                      <div className="admin-row__info">
                        <span className="admin-row__name">{row.modality}</span>
                        <span className="admin-row__meta">
                          Professor: {row.professor?.name ?? 'Não atribuído'} · {row.activeCount}/{row.maxStudents} alunos ({row.occupancyPct}%)
                          {row.responseCount > 0 && ` · ★ ${row.avgRating?.toFixed(1)} (${row.responseCount} avaliações)`}
                        </span>
                      </div>
                      {row.belowMinimum && (
                        <span className="admin-row__badge admin-row__badge--warning">Abaixo do mínimo</span>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {confirmDeleteUser && (
        <ConfirmDialog
          message={`Remover ${confirmDeleteUser.name} (${confirmDeleteUser.email})? Matrículas e inscrições dessa pessoa também serão apagadas. Esta ação não pode ser desfeita.`}
          confirmLabel="Remover"
          busy={busy}
          onConfirm={handleDeleteUser}
          onCancel={() => setConfirmDeleteUser(null)}
        />
      )}

      {confirmDeleteTraining && (
        <ConfirmDialog
          message={`Excluir o treino de ${confirmDeleteTraining.modality} (${(confirmDeleteTraining.weekdays ?? []).map(d => WEEKDAY_LABEL[d] ?? d).join(', ')} · ${confirmDeleteTraining.hour})? Todas as matrículas serão perdidas.`}
          confirmLabel="Excluir"
          busy={busy}
          onConfirm={handleDeleteTraining}
          onCancel={() => setConfirmDeleteTraining(null)}
        />
      )}

      {confirmDeleteEvent && (
        <ConfirmDialog
          message={`Excluir o evento "${confirmDeleteEvent.title}"? As inscrições e fotos também serão apagadas.`}
          confirmLabel="Excluir"
          busy={busy}
          onConfirm={handleDeleteEvent}
          onCancel={() => setConfirmDeleteEvent(null)}
        />
      )}

      {creatingProfessor && (
        <NewProfessorDialog
          onCreated={user => {
            setUsers(prev => [...prev, user])
            setCreatingProfessor(false)
          }}
          onClose={() => setCreatingProfessor(false)}
        />
      )}

      {editingUser !== null && (
        <div className="confirm-overlay">
          <div className="confirm-dialog confirm-dialog--form">
            <p className="confirm-dialog__title">Editar Usuário</p>
            <div className="edit-form">
              <label className="edit-form__label">Nome</label>
              <input
                className="edit-form__input"
                value={editName}
                onChange={e => setEditName(e.target.value)}
              />
              <label className="edit-form__label">Telefone</label>
              <input
                className="edit-form__input"
                value={editTelephone}
                onChange={e => setEditTelephone(e.target.value)}
              />
              {editingUser.userType === 'aluno' && (
                <>
                  <label className="edit-form__label">Curso</label>
                  <input
                    className="edit-form__input"
                    value={editCourse}
                    onChange={e => setEditCourse(e.target.value)}
                  />
                  <label className="edit-form__label">Turno</label>
                  <select
                    className="edit-form__input"
                    value={editShift}
                    onChange={e => setEditShift(e.target.value)}
                  >
                    <option value="" disabled>Selecione</option>
                    {Object.entries(SHIFT_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </>
              )}
              <label className="edit-form__label">Campus / unidade</label>
              <input
                className="edit-form__input"
                value={editCampus}
                onChange={e => setEditCampus(e.target.value)}
              />
            </div>
            <div className="confirm-dialog__actions">
              <button className="confirm-btn confirm-btn--cancel" onClick={() => setEditingUser(null)}>Cancelar</button>
              <button className="confirm-btn confirm-btn--confirm" onClick={handleSaveUser}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
