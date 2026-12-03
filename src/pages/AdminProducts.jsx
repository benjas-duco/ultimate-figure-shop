import { useEffect, useRef, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { formatPrice } from '../data/products.js';

const brands = {
  POPUP_PARADE: 'Pop Up Parade',
  NENDROID: 'Nendroid Series',
  FIGMA: 'Figma',
  SCALE_FIGURE: 'Scale Figure',
};

const states = {
  AVAILABLE: 'Disponible',
  UNAVAILABLE: 'No disponible',
  ON_PRODUCTION: 'En producción',
  PRE_SALE: 'Preventa',
  ON_SALE: 'En oferta',
  DELETED: 'Eliminada',
};

function FigureEditor({ figure, onSave, onClose }) {
  const [fields, setFields] = useState({
    name: figure?.name ?? '',
    brand: figure?.brand ?? 'POPUP_PARADE',
    price: figure?.price ?? '',
    state: figure?.state ?? 'AVAILABLE',
    units: figure?.units ?? 0,
    tags: figure?.tags?.join('\n') ?? '',
    imageUrl: figure?.imageUrl ?? '',
    description: figure?.description ?? '',
    featured: figure?.featured ? 'true' : 'false', // el select trabaja con texto
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  function changeField(event) {
    const { name, value } = event.target;
    setFields((previous) => ({ ...previous, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;

    const name = fields.name.trim();
    const tags = fields.tags.split('\n').map((tag) => tag.trim()).filter(Boolean);
    if (!name) {
      setError('Ingresa el nombre de la figura.');
      return;
    }
    if (tags.some((tag) => tag.length > 50)) {
      setError('Cada etiqueta puede tener hasta 50 caracteres.');
      return;
    }

    pending.current = true;
    setSaving(true);
    setError('');
    try {
      await onSave({
        name,
        brand: fields.brand,
        price: Number(fields.price),
        state: fields.state,
        units: Number(fields.units),
        tags,
        imageUrl: fields.imageUrl.trim() || null,
        description: fields.description.trim() || null,
        featured: fields.featured === 'true',
        // La API reemplaza todo en un PUT: se reenvía el descuento actual para no borrarlo al editar
        discountPercent: figure?.discountPercent ?? 0,
      });
    } catch (failure) {
      setError(failure.message || 'No se pudo guardar la figura.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <Modal
      show
      size="lg"
      backdrop={saving ? 'static' : true}
      keyboard={!saving}
      onHide={saving ? undefined : onClose}
      aria-labelledby="figure-editor-title"
    >
      <form onSubmit={submit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title id="figure-editor-title">{figure ? 'Editar figura' : 'Nueva figura'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <fieldset disabled={saving} className="row g-3">
            <div className="col-12">
              <label className="form-label" htmlFor="figure-name">Nombre</label>
              <input
                id="figure-name"
                name="name"
                className="form-control"
                value={fields.name}
                onChange={changeField}
                maxLength={200}
                autoFocus
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="figure-brand">Marca</label>
              <select id="figure-brand" name="brand" className="form-select" value={fields.brand} onChange={changeField}>
                {Object.entries(brands).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="figure-state">Estado</label>
              <select id="figure-state" name="state" className="form-select" value={fields.state} onChange={changeField}>
                {Object.entries(states).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="figure-price">Precio</label>
              <input
                id="figure-price"
                name="price"
                className="form-control"
                type="number"
                min="0.01"
                max="9999999999.99"
                step="0.01"
                value={fields.price}
                onChange={changeField}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="figure-units">Stock</label>
              <input
                id="figure-units"
                name="units"
                className="form-control"
                type="number"
                min="0"
                max="2147483647"
                step="1"
                value={fields.units}
                onChange={changeField}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="figure-featured">Destacado</label>
              <select id="figure-featured" name="featured" className="form-select" value={fields.featured} onChange={changeField}>
                <option value="false">No</option>
                <option value="true">Sí</option>
              </select>
              <div className="form-text">Si es «Sí», la figura aparece en el banner «Productos destacados» del inicio.</div>
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="figure-image-url">URL de la imagen</label>
              <input
                id="figure-image-url"
                name="imageUrl"
                className="form-control"
                value={fields.imageUrl}
                onChange={changeField}
                maxLength={500}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="figure-description">Descripción</label>
              <textarea
                id="figure-description"
                name="description"
                className="form-control"
                rows={3}
                value={fields.description}
                onChange={changeField}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="figure-tags">Etiquetas</label>
              <textarea
                id="figure-tags"
                name="tags"
                className="form-control"
                rows={2}
                aria-describedby="figure-tags-format"
                value={fields.tags}
                onChange={changeField}
              />
              <div className="form-text" id="figure-tags-format">Escribe una etiqueta por línea.</div>
            </div>
          </fieldset>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className="btn btn-dark" disabled={saving}>{saving ? 'Guardando…' : 'Guardar figura'}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function AdminProducts({ loadFigures, createFigure, updateFigure, deleteFigure }) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const pendingRemoval = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    loadFigures(controller.signal).then(
      (figures) => {
        if (!controller.signal.aborted) setResult({ revision, figures });
      },
      (error) => {
        if (!controller.signal.aborted) setResult({
          revision,
          error: error.message || 'No se pudo cargar el inventario.',
        });
      },
    );
    return () => controller.abort();
  }, [loadFigures, revision]);

  const current = result?.revision === revision ? result : null;
  const figures = current?.figures ?? [];

  function openEditor(figure) {
    setNotice('');
    setDeleteError('');
    setEditor({ figure });
  }

  async function save(body) {
    const editing = editor.figure;
    if (editing) await updateFigure(editing.id, body);
    else await createFigure(body);
    setEditor(null);
    setNotice(editing ? 'Figura actualizada.' : 'Figura creada.');
    setRevision((previous) => previous + 1);
  }

  async function remove(figure) {
    if (pendingRemoval.current || !window.confirm(`¿Quitar «${figure.name}» del catálogo público?`)) return;
    pendingRemoval.current = true;
    setRemoving(figure.id);
    setDeleteError('');
    setNotice('');
    try {
      await deleteFigure(figure.id);
      setNotice('Figura eliminada del catálogo público.');
      setRevision((previous) => previous + 1);
    } catch (failure) {
      setDeleteError(failure.message || 'No se pudo quitar la figura.');
    } finally {
      pendingRemoval.current = false;
      setRemoving(null);
    }
  }

  return (
    <main className="container py-4 mb-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="h2 mb-0">Administración de productos</h1>
        <button type="button" className="btn btn-dark" onClick={() => openEditor(null)} disabled={removing !== null}>
          Nueva figura
        </button>
      </div>

      {notice && <p className="alert alert-success" role="status">{notice}</p>}
      {deleteError && <p className="alert alert-danger" role="alert">{deleteError}</p>}
      {!current && <p role="status">Cargando inventario…</p>}
      {current?.error && (
        <div className="alert alert-danger" role="alert">
          <p>{current.error}</p>
          <button type="button" className="btn btn-outline-danger" onClick={() => setRevision((previous) => previous + 1)}>
            Reintentar
          </button>
        </div>
      )}
      {current?.figures && figures.length === 0 && <p className="text-body-secondary">Aún no hay figuras registradas.</p>}
      {figures.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <caption className="visually-hidden">Inventario completo de figuras</caption>
            <thead>
              <tr>
                <th scope="col">Figura</th>
                <th scope="col">Marca</th>
                <th scope="col" className="text-end">Precio</th>
                <th scope="col" className="text-end">Stock</th>
                <th scope="col">Estado</th>
                <th scope="col" className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {figures.map((figure) => (
                <tr key={figure.id}>
                  <th scope="row">
                    {figure.name}
                    {figure.featured && <span className="badge text-bg-warning ms-2">Destacada</span>}
                  </th>
                  <td>{figure.brandLabel || brands[figure.brand]}</td>
                  <td className="text-end">{formatPrice(Number(figure.price))}</td>
                  <td className="text-end">{figure.units}</td>
                  <td>
                    <span className={`badge ${figure.state === 'DELETED' ? 'text-bg-danger' : 'text-bg-light'}`}>
                      {states[figure.state]}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        aria-label={`Editar ${figure.name}`}
                        onClick={() => openEditor(figure)}
                        disabled={removing !== null}
                      >
                        Editar
                      </button>
                      {figure.state !== 'DELETED' && deleteFigure && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          aria-label={`Quitar ${figure.name}`}
                          onClick={() => remove(figure)}
                          disabled={removing !== null}
                        >
                          {removing === figure.id ? 'Quitando…' : 'Quitar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editor && <FigureEditor figure={editor.figure} onSave={save} onClose={() => setEditor(null)} />}
    </main>
  );
}
