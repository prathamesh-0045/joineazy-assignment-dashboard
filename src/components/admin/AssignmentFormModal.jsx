import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { isValidUrl } from '../../utils/assignments';

const inputCls =
  'w-full rounded border bg-surface px-3 text-sm placeholder:text-subtle aria-[invalid=true]:border-bad';

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-subtle">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Enter a title.';
  if (!v.description.trim()) e.description = 'Add a short description so students know what to submit.';
  if (!v.dueDate) e.dueDate = 'Choose a due date.';
  if (!v.driveLink.trim()) e.driveLink = 'Add the Google Drive link students will submit to.';
  else if (!isValidUrl(v.driveLink.trim())) e.driveLink = 'Enter a full link starting with https://';
  if (v.audience === 'selected' && v.selected.length === 0) e.selected = 'Select at least one student.';
  return e;
}

export default function AssignmentFormModal({ assignment, students, onSave, onClose }) {
  const editing = Boolean(assignment);
  const [values, setValues] = useState(() => ({
    title: assignment?.title ?? '',
    description: assignment?.description ?? '',
    dueDate: assignment?.dueDate ?? '',
    driveLink: assignment?.driveLink ?? '',
    audience: assignment && assignment.assignedTo !== 'all' ? 'selected' : 'all',
    selected: assignment && assignment.assignedTo !== 'all' ? assignment.assignedTo : [],
  }));
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const toggleStudent = (id) =>
    setValues((v) => ({
      ...v,
      selected: v.selected.includes(id) ? v.selected.filter((s) => s !== id) : [...v.selected, id],
    }));

  const submit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`f-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    onSave({
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      driveLink: values.driveLink.trim(),
      assignedTo: values.audience === 'all' ? 'all' : values.selected,
    });
  };

  const aria = (key) => ({
    'aria-invalid': errors[key] ? 'true' : 'false',
    'aria-describedby': errors[key] ? `f-${key}-error` : undefined,
  });

  return (
    <Modal
      size="lg"
      title={editing ? 'Edit assignment' : 'New assignment'}
      description={editing ? 'Changes apply for every assigned student straight away.' : undefined}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="assignment-form">
            {editing ? 'Save changes' : 'Create assignment'}
          </Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={submit} noValidate className="space-y-4">
        <Field id="f-title" label="Title" error={errors.title}>
          <input
            id="f-title"
            data-autofocus
            value={values.title}
            onChange={set('title')}
            maxLength={100}
            placeholder="e.g. ER diagram for a library system"
            className={`${inputCls} h-9 ${errors.title ? 'border-bad' : 'border-line'}`}
            {...aria('title')}
          />
        </Field>
        <Field id="f-description" label="Description" error={errors.description}>
          <textarea
            id="f-description"
            rows={3}
            value={values.description}
            onChange={set('description')}
            placeholder="What should students submit, and in what format?"
            className={`${inputCls} py-2 ${errors.description ? 'border-bad' : 'border-line'}`}
            {...aria('description')}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="f-dueDate" label="Due date" error={errors.dueDate}>
            <input
              id="f-dueDate"
              type="date"
              value={values.dueDate}
              onChange={set('dueDate')}
              className={`${inputCls} h-9 ${errors.dueDate ? 'border-bad' : 'border-line'}`}
              {...aria('dueDate')}
            />
          </Field>
          <Field id="f-driveLink" label="Google Drive link" error={errors.driveLink}>
            <input
              id="f-driveLink"
              type="url"
              inputMode="url"
              value={values.driveLink}
              onChange={set('driveLink')}
              placeholder="https://drive.google.com/…"
              className={`${inputCls} h-9 ${errors.driveLink ? 'border-bad' : 'border-line'}`}
              {...aria('driveLink')}
            />
          </Field>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Assign to</legend>
          <div className="flex gap-4 text-sm">
            {[
              ['all', 'All students'],
              ['selected', 'Selected students'],
            ].map(([val, label]) => (
              <label key={val} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="audience"
                  value={val}
                  checked={values.audience === val}
                  onChange={set('audience')}
                  className="h-4 w-4 accent-[rgb(var(--brand))]"
                />
                {label}
              </label>
            ))}
          </div>

          {values.audience === 'selected' && (
            <div className="mt-3 rounded border border-line">
              <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs text-muted">
                <span>{values.selected.length} selected</span>
                <button
                  type="button"
                  className="font-medium text-brand hover:underline"
                  onClick={() =>
                    setValues((v) => ({
                      ...v,
                      selected: v.selected.length === students.length ? [] : students.map((s) => s.id),
                    }))
                  }
                >
                  {values.selected.length === students.length ? 'Clear all' : 'Select all'}
                </button>
              </div>
              <ul id="f-selected" tabIndex={-1} className="divide-y divide-line">
                {students.map((s) => (
                  <li key={s.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-sunken">
                      <input
                        type="checkbox"
                        checked={values.selected.includes(s.id)}
                        onChange={() => toggleStudent(s.id)}
                        className="h-4 w-4 accent-[rgb(var(--brand))]"
                      />
                      <span className="flex-1">{s.name}</span>
                      <span className="hidden text-xs text-subtle sm:inline">{s.email}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {errors.selected && <p className="mt-1 text-xs font-medium text-bad">{errors.selected}</p>}
        </fieldset>
      </form>
    </Modal>
  );
}
