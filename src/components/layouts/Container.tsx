import classNames from "classnames";

export default function Container({children, className = '', ...props}) {
  const style = classNames(
    "mx-auto",
    className
  )

  return (
    <div className={style} style={{
      width: "min(900px, 90%)"
    }}>
      {children}
    </div>
  )
}

export function AuthContainer({children, className, ...props}) {
  const style = classNames(
    "mx-auto",
    className
  )

  return (
    <div className={style} style={{
      width: "min(1200px, 90%)"
    }}>
      {children}
    </div>
  )
}

export function WideContainer({children, className, ...props}) {
  const style = classNames(
    "mx-auto w-[95%]",
    className
  )

  return (
    <div className={style}>
      {children}
    </div>
  )
}
