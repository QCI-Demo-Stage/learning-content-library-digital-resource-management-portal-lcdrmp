interface BrandMarkProps {
  className?: string
  title?: string
}

/** Inline SVG wordmark mark for HEDCSP — clinical shield + pulse motif. */
export function BrandMark({ className, title = 'HEDCSP' }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <rect width="40" height="40" rx="8" fill="#0b6e6e" />
      <path
        d="M20 8c-5.5 0-10 3.2-10 8.2 0 6.3 8.2 13.3 9.4 14.3a.9.9 0 0 0 1.2 0C21.8 29.5 30 22.5 30 16.2 30 11.2 25.5 8 20 8z"
        fill="#e6f4f4"
      />
      <path
        d="M12.5 19.5h4.2l1.6-4.2 2.4 8.4 1.8-4.2H27.5"
        fill="none"
        stroke="#0b6e6e"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
