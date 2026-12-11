interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className = 'h-5 w-5' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M 15 39 C 10 24, 24 13, 37 16 C 50 19, 53 34, 43 44 C 33 54, 17 48, 19 34 C 21 22, 35 18, 43 26 C 50 33, 45 45, 35 46"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
