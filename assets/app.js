/* Wires a calculator page to its form: reads inputs, validates, recomputes on
   every change, and writes the result panel. No framework, no build step. */

function readField(field, el) {
  if (field.type === 'select') return el.value;
  const raw = el.value.trim();
  return raw === '' ? NaN : Number(raw);
}

async function init() {
  const root = document.querySelector('[data-calc]');
  if (!root) return;
  // The registry and the calculator modules are fetched only on pages that have
  // a form, so the guide and static pages skip about 25 KB of JavaScript.
  const { CALCS } = await import('./calculators.js');
  const calc = CALCS[root.dataset.calc];
  if (!calc) return;

  const form = root.tagName === 'FORM' ? root : root.querySelector('form');
  if (!form) return;
  const out = document.getElementById('result');
  const fields = calc.fields;
  const inputs = new Map(fields.map((field) => [field.id, form.querySelector(`#${field.id}`)]));

  function setError(field, message) {
    const wrap = form.querySelector(`[data-field="${field.id}"]`);
    const errorEl = wrap.querySelector('.field-error');
    const input = inputs.get(field.id);
    wrap.classList.toggle('has-error', Boolean(message));
    if (message) {
      errorEl.textContent = message;
      input.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  function validate(values) {
    const errors = {};
    fields.forEach((field) => {
      if (field.type === 'select') return;
      const el = inputs.get(field.id);
      const value = values[field.id];
      if (el.value.trim() === '') {
        errors[field.id] = 'Enter a number.';
      } else if (!Number.isFinite(value)) {
        errors[field.id] = `Enter a number, for example ${field.example || '100'}.`;
      } else if (field.min !== undefined && value < field.min) {
        errors[field.id] = field.minMessage || `Enter a value of at least ${field.min}.`;
      } else if (field.max !== undefined && value > field.max) {
        errors[field.id] = field.maxMessage || `Enter a value of at most ${field.max}.`;
      }
    });
    if (Object.keys(errors).length === 0 && calc.validate) {
      return calc.validate(values) || {};
    }
    return errors;
  }

  function update() {
    const values = {};
    fields.forEach((field) => {
      values[field.id] = readField(field, inputs.get(field.id));
    });

    const errors = validate(values);
    fields.forEach((field) => setError(field, errors[field.id]));

    if (Object.keys(errors).length > 0) {
      out.innerHTML =
        '<div class="result-empty"><p>Results appear here once every field has a valid value.</p></div>';
      return;
    }

    let data = null;
    try {
      data = calc.compute(values);
    } catch (error) {
      data = null;
    }
    if (!data) {
      out.innerHTML =
        '<div class="result-empty"><p>These values could not be calculated. Check the inputs.</p></div>';
      return;
    }
    out.innerHTML = calc.render(values, data);
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
  form.addEventListener('reset', () => {
    window.setTimeout(update, 0);
  });
  update();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
