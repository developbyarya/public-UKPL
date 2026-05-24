import classNames from "classnames";

export function CompetitionTitle({ children, className = '' }) {
  const style = classNames(
    "font-[Krona_One] text-3xl text-center leading-[1.5]",
    className
  )
  return <h2 className={style}>{children}</h2>
}

export function SectionTitle({ children }) {
  return <h2 className="text-center font-[Krona_One] text-2xl md:text-4xl uppercase leading-[1.5] mb-2 md:mb-7">{children}</h2>
}

export function DashboardSectionTitle({ children, className = '', ...props }) {
  const style = classNames(
    "font-[Krona_One] text-2xl mb-7 text-center md:text-start",
    className
  )

  return <h2 className={style} {...props}>{children}</h2>
}
