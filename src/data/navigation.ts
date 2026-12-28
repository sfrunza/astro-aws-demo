export interface NavigationItem {
  label: string;
  href: string;
}

export const navigation: NavigationItem[] = [
  {
    label: 'About',
    href: '/about',
  },
  {
    label: 'Articles',
    href: '/articles',
  },
  {
    label: 'Projects',
    href: '/projects',
  },
  {
    label: 'Uses',
    href: '/uses',
  },
];
