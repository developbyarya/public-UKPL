import classnames from "classnames"

export function AuthInput({ className, label, htmlId, ...props }) {
  return (
    <div className={className}>
      <label className="font-[Amiko]" htmlFor={htmlId}>{label}</label>
      <input id={htmlId} className="w-full p-3 text-sm md:text-base rounded-2xl focus:outline-none" {...props} style={{
        border: "1px solid rgba(217,217,217,.5)"
      }} />
    </div>
  )
}

export function ProfileInput({ className = '', label = '', htmlId = '', disabled = false, ...props }) {
  const style = classnames(
    "mt-3",
    className
  )

  return (
    <div className={style}>
      <label className="font-[Krona_One] text-sm" htmlFor={htmlId}>{label}</label>
      <input id={htmlId} className="mt-1 w-full p-3 text-sm md:text-base rounded-2xl focus:outline-none" {...props} style={{
        border: "1px solid rgba(217,217,217,.5)"
      }} disabled={disabled} />
    </div>
  )
}
