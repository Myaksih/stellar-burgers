import { AppHeader, IngredientDetails, OrderInfo, Modal } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { selectIngredientsRequest, selectSession } from '@selectors';
import { Preloader } from '@ui';
import {
  Navigate,
  Outlet,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import { useSelector } from '@services/store';

import type { Location } from 'react-router-dom';

import '../../index.css';

import styles from './app.module.css';

function ProtectedRoute({ guest = false }: { guest?: boolean }): React.JSX.Element {
  const { checked, user } = useSelector(selectSession);
  const location = useLocation();
  if (!checked) return <Preloader />;
  if (!guest && !user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  if (guest && user)
    return (
      <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />
    );
  return <Outlet />;
}

function CatalogRoutes(): React.JSX.Element {
  const { loading, error, items } = useSelector(selectIngredientsRequest);
  if (loading) return <Preloader />;
  if (error || !items.length)
    return <p className={styles.message}>{error?.message ?? 'Нет ингредиентов'}</p>;
  return <Outlet />;
}

function Detail({ modal = false }: { modal?: boolean }): React.JSX.Element {
  const { id, number } = useParams();
  const navigate = useNavigate();
  const title = id ? 'Детали ингредиента' : '#' + number?.padStart(6, '0');
  const content = id ? <IngredientDetails /> : <OrderInfo />;
  return modal ? (
    <Modal title={title} onClose={() => void navigate(-1)}>
      {content}
    </Modal>
  ) : (
    <main className={styles.detailPageWrap}>
      <h1
        className={
          styles.detailHeader +
          (id ? ' text text_type_main-large' : ' text text_type_digits-default')
        }
      >
        {title}
      </h1>
      {content}
    </main>
  );
}

export default function App(): React.JSX.Element {
  const location = useLocation();
  const background = (location.state as { background?: Location } | null)?.background;
  return (
    <div className={styles.app}>
      <AppHeader />
      <Routes location={background ?? location}>
        <Route element={<CatalogRoutes />}>
          <Route path="/" element={<ConstructorPage />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/ingredients/:id" element={<Detail />} />
          <Route path="/feed/:number" element={<Detail />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route element={<CatalogRoutes />}>
            <Route path="/profile/orders" element={<ProfileOrders />} />
            <Route path="/profile/orders/:number" element={<Detail />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute guest />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route path="*" element={<NotFound404 />} />
      </Routes>
      {background && (
        <Routes>
          <Route element={<CatalogRoutes />}>
            <Route path="/ingredients/:id" element={<Detail modal />} />
            <Route path="/feed/:number" element={<Detail modal />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/profile/orders/:number" element={<Detail modal />} />
            </Route>
          </Route>
        </Routes>
      )}
    </div>
  );
}
