---
title: Getting started with React
description: A short intro to components, props, and state so you can build a first React UI.
date: 2026-12-12
---

React is a JavaScript library for building user interfaces from reusable components. Each component describes a piece of the screen, then React updates the DOM when the data behind that UI changes.

## Components and props

A component is a function that returns markup. Props are the inputs you pass into that function:

```jsx
function Greeting({ name }) {
  return <h1>Hello, {name}</h1>;
}
```

Compose small components instead of one large page. That keeps the UI easier to reason about and reuse.

## State

When a value can change over time, keep it in state. Clicking a button can update that state, and React re-renders the component with the new value.

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
```

Start with a single component, pass data through props, and add state only when the UI needs to remember something.
