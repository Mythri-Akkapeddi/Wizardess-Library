// Shelf groups are arranged left-to-right, top-to-bottom.
// Each item is a real link; the three project volumes link to their existing index headings.
export const shelfGroups = [
  { label: 'Top shelf, left', books: [
    { label: 'Education', href: '/education/', color: 'forest' },
    { label: 'Research', href: '/research/', color: 'wine' },
  ] },
  { label: 'Top shelf, right', books: [
    { label: 'Experience', href: '/experience/', color: 'indigo' },
    { label: 'Projects I', href: '/projects/#volume-1', color: 'wine' },
    { label: 'Projects II', href: '/projects/#volume-2', color: 'forest' },
    { label: 'Projects III', href: '/projects/#volume-3', color: 'brown' },
  ] },
  { label: 'Middle shelf, left', books: [
    { label: 'Skills', href: '/skills/', color: 'forest' },
    { label: 'Downloads', href: '/downloads/', color: 'wine' },
  ] },
  { label: 'Middle shelf, right', books: [
    { label: 'Awards', href: '/awards/', color: 'brown' },
    { label: 'Certifications', href: '/certifications/', color: 'indigo' },
  ] },
  { label: 'Bottom shelf, left', books: [
    { label: 'Research interests', href: '/research-interests/', color: 'indigo' },
    { label: 'Currently exploring', href: '/exploring/', color: 'forest' },
  ] },
  { label: 'Bottom shelf, right', books: [
    { label: 'Personal interests', href: '/interests/', color: 'wine' },
    { label: 'Correspondence', href: '/contact/', color: 'forest' },
  ] },
] as const;
