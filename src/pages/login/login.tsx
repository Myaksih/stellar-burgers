import { selectSession } from '@selectors';
import { login, clearUserError } from '@slices/user';
import { LoginUI } from '@ui-pages';
import { useEffect } from 'react';
import { type SyntheticEvent, useState } from 'react';

import { useDispatch, useSelector } from '@services/store';

export const Login = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const { error, request } = useSelector(selectSession);
  useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);
  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (!request) void dispatch(login({ email, password }));
  };

  return (
    <LoginUI
      errorText={error ?? undefined}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
