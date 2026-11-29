import { useEffect, useRef, useState } from 'react';

const roleLabels = { USER: 'Cliente', SHIPPER: 'Shipper', ADMIN: 'Administrador' };

export default function AdminUsers({ loadUsers, updateRole }) {
  const [users, setUsers] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const saving = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    loadUsers(controller.signal).then(
      (rows) => {
        if (!controller.signal.aborted) setUsers(rows);
      },
      (error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      },
    );
    return () => controller.abort();
  }, [loadUsers, attempt]);

  async function changeRole(user) {
    if (saving.current || !['USER', 'SHIPPER'].includes(user.role)) return;
    saving.current = true;
    setSavingId(user.id);
    setFeedback(null);
    try {
      const role = user.role === 'SHIPPER' ? 'USER' : 'SHIPPER';
      const updated = await updateRole(user.id, role);
      setUsers((rows) => rows.map((row) => row.id === updated.id ? updated : row));
      setFeedback({
        message: role === 'SHIPPER'
          ? `Asignaste el rol Shipper a ${user.nickname}. Se aplicará al renovar la sesión.`
          : `Quitaste el rol Shipper a ${user.nickname}. Se aplicará al renovar la sesión.`,
      });
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      saving.current = false;
      setSavingId(null);
    }
  }

  return (
    <main className="container py-4">
      <h1 className="h2 mb-4">Administración de usuarios</h1>
      {feedback?.message && <p role="status" className="alert alert-success">{feedback.message}</p>}
      {feedback?.error && <p role="alert" className="alert alert-danger">{feedback.error}</p>}
      {loadError ? (
        <div role="alert" className="alert alert-danger d-flex flex-wrap align-items-center gap-2">
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => {
            setLoadError('');
            setAttempt((value) => value + 1);
          }}>Reintentar</button>
        </div>
      ) : !users ? <p role="status">Cargando usuarios…</p> : users.length === 0 ? (
        <p role="status">No hay usuarios registrados.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th scope="col">Usuario</th>
                <th scope="col">Correo</th>
                <th scope="col">Rol</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const action = user.role === 'SHIPPER' ? 'Quitar rol Shipper' : 'Asignar Shipper';
                return (
                  <tr key={user.id}>
                    <th scope="row">{user.nickname}</th>
                    <td>{user.email}</td>
                    <td>{roleLabels[user.role] ?? user.role}</td>
                    <td>
                      {['USER', 'SHIPPER'].includes(user.role) && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          aria-label={`${action} a ${user.nickname}`}
                          disabled={savingId !== null}
                          onClick={() => changeRole(user)}
                        >{savingId === user.id ? 'Guardando…' : action}</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
