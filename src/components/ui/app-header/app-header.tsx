import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import { clsx } from 'clsx';
import { Link, useLocation, matchPath } from 'react-router-dom';

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => {
  const { pathname } = useLocation();
  const link = (
    to: string,
    label: string,
    Icon: typeof BurgerIcon,
    active: boolean
  ): React.JSX.Element => (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={clsx(styles.link, active && styles.link_active)}
    >
      <Icon type={active ? 'primary' : 'secondary'} />
      <span className="text text_type_main-default ml-2">{label}</span>
    </Link>
  );
  return (
    <header className={styles.header}>
      <nav className={clsx(styles.menu, 'p-4')}>
        <div className={styles.menu_part_left}>
          <div className="mr-10">
            {link(
              '/',
              'Конструктор',
              BurgerIcon,
              pathname === '/' || !!matchPath('/ingredients/:id', pathname)
            )}
          </div>
          {link('/feed', 'Лента заказов', ListIcon, !!matchPath('/feed/*', pathname))}
        </div>
        <Link className={styles.logo} to="/" aria-label="Stellar Burgers">
          <Logo className="" />
        </Link>
        <div className={styles.link_position_last}>
          {link(
            '/profile',
            userName ?? 'Личный кабинет',
            ProfileIcon,
            !!matchPath('/profile/*', pathname) ||
              ['/login', '/register', '/forgot-password', '/reset-password'].includes(
                pathname
              )
          )}
        </div>
      </nav>
    </header>
  );
};
