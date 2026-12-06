import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import * as ui from '../index';
import { AdSlot } from '../AdSlot';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Card } from '../Card';
import { Input } from '../Input';
import { Select } from '../Select';

describe('component barrel', () => {
  it('exports every shared component', () => {
    expect(typeof ui.AdSlot).toBe('function');
    expect(typeof ui.Badge).toBe('function');
    expect(typeof ui.Button).toBe('function');
    expect(typeof ui.Card).toBe('function');
    expect(typeof ui.Input).toBe('function');
    expect(typeof ui.Select).toBe('function');
  });
});

describe('Button', () => {
  it('renders a native button with type=button by default', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Button, null, 'Save'),
    );

    expect(markup).toContain('<button');
    expect(markup).toContain('type="button"');
    expect(markup).toContain('>Save</span></button>');
  });

  it('applies variant and size classes while preserving caller className', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        Button,
        { variant: 'secondary', size: 'lg', className: 'custom-class' },
        'Continue',
      ),
    );

    expect(markup).toContain('bg-me-surface-elevated');
    expect(markup).toContain('min-h-12');
    expect(markup).toContain('custom-class');

    const ghostMarkup = renderToStaticMarkup(
      React.createElement(Button, { variant: 'ghost', size: 'sm' }, 'Back'),
    );

    expect(ghostMarkup).toContain('text-me-fg-secondary');
    expect(ghostMarkup).toContain('hover:bg-me-surface');
    expect(ghostMarkup).toContain('min-h-10');
  });

  it('preserves native attributes and caller-supplied handlers', () => {
    const onClick = vi.fn();
    const element = Button({
      children: 'Submit',
      type: 'submit',
      name: 'action',
      value: 'save',
      form: 'calculator-form',
      onClick,
    });

    expect(element.props.type).toBe('submit');
    expect(element.props.name).toBe('action');
    expect(element.props.value).toBe('save');
    expect(element.props.form).toBe('calculator-form');
    expect(element.props.onClick).toBe(onClick);
    expect(element.props.disabled).toBe(false);
  });

  it('blocks activation and exposes an accessible busy state while loading', () => {
    const onClick = vi.fn();
    const element = Button({
      children: 'Calculate',
      loading: true,
      onClick,
    });
    const markup = renderToStaticMarkup(element);

    expect(element.props.disabled).toBe(true);
    expect(element.props['aria-busy']).toBe(true);
    expect(element.props.onClick).toBeUndefined();
    expect(markup).toContain('disabled=""');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('(loading)');
    expect(markup).toContain('animate-spin');
  });

  it('keeps disabled state readable without relying on opacity alone', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Button, { disabled: true }, 'Unavailable'),
    );

    expect(markup).toContain('disabled=""');
    expect(markup).toContain('disabled:bg-me-primary-soft');
    expect(markup).toContain('disabled:text-me-primary');
    expect(markup).not.toContain('opacity-');
  });

  it('forwards refs through the native button element', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const element = Button({ children: 'Ref', ref });

    expect(element.props.ref).toBe(ref);
  });
});

describe('ref compatibility', () => {
  it('forwards refs through Card and AdSlot without leaking the ref attribute', () => {
    const cardRef = React.createRef<HTMLDivElement>();
    const slotRef = React.createRef<HTMLDivElement>();

    expect(Card({ ref: cardRef, children: null }).props.ref).toBe(cardRef);
    expect(AdSlot({ ref: slotRef }).props.ref).toBe(slotRef);
  });

  it('accepts refs on the hook-based Input and Select without leaking them to the DOM', () => {
    const inputRef = React.createRef<HTMLInputElement>();
    const selectRef = React.createRef<HTMLSelectElement>();

    const inputMarkup = renderToStaticMarkup(
      React.createElement(Input, { ref: inputRef, label: 'Age' }),
    );
    const selectMarkup = renderToStaticMarkup(
      React.createElement(Select, { ref: selectRef, label: 'Country' }, [
        React.createElement('option', { key: 'ca', value: 'ca' }, 'Canada'),
      ]),
    );

    expect(inputMarkup).toContain('<input');
    expect(selectMarkup).toContain('<select');
    expect(inputMarkup).not.toMatch(/\sref="/);
    expect(selectMarkup).not.toMatch(/\sref="/);
  });
});

describe('Input', () => {
  const INPUT_ID = /<input[^>]*\sid="([^"]+)"/;
  const DESCRIBED_BY = /aria-describedby="([^"]*)"/;

  it('renders a bare native input when no field wrapper is requested', () => {
    const handler: React.ChangeEventHandler<HTMLInputElement> = () => {};
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        name: 'age',
        type: 'number',
        inputMode: 'numeric',
        value: 30,
        onChange: handler,
      }),
    );

    expect(markup.startsWith('<input')).toBe(true);
    expect(markup).toContain('type="number"');
    expect(markup).toContain('name="age"');
    expect(markup).toMatch(/input[Mm]ode="numeric"/);
    expect(markup).toContain('value="30"');
    expect(markup).not.toContain('onchange');
    expect(markup).not.toMatch(/\sref="/);
  });

  it('associates label, hint and error while preserving native state', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        id: 'years',
        label: 'Years of experience',
        hint: 'Enter whole years',
        error: 'This field is required',
        type: 'number',
        name: 'years',
        required: true,
        disabled: true,
        min: 0,
        max: 40,
      }),
    );

    expect(markup).toContain('<label for="years"');
    expect(markup).toContain('id="years"');
    expect(markup).toContain('required=""');
    expect(markup).toContain('disabled=""');
    expect(markup).toContain('min="0"');
    expect(markup).toContain('max="40"');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('aria-describedby="years-hint years-error"');
    expect(markup).toContain('id="years-hint"');
    expect(markup).toContain('role="alert"');
    expect(markup).toContain('id="years-error"');
  });

  it('merges a caller aria-describedby and supports the invalid prop', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        id: 'score',
        'aria-describedby': 'external-note',
        invalid: true,
      }),
    );

    expect(markup).toContain('aria-describedby="external-note"');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('border-me-error-fg');
  });

  it('generates an id and associates label, hint and error when no id is supplied', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        label: 'Years of experience',
        hint: 'Enter whole years',
        error: 'This field is required',
      }),
    );

    const controlId = markup.match(INPUT_ID)?.[1];
    expect(controlId).toBeTruthy();
    expect(controlId).not.toBe('undefined');
    expect(markup).toContain(`<label for="${controlId}"`);
    expect(markup).toContain(`id="${controlId}-hint"`);
    expect(markup).toContain(`id="${controlId}-error"`);
    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      `${controlId}-hint ${controlId}-error`,
    );
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('role="alert"');
  });

  it('treats an empty caller id as absent and still associates the label', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, { id: '', label: 'Age', hint: 'Whole years' }),
    );

    const controlId = markup.match(INPUT_ID)?.[1];
    expect(controlId).toBeTruthy();
    expect(controlId).not.toBe('');
    expect(markup).toContain(`<label for="${controlId}"`);
    expect(markup).toContain(`id="${controlId}-hint"`);
  });

  it('generates distinct ids for multiple instances in one rendered tree', () => {
    const markup = renderToStaticMarkup(
      React.createElement('div', null, [
        React.createElement(Input, { key: 'a', label: 'First' }),
        React.createElement(Input, { key: 'b', label: 'Second' }),
      ]),
    );

    const ids = Array.from(markup.matchAll(new RegExp(INPUT_ID, 'g'))).map(
      (match) => match[1],
    );
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
    expect(markup).toContain(`<label for="${ids[0]}"`);
    expect(markup).toContain(`<label for="${ids[1]}"`);
  });

  it('preserves an explicit id when one is supplied', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, { id: 'custom-age', label: 'Age', hint: 'Years' }),
    );

    expect(markup).toContain('id="custom-age"');
    expect(markup).toContain('<label for="custom-age"');
    expect(markup).toContain('id="custom-age-hint"');
  });

  it('merges caller aria-describedby with internal references', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        id: 'years',
        label: 'Years',
        hint: 'Whole years',
        error: 'Required',
        'aria-describedby': 'external-note',
      }),
    );

    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      'external-note years-hint years-error',
    );
  });

  it('deduplicates aria-describedby references supplied by the caller', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, {
        id: 'years',
        hint: 'Whole years',
        error: 'Required',
        'aria-describedby': 'years-hint external-note years-hint',
      }),
    );

    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      'years-hint external-note years-error',
    );
  });

  it('omits aria-invalid when the field is valid', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Input, { label: 'Age', hint: 'Years' }),
    );

    expect(markup).not.toContain('aria-invalid');
    expect(markup).not.toContain('border-me-error-fg');
  });
});

describe('Select', () => {
  const SELECT_ID = /<select[^>]*\sid="([^"]+)"/;
  const DESCRIBED_BY = /aria-describedby="([^"]*)"/;

  it('renders a native select with caller children and handlers', () => {
    const handler: React.ChangeEventHandler<HTMLSelectElement> = () => {};
    const children = [
      React.createElement('option', { key: 'ca', value: 'ca' }, 'Canada'),
      React.createElement('option', { key: 'other', value: 'other' }, 'Other'),
    ];
    const markup = renderToStaticMarkup(
      React.createElement(Select, { name: 'country', onChange: handler }, children),
    );

    expect(markup.startsWith('<select')).toBe(true);
    expect(markup).toContain('name="country"');
    expect(markup).not.toContain('onchange');
    expect(markup).toContain('<option value="ca">Canada</option>');
    expect(markup).toContain('<option value="other">Other</option>');
  });

  it('supports label, error, required and disabled associations', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        Select,
        {
          id: 'province',
          label: 'Province',
          hint: 'Pick a province',
          error: 'Choose a province',
          required: true,
          disabled: true,
        },
        React.createElement('option', { value: '' }, 'Select…'),
      ),
    );

    expect(markup).toContain('<label for="province"');
    expect(markup).toContain('required=""');
    expect(markup).toContain('disabled=""');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('aria-describedby="province-hint province-error"');
    expect(markup).toContain('role="alert"');
  });

  it('generates an id and associates label, hint and error when no id is supplied', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        Select,
        { label: 'Province', hint: 'Pick a province', error: 'Choose a province' },
        React.createElement('option', { value: '' }, 'Select…'),
      ),
    );

    const controlId = markup.match(SELECT_ID)?.[1];
    expect(controlId).toBeTruthy();
    expect(controlId).not.toBe('undefined');
    expect(markup).toContain(`<label for="${controlId}"`);
    expect(markup).toContain(`id="${controlId}-hint"`);
    expect(markup).toContain(`id="${controlId}-error"`);
    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      `${controlId}-hint ${controlId}-error`,
    );
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('role="alert"');
  });

  it('treats an empty caller id as absent and still associates the label', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        Select,
        { id: '', label: 'Province', hint: 'Pick a province' },
        React.createElement('option', { value: 'on' }, 'Ontario'),
      ),
    );

    const controlId = markup.match(SELECT_ID)?.[1];
    expect(controlId).toBeTruthy();
    expect(markup).toContain(`<label for="${controlId}"`);
    expect(markup).toContain(`id="${controlId}-hint"`);
  });

  it('generates distinct ids for multiple instances in one rendered tree', () => {
    const markup = renderToStaticMarkup(
      React.createElement('div', null, [
        React.createElement(
          Select,
          { key: 'a', label: 'First' },
          React.createElement('option', { value: '1' }, 'One'),
        ),
        React.createElement(
          Select,
          { key: 'b', label: 'Second' },
          React.createElement('option', { value: '2' }, 'Two'),
        ),
      ]),
    );

    const ids = Array.from(markup.matchAll(new RegExp(SELECT_ID, 'g'))).map(
      (match) => match[1],
    );
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
    expect(markup).toContain(`<label for="${ids[0]}"`);
    expect(markup).toContain(`<label for="${ids[1]}"`);
  });

  it('preserves an explicit id when one is supplied', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        Select,
        { id: 'custom-province', label: 'Province' },
        React.createElement('option', { value: 'on' }, 'Ontario'),
      ),
    );

    expect(markup).toContain('id="custom-province"');
    expect(markup).toContain('<label for="custom-province"');
  });

  it('merges caller aria-describedby with internal references', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Select, {
        id: 'province',
        label: 'Province',
        hint: 'Pick a province',
        error: 'Choose a province',
        'aria-describedby': 'external-note',
      }),
    );

    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      'external-note province-hint province-error',
    );
  });

  it('deduplicates aria-describedby references supplied by the caller', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Select, {
        id: 'province',
        hint: 'Pick a province',
        error: 'Choose a province',
        'aria-describedby': 'province-hint external-note province-hint',
      }),
    );

    expect(markup.match(DESCRIBED_BY)?.[1]).toBe(
      'province-hint external-note province-error',
    );
  });

  it('omits aria-invalid when the select is valid', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Select, { label: 'Province' }, [
        React.createElement('option', { key: 'on', value: 'on' }, 'Ontario'),
      ]),
    );

    expect(markup).not.toContain('aria-invalid');
    expect(markup).not.toContain('border-me-error-fg');
  });
});

describe('Card', () => {
  it('consumes surface, border, radius, spacing and elevation tokens', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Card, null, 'Card content'),
    );

    expect(markup).toContain('bg-me-surface-elevated');
    expect(markup).toContain('border-me-border');
    expect(markup).toContain('rounded-me-lg');
    expect(markup).toContain('p-me-card');
    expect(markup).toContain('shadow-me-subtle');
    expect(markup).toContain('Card content');
  });

  it('supports padding and elevation overrides and keeps caller className', () => {
    const element = Card({
      padding: 'none',
      elevation: 'raised',
      className: 'custom-card',
      children: 'Content',
    });

    expect(element.props.className).toContain('shadow-me-raised');
    expect(element.props.className).not.toContain('p-me-card');
    expect(element.props.className).toContain('custom-card');
    expect(element.props.role).toBeUndefined();
  });
});

describe('Badge', () => {
  it('uses neutral tokens by default and names the status for screen readers', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Badge, null, 'Draft'),
    );

    expect(markup).toContain('bg-me-surface');
    expect(markup).toContain('text-me-fg-secondary');
    expect(markup).toContain('<span class="sr-only">Note: </span>');
    expect(markup).toContain('Draft');
  });

  it.each([
    ['success', 'bg-me-success-bg', 'text-me-success-fg', 'Success: '],
    ['warning', 'bg-me-warning-bg', 'text-me-warning-fg', 'Warning: '],
    ['error', 'bg-me-error-bg', 'text-me-error-fg', 'Error: '],
  ] as const)('renders the %s variant with non-colour status text', (variant, bg, fg, label) => {
    const markup = renderToStaticMarkup(
      React.createElement(Badge, { variant }, 'Status'),
    );

    expect(markup).toContain(bg);
    expect(markup).toContain(fg);
    expect(markup).toContain(label);
  });
});

describe('AdSlot', () => {
  it('reserves 90px by default with the visible Advertisement label', () => {
    const markup = renderToStaticMarkup(React.createElement(AdSlot, null));

    expect(markup).toContain('role="region"');
    expect(markup).toContain('aria-label="Advertisement"');
    expect(markup).toContain('min-h-[90px]');
    expect(markup).toContain('bg-me-surface');
    expect(markup).toContain('text-me-fg-muted');
    expect(markup).toContain('>Advertisement</div>');
  });

  it('supports a large slot, custom label and caller className', () => {
    const markup = renderToStaticMarkup(
      React.createElement(AdSlot, {
        size: 'large',
        label: 'Sponsored',
        className: 'custom-slot',
      }),
    );

    expect(markup).toContain('min-h-[250px]');
    expect(markup).toContain('aria-label="Sponsored"');
    expect(markup).toContain('custom-slot');
    expect(markup).toContain('>Sponsored</div>');
  });
});
