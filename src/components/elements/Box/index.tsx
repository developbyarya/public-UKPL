import classnames from "classnames";

const BorderedBox = ({children, className, ...props}) => {
  const style = classnames(
    "p-[1px]",
    className
  )

  return (
    <div className={style} {...props}>
      {children}
    </div>
  )
}

BorderedBox.Content = ({children, className, ...props}) => {
  const style = classnames(
    className
  )

  return (
    <div className={style} {...props}>
      {children}
    </div>
  )
}

export default BorderedBox;
