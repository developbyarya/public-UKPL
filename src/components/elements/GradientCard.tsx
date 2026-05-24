import classNames from 'classnames';

export default function GradientCard({children, className}) {
  return (
    <div className={classNames("", className)}>
      <div className="inline-block bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] p-[2px] rounded-xl w-full">
        <div className={classNames("size-full rounded-xl p-5 bg-[var(--color-background)]")} >
          {children}
        </div>
      </div>
    </div>
  )
}
