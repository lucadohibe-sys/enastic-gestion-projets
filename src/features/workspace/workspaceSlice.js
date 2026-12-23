import { createAsyncThunk, createSlice, nanoid } from '@reduxjs/toolkit';

const STORAGE_KEY = 'enastic-workspace-v1';

export const loadWorkspace = createAsyncThunk('workspace/load', async () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  let savedWorkspace = null;
  try {
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.members)) {
        throw new Error('Format de sauvegarde invalide.');
      }
      savedWorkspace = parsed;
    }
  } catch (error) {
    console.error('La sauvegarde locale est invalide. Les données du serveur seront utilisées.', error);
  }

  try {
    const response = await fetch('/data/seed.json');
    if (!response.ok) throw new Error(`Le chargement des données a échoué (HTTP ${response.status}).`);
    const seed = await response.json();
    return savedWorkspace || seed;
  } catch (error) {
    if (savedWorkspace) {
      console.warn('Le serveur est indisponible. La dernière sauvegarde locale est utilisée.', error);
      return savedWorkspace;
    }
    throw error;
  }
});

const initialState = { projects: [], tasks: [], members: [], status: 'idle', error: null };
const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    addProject: {
      reducer(state, action) {
        state.projects.unshift(action.payload);
      },
      prepare(project) {
        return { payload: { ...project, id: nanoid(), createdAt: new Date().toISOString().slice(0, 10) } };
      },
    },
    updateProject(state, action) {
      const index = state.projects.findIndex((project) => project.id === action.payload.id);
      if (index !== -1) state.projects[index] = { ...state.projects[index], ...action.payload };
    },
    deleteProject(state, action) {
      state.projects = state.projects.filter((project) => project.id !== action.payload);
      state.tasks = state.tasks.filter((task) => task.projectId !== action.payload);
    },
    addTask: {
      reducer(state, action) {
        state.tasks.unshift(action.payload);
      },
      prepare(task) {
        return { payload: { ...task, id: nanoid(), createdAt: new Date().toISOString().slice(0, 10) } };
      },
    },
    updateTask(state, action) {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) state.tasks[index] = { ...state.tasks[index], ...action.payload };
    },
    deleteTask(state, action) {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
    },
    moveTask(state, action) {
      const task = state.tasks.find((item) => item.id === action.payload.id);
      if (task) task.status = action.payload.status;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadWorkspace.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadWorkspace.fulfilled, (state, action) => {
        state.projects = action.payload.projects;
        state.tasks = action.payload.tasks;
        state.members = action.payload.members;
        state.status = 'ready';
      })
      .addCase(loadWorkspace.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message || 'Une erreur réseau est survenue.';
      });
  },
});

export const { addProject, updateProject, deleteProject, addTask, updateTask, deleteTask, moveTask } = workspaceSlice.actions;
export default workspaceSlice.reducer;
