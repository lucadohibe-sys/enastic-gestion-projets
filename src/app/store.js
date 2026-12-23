import { configureStore } from '@reduxjs/toolkit';
import workspaceReducer from '../features/workspace/workspaceSlice.js';

const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  if (action.type.startsWith('workspace/') && !action.type.endsWith('/pending')) {
    const { projects, tasks, members, status, error } = storeApi.getState().workspace;
    if (status === 'ready') {
      try {
        localStorage.setItem('enastic-workspace-v1', JSON.stringify({ projects, tasks, members }));
      } catch (storageError) {
        console.error('Impossible de sauvegarder les données localement.', storageError);
      }
    }
    if (error) console.error(error);
  }
  return result;
};

export const store = configureStore({
  reducer: { workspace: workspaceReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistenceMiddleware),
});
