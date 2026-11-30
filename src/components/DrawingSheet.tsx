import type { ReactNode } from "react";

interface DrawingSheetProps {
  code: string;
  rightTag?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

export function DrawingSheet({
  code,
  rightTag = "Academy.lab",
  id,
  ariaLabel,
  className = "",
  innerClassName = "",
  children,
}: DrawingSheetProps) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`da-sheet ${className}`}
    >
      <span className="da-tag da-tag-tl">{code}</span>
      {rightTag ? <span className="da-tag da-tag-tr">{rightTag}</span> : null}
      <div className={`da-sheet-in ${innerClassName}`}>{children}</div>
    </section>
  );
}
