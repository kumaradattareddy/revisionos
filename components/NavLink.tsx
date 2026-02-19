"use client";

export default function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a 
      href={href} 
      className="block py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-150"
      style={{ color: 'var(--sidebar-text)' }}
      onMouseOver={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'var(--sidebar-hover)';
        (e.currentTarget as HTMLElement).style.color = '#ffffff';
      }}
      onMouseOut={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'transparent';
        (e.currentTarget as HTMLElement).style.color = 'var(--sidebar-text)';
      }}
    >
      {label}
    </a>
  );
}
