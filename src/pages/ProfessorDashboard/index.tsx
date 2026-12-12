import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './style.css'
import NotificationBell from '../../components/NotificationBell'
import { useAuth } from '../../contexts/auth'
import { logout } from '../../services/auth.service'
import { getTrainings, getAllEnrollments, deleteTraining, removeEnrollment } from '../../services/training.service'
import { getEvents, deleteEvent } from '../../services/event.service'
import { getAllEventRegistrations, removeEventRegistration } from '../../services/eventRegistration.service'
import { getProfessorPerformance } from '../../services/analytics.service'
import LevelSummary, { SelfLevelTag } from '../../components/LevelSummary'
import { type Training, type Enrollment, type Event, type EventRegistration, type ProfessorPerformance } from '../../types'
import BracketVisual from '../../components/BracketVisual'
import TrainingAttendance from '../../components/TrainingAttendance'
import AthletePerformanceView from '../../components/AthletePerformanceView'
import ProfessorFilter from '../../components/ProfessorFilter'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorBanner from '../../components/ErrorBanner'
import { bracketLabel } from '../../utils/events'
import { prefetchPages } from '../../utils/prefetch'
import { filterByProfessor } from '../../utils/professorFilter'

type Tab = 'treinos' | 'alunos' | 'presencas' | 'eventos' | 'desempenho'
const TABS: Tab[] = ['treinos', 'alunos', 'presencas', 'eventos', 'desempenho']

const WEEKDAY_LABEL: Record<string, string> = {
  segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta',
  quinta: 'Quinta', sexta: 'Sexta', sabado: 'Sábado', domingo: 'Domingo',
}

function formatWeekdays(weekdays: string[]): string {
  return (weekdays ?? []).map(d => WEEKDAY_LABEL[d] ?? d).join(', ')
}

function ProfessorDashboard() {
  // A aba fica na URL (?tab=eventos): voltar de "Criar evento" cai nela.
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') as Tab | null
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : 'treinos'
  const [trainings, setTrainings] = useState<Training[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [eventRegs, setEventRegs] = useState<EventRegistration[]>([])
  const [performance, setPerformance] = useState<ProfessorPerformance | null>(null)
  const [loadingTrainings, setLoadingTrainings] = useState(true)
  const [loadingEnrollments, setLoadingEnrollments] = useState(true)
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loadingPerformance, setLoadingPerformance] = useState(true)
  // Falha ao carregar fica na página; erro de uma ação aparece no aviso fixo.
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const clearActionError = useCallback(() => setActionError(''), [])
  const [deletingTraining, setDeletingTraining] = useState<Training | null>(null)
  const [confirmEnrollment, setConfirmEnrollment] = useState<Enrollment | null>(null)
  const [deletingEnrollmentId, setDeletingEnrollmentId] = useState<number | null>(null)
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState<Event | null>(null)
  const [confirmRemoveReg, setConfirmRemoveReg] = useState<{ reg: EventRegistration; event: Event } | null>(null)
  const [busy, setBusy] = useState(false)
  const [bracketOpenId, setBracketOpenId] = useState<number | null>(null)
  const [attendanceTrainingId, setAttendanceTrainingId] = useState<number | null>(null)
  const [viewAthlete, setViewAthlete] = useState<{ id: number; name: string } | null>(null)
  const { signOut, userId } = useAuth()
  // Aba Treinos abre com os treinos do professor logado
  const [professorFilter, setProfessorFilter] = useState(userId != null ? String(userId) : '')
  const navigate = useNavigate()

  useEffect(() => prefetchPages(['createTraining', 'editTraining', 'createEvent', 'editEvent', 'eventDetail', 'agenda', 'profile']), [])

  useEffect(() => {
    getTrainings()
      .then(setTrainings)
      .catch(() => setError('Não foi possível carregar os treinos'))
      .finally(() => setLoadingTrainings(false))

    getAllEnrollments()
      .then(setEnrollments)
      .catch(() => setError('Não foi possível carregar as matrículas'))
      .finally(() => setLoadingEnrollments(false))

    Promise.all([getEvents(), getAllEventRegistrations()])
      .then(([evts, regs]) => {
        setEvents(evts)
        setEventRegs(regs)
      })
      .finally(() => setLoadingEvents(false))

    getProfessorPerformance()
      .then(setPerformance)
      .catch(() => setError('Não foi possível carregar o desempenho'))
      .finally(() => setLoadingPerformance(false))
  }, [])

  function setTab(next: Tab) {
    setActionError('')
    setSearchParams(next === 'treinos' ? {} : { tab: next }, { replace: true })
  }

  const describeError = (err: unknown, fallback: string) =>
    err instanceof Error && err.message ? err.message : fallback

  function handleLogout() {
    logout()
    signOut()
    navigate('/')
  }

  async function handleDelete() {
    if (!deletingTraining) return
    const id = deletingTraining.id
    setBusy(true)
    try {
      await deleteTraining(id)
      setTrainings(prev => prev.filter(t => t.id !== id))
      setEnrollments(prev => prev.filter(e => e.training.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível excluir o treino'))
    } finally {
      setBusy(false)
      setDeletingTraining(null)
    }
  }

  async function handleRemoveEnrollment() {
    if (!confirmEnrollment) return
    const id = confirmEnrollment.id
    setDeletingEnrollmentId(id)
    setConfirmEnrollment(null)
    try {
      await removeEnrollment(id)
      setEnrollments(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível remover a matrícula'))
    } finally {
      setDeletingEnrollmentId(null)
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

  async function handleRemoveRegistration() {
    if (!confirmRemoveReg) return
    const id = confirmRemoveReg.reg.id
    setBusy(true)
    try {
      await removeEventRegistration(id)
      setEventRegs(prev => prev.filter(x => x.id !== id))
    } catch (err) {
      setActionError(describeError(err, 'Não foi possível remover o participante'))
    } finally {
      setBusy(false)
      setConfirmRemoveReg(null)
    }
  }

  // Só matrículas ativas: as canceladas ficam no banco para o histórico.
  const enrollmentsByTraining = enrollments.reduce<Record<number, Enrollment[]>>((acc, e) => {
    if (!e.active) return acc
    const id = e.training.id
    if (!acc[id]) acc[id] = []
    acc[id].push(e)
    return acc
  }, {})

  const regsByEvent = eventRegs.reduce<Record<number, EventRegistration[]>>((acc, r) => {
    const id = r.event.id
    if (!acc[id]) acc[id] = []
    acc[id].push(r)
    return acc
  }, {})

  const myTrainings = trainings.filter(t => t.professor?.id === userId)
  const shownTrainings = filterByProfessor(trainings, professorFilter)
  const attendanceTraining =
    myTrainings.find(t => t.id === attendanceTrainingId) ?? myTrainings[0]

  return (
    <div className="professor-page">
      <header className="professor-header">
        <span className="professor-header__brand">CoreSync</span>
        <nav className="professor-nav">
          <button
            className={`professor-nav__tab${tab === 'treinos' ? ' professor-nav__tab--active' : ''}`}
            onClick={() => setTab('treinos')}
          >
            Treinos
          </button>
          <button
            className={`professor-nav__tab${tab === 'alunos' ? ' professor-nav__tab--active' : ''}`}
            onClick={() => setTab('alunos')}
          >
            Alunos
          </button>
          <button
            className={`professor-nav__tab${tab === 'presencas' ? ' professor-nav__tab--active' : ''}`}
            onClick={() => setTab('presencas')}
          >
            Presenças
          </button>
          <button
            className={`professor-nav__tab${tab === 'eventos' ? ' professor-nav__tab--active' : ''}`}
            onClick={() => setTab('eventos')}
          >
            Eventos
          </button>
          <button
            className={`professor-nav__tab${tab === 'desempenho' ? ' professor-nav__tab--active' : ''}`}
            onClick={() => setTab('desempenho')}
          >
            Desempenho
          </button>
        </nav>
        <div className="professor-header__actions">
          {tab === 'treinos' && (
            <button className="professor-header__create" onClick={() => navigate('/criar-treino')}>
              + Criar Treino
            </button>
          )}
          {tab === 'eventos' && (
            <button className="professor-header__create" onClick={() => navigate('/criar-evento')}>
              + Criar Evento
            </button>
          )}
        </div>
        <button className="professor-header__profile" onClick={() => navigate('/agenda')}>Agenda</button>
        <NotificationBell />
        <button className="professor-header__profile" onClick={() => navigate('/perfil')}>Perfil</button>
        <button className="professor-header__logout" onClick={handleLogout}>Sair</button>
      </header>

      <main className="professor-content">
        {error && <p className="empty-state error">{error}</p>}
        <ErrorBanner message={actionError} onClose={clearActionError} />

        {tab === 'treinos' && (
          <>
            <h2 className="section-title">Treinos Cadastrados</h2>
            <div className="filter-bar">
              <ProfessorFilter
                trainings={trainings}
                value={professorFilter}
                onChange={setProfessorFilter}
                meId={userId}
              />
            </div>
            {loadingTrainings && <p className="empty-state">Carregando...</p>}
            {!loadingTrainings && !error && trainings.length === 0 && (
              <p className="empty-state">Nenhum treino cadastrado ainda.</p>
            )}
            {!loadingTrainings && !error && trainings.length > 0 && shownTrainings.length === 0 && (
              <p className="empty-state">Nenhum treino para este professor.</p>
            )}
            <div className="training-list">
              {shownTrainings.map(t => (
                <div key={t.id} className="training-row">
                  <div className="training-row__info">
                    <span className="training-row__name">{t.modality}</span>
                    <span className="training-row__meta">
                      {formatWeekdays(t.weekdays)} · {t.hour} · {t.address}
                      {' · '}{t.professor ? `Prof. ${t.professor.name}` : 'Sem professor'}
                    </span>
                  </div>
                  <LevelSummary enrollments={enrollmentsByTraining[t.id] ?? []} />
                  <span className="training-row__level">{t.maxStudents} vagas</span>
                  <div className="training-row__actions">
                    <button
                      className="row-btn row-btn--edit"
                      onClick={() => navigate(`/editar-treino/${t.id}`)}
                    >
                      Editar
                    </button>
                    <button
                      className="row-btn row-btn--delete"
                      onClick={() => setDeletingTraining(t)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'alunos' && (
          <>
            <h2 className="section-title">Meus alunos por treino</h2>
            {(loadingTrainings || loadingEnrollments) && <p className="empty-state">Carregando...</p>}
            {!loadingTrainings && myTrainings.length === 0 && (
              <p className="empty-state">Você ainda não é responsável por nenhum treino.</p>
            )}
            <div className="modality-list">
              {myTrainings.map(t => {
                const students = enrollmentsByTraining[t.id] ?? []
                return (
                  <div key={t.id} className="modality-card">
                    <div className="modality-card__header">
                      <div className="modality-card__title-group">
                        <span className="modality-card__name">{t.modality}</span>
                        <span className="modality-card__meta">
                          {formatWeekdays(t.weekdays)} · {t.hour} · {t.address}
                        </span>
                      </div>
                      <LevelSummary enrollments={students} />
                      <span className="modality-card__count">
                        {students.length} / {t.maxStudents} alunos
                      </span>
                    </div>

                    {students.length === 0 ? (
                      <p className="modality-card__empty">Nenhum aluno matriculado</p>
                    ) : (
                      <ul className="student-list">
                        {students.map(e => (
                          <li key={e.id} className="student-item">
                            <span className="student-item__avatar">
                              {e.user.name[0].toUpperCase()}
                            </span>
                            <div className="student-item__info">
                              <span className="student-item__name">{e.user.name}</span>
                              <span className="student-item__email">{e.user.email}</span>
                            </div>
                            <SelfLevelTag level={e.selfLevel} />
                            <button
                              className="row-btn row-btn--edit"
                              onClick={() => setViewAthlete({ id: e.user.id, name: e.user.name })}
                            >
                              Desempenho
                            </button>
                            <button
                              className="student-item__remove"
                              disabled={deletingEnrollmentId === e.id}
                              onClick={() => setConfirmEnrollment(e)}
                              title="Remover aluno"
                            >
                              {deletingEnrollmentId === e.id ? '...' : '✕'}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {tab === 'presencas' && (
          <>
            <h2 className="section-title">Presenças</h2>
            {loadingTrainings && <p className="empty-state">Carregando...</p>}
            {!loadingTrainings && myTrainings.length === 0 && (
              <p className="empty-state">Você ainda não é responsável por nenhum treino.</p>
            )}
            {attendanceTraining && (
              <>
                <div className="filter-bar">
                  <select
                    className="filter-bar__select"
                    aria-label="Treino"
                    value={attendanceTraining.id}
                    onChange={e => setAttendanceTrainingId(Number(e.target.value))}
                  >
                    {myTrainings.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.modality} · {formatWeekdays(t.weekdays)} · {t.hour}
                      </option>
                    ))}
                  </select>
                </div>
                <TrainingAttendance key={attendanceTraining.id} training={attendanceTraining} />
              </>
            )}
          </>
        )}

        {tab === 'eventos' && (
          <>
            <h2 className="section-title">Eventos</h2>
            {loadingEvents && <p className="empty-state">Carregando...</p>}
            {!loadingEvents && events.length === 0 && (
              <p className="empty-state">Nenhum evento cadastrado ainda.</p>
            )}
            <div className="modality-list">
              {events.map(event => {
                const participants = (regsByEvent[event.id] ?? []).filter(r => r.active)
                return (
                  <div key={event.id} className="modality-card">
                    <div className="modality-card__header">
                      <div className="modality-card__title-group">
                        <span className="modality-card__name">{event.title}</span>
                        <span className="modality-card__meta">
                          {event.date ? new Date(event.date).toLocaleDateString('pt-BR') : 'Sem data'} · {event.description}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {event.tournamentBracket && (
                          <span className="training-row__level">Chave: {bracketLabel(event.tournamentBracket.type)}</span>
                        )}
                        <span className="modality-card__count">{participants.length} inscritos</span>
                      </div>
                    </div>

                    <div className="modality-card__actions">
                      <button className="row-btn row-btn--edit" onClick={() => navigate(`/editar-evento/${event.id}`)}>Editar</button>
                      <button className="row-btn row-btn--edit" onClick={() => navigate(`/evento/${event.id}`)}>Ver detalhes</button>
                      {event.tournamentBracket && (
                        <button
                          className={`row-btn row-btn--bracket${bracketOpenId === event.id ? ' row-btn--bracket-active' : ''}`}
                          onClick={() => setBracketOpenId(bracketOpenId === event.id ? null : event.id)}
                        >
                          {bracketOpenId === event.id ? 'Ocultar Chave' : 'Mostrar Chave'}
                        </button>
                      )}
                      <button className="row-btn row-btn--delete" onClick={() => setConfirmDeleteEvent(event)}>Excluir</button>
                    </div>

                    {event.tournamentBracket && bracketOpenId === event.id && (
                      <div className="event-bracket-inline">
                        <BracketVisual
                          type={event.tournamentBracket.type}
                          teamCount={event.tournamentBracket.teamCount}
                          participants={participants.map(r => r.user.name)}
                        />
                      </div>
                    )}

                    {participants.length === 0 ? (
                      <p className="modality-card__empty">Nenhum participante inscrito</p>
                    ) : (
                      <ul className="student-list">
                        {participants.map(r => (
                          <li key={r.id} className="student-item">
                            <span className="student-item__avatar">{r.user.name[0].toUpperCase()}</span>
                            <div className="student-item__info">
                              <span className="student-item__name">{r.user.name}</span>
                              <span className="student-item__email">{r.user.email}</span>
                            </div>
                            <button
                              className="student-item__remove"
                              onClick={() => setConfirmRemoveReg({ reg: r, event })}
                              title="Remover participante"
                            >
                              ✕
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {tab === 'desempenho' && (
          <>
            <h2 className="section-title">Desempenho</h2>
            {loadingPerformance && <p className="empty-state">Carregando...</p>}
            {!loadingPerformance && performance && performance.trainings.length === 0 && (
              <p className="empty-state">Nenhum treino atribuído ainda.</p>
            )}
            {!loadingPerformance && performance && performance.trainings.length > 0 && (
              <>
                <div className="modality-card" style={{ marginBottom: 20 }}>
                  <div className="modality-card__header">
                    <div className="modality-card__title-group">
                      <span className="modality-card__name">Resumo geral</span>
                      <span className="modality-card__meta">
                        {performance.totals.totalActiveStudents} alunos ativos · {performance.totals.trainingsBelowMinimum} treino(s) abaixo do mínimo
                        {performance.totals.overallAvgRating !== null && ` · ★ ${performance.totals.overallAvgRating.toFixed(1)} média geral`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="modality-list">
                  {performance.trainings.map(row => (
                    <div key={row.trainingId} className="modality-card">
                      <div className="modality-card__header">
                        <div className="modality-card__title-group">
                          <span className="modality-card__name">{row.modality}</span>
                          <span className="modality-card__meta">
                            {row.activeCount}/{row.maxStudents} alunos ({row.occupancyPct}%) · {row.inactiveCount} evadidos
                            {row.belowMinimum && ' · abaixo do mínimo'}
                          </span>
                        </div>
                        <span className="modality-card__count">
                          {row.responseCount > 0 ? `★ ${row.avgRating?.toFixed(1)} (${row.responseCount} avaliações)` : 'Sem avaliações ainda'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {viewAthlete && (
        <div className="confirm-overlay" onClick={() => setViewAthlete(null)}>
          <div
            className="performance-modal"
            role="dialog"
            aria-label={`Desempenho de ${viewAthlete.name}`}
            onClick={e => e.stopPropagation()}
          >
            <div className="performance-modal__header">
              <h2 className="section-title">Desempenho · {viewAthlete.name}</h2>
              <button className="performance-modal__close" aria-label="Fechar" onClick={() => setViewAthlete(null)}>×</button>
            </div>
            <AthletePerformanceView athleteId={viewAthlete.id} />
          </div>
        </div>
      )}

      {deletingTraining && (
        <ConfirmDialog
          message={`Excluir o treino de ${deletingTraining.modality} (${formatWeekdays(deletingTraining.weekdays)} · ${deletingTraining.hour})? Todas as matrículas serão perdidas.`}
          confirmLabel="Excluir"
          busy={busy}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTraining(null)}
        />
      )}

      {confirmEnrollment && (
        <ConfirmDialog
          message={`Remover ${confirmEnrollment.user.name} do treino de ${confirmEnrollment.training.modality}?`}
          confirmLabel="Remover"
          onConfirm={handleRemoveEnrollment}
          onCancel={() => setConfirmEnrollment(null)}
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

      {confirmRemoveReg && (
        <ConfirmDialog
          message={`Remover ${confirmRemoveReg.reg.user.name} do evento "${confirmRemoveReg.event.title}"?`}
          confirmLabel="Remover"
          busy={busy}
          onConfirm={handleRemoveRegistration}
          onCancel={() => setConfirmRemoveReg(null)}
        />
      )}
    </div>
  )
}

export default ProfessorDashboard
