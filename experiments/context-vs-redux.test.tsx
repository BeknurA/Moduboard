/*
 * Experiment 2. How many components render again when one task changes?
 *
 * 200 cards read their task either from a single React context or from the
 * Redux store through a selector. Then the status of one task changes.
 */
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { act, render } from '@testing-library/react';
import { createContext, memo, useContext, useState } from 'react';
import { Provider, useSelector } from 'react-redux';
import { expect, it } from 'vitest';

const CARDS = 200;
const ids = Array.from({ length: CARDS }, (_, i) => i);
const initial = ids.map((id) => ({ id, status: 'todo' }));
type State = typeof initial;

it('counts card renders after one task changes', () => {
  const renders = { context: 0, redux: 0 };

  const TasksContext = createContext<State>(initial);
  let changeInContext = () => {};
  const ContextCard = memo(({ id }: { id: number }) => {
    const task = useContext(TasksContext)[id]!;
    renders.context += 1;
    return <li>{task.status}</li>;
  });
  const contextCards = ids.map((id) => <ContextCard key={id} id={id} />);
  function ContextApp() {
    const [tasks, setTasks] = useState(initial);
    changeInContext = () => setTasks((all) => all.map((task) => (task.id === 0 ? { ...task, status: 'done' } : task)));
    return <TasksContext value={tasks}>{contextCards}</TasksContext>;
  }

  const slice = createSlice({
    name: 'tasks',
    initialState: initial,
    reducers: {
      completed: (state, { payload }: { payload: number }) => {
        state[payload]!.status = 'done';
      },
    },
  });
  const store = configureStore({ reducer: slice.reducer });
  const ReduxCard = memo(({ id }: { id: number }) => {
    const task = useSelector((state: State) => state[id]!);
    renders.redux += 1;
    return <li>{task.status}</li>;
  });

  render(<ContextApp />);
  render(
    <Provider store={store}>
      {ids.map((id) => (
        <ReduxCard key={id} id={id} />
      ))}
    </Provider>,
  );
  renders.context = 0;
  renders.redux = 0;

  act(() => changeInContext());
  act(() => void store.dispatch(slice.actions.completed(0)));

  console.log(`Cards rendered again out of ${CARDS}: context ${renders.context}, Redux ${renders.redux}`);
  expect(renders).toEqual({ context: CARDS, redux: 1 });
});
