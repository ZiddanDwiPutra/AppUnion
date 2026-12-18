interface AppUnionLogoProps {
  className?: string
}

export const AppUnionLogo = ({ className = 'h-9 w-9' }: AppUnionLogoProps) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="AppUnion Logo"
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="12.5" stroke="#334155" strokeWidth="1.5" />
      <path
        d="M16 47L26.5 17H32.5L43 47H36.8L34.3 39.5H24.7L22.2 47H16ZM26.4 34.3H32.6L29.5 24.5L26.4 34.3Z"
        fill="#FFFFFF"
      />
      <path
        d="M35 19H41V35.5C41 39.6 43.2 42 46.5 42C49.8 42 52 39.6 52 35.5V19H58V35.8C58 43.1 53.2 47.5 46.5 47.5C39.8 47.5 35 43.1 35 35.8V19Z"
        fill="#94A3B8"
      />
      <path d="M26.4 34.3H32.6L34.3 39.5H24.7L26.4 34.3Z" fill="#1E3A8A" />
    </svg>
  )
}
