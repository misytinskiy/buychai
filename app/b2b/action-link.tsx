import Link from "next/link";
import type { ComponentProps } from "react";
import s from "./action-link.module.css";

export default function ActionLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={s.action}>
      {children} <span aria-hidden="true">↗</span>
    </Link>
  );
}
