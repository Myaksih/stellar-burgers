import {
  forgotPasswordApi,
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  resetPasswordApi,
  updateUserApi,
} from '@api';
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';

import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TUser } from '@utils-types';

const clearTokens = (): void => {
  localStorage.removeItem('refreshToken');
  deleteCookie('accessToken');
};

type AuthResponse = Awaited<ReturnType<typeof loginUserApi>>;

const saveSession = ({
  user,
  accessToken,
  refreshToken: token,
}: AuthResponse): TUser => {
  setCookie('accessToken', accessToken);
  localStorage.setItem('refreshToken', token);
  return user;
};

export const checkSession = createAsyncThunk('user/check', async () => {
  try {
    if (!getCookie('accessToken')) {
      if (!localStorage.getItem('refreshToken')) return null;
      await refreshToken();
    }

    const response = await getUserApi();
    if (!response.success) throw new Error('Не удалось получить данные пользователя');
    return response.user;
  } catch (error) {
    clearTokens();
    throw error;
  }
});

export const login = createAsyncThunk(
  'user/login',
  async (data: Parameters<typeof loginUserApi>[0]) =>
    saveSession(await loginUserApi(data))
);
export const register = createAsyncThunk(
  'user/register',
  async (data: Parameters<typeof registerUserApi>[0]) =>
    saveSession(await registerUserApi(data))
);
export const updateUser = createAsyncThunk(
  'user/update',
  async (data: Parameters<typeof updateUserApi>[0]) => {
    const response = await updateUserApi(data);
    if (!response.success) throw new Error('Не удалось сохранить профиль');
    return response.user;
  }
);
export const logout = createAsyncThunk('user/logout', async () => {
  const response = await logoutApi();
  if (!response.success) throw new Error('Не удалось выйти из аккаунта');
  clearTokens();
});
export const requestPasswordReset = createAsyncThunk(
  'user/forgotPassword',
  async (data: Parameters<typeof forgotPasswordApi>[0]) => {
    await forgotPasswordApi(data);
    localStorage.setItem('resetPassword', 'true');
  }
);
export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async (data: Parameters<typeof resetPasswordApi>[0]) => {
    await resetPasswordApi(data);
    localStorage.removeItem('resetPassword');
  }
);

const initialState: {
  user: TUser | null;
  checked: boolean;
  request: string | null;
  error: string | null;
} = { user: null, checked: false, request: null, error: null };

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.checked = true;
      })
      .addCase(checkSession.rejected, (state) => {
        state.checked = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      .addMatcher(
        isAnyOf(login.fulfilled, register.fulfilled, updateUser.fulfilled),
        (state, { payload }) => {
          state.user = payload;
        }
      )
      .addMatcher(
        isAnyOf(
          login.pending,
          register.pending,
          updateUser.pending,
          logout.pending,
          requestPasswordReset.pending,
          resetPassword.pending
        ),
        (state, { meta }) => {
          state.request = meta.requestId;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(
          login.fulfilled,
          register.fulfilled,
          updateUser.fulfilled,
          logout.fulfilled,
          requestPasswordReset.fulfilled,
          resetPassword.fulfilled
        ),
        (state) => {
          state.request = null;
        }
      )
      .addMatcher(
        isAnyOf(
          login.rejected,
          register.rejected,
          updateUser.rejected,
          logout.rejected,
          requestPasswordReset.rejected,
          resetPassword.rejected
        ),
        (state, { error }) => {
          state.request = null;
          state.error = error.message ?? 'Не удалось выполнить запрос';
        }
      );
  },
});

export const { clearUserError } = userSlice.actions;
