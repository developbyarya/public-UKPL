import BorderedBox from "@/components/elements/Box"
import classnames from "classnames"

export function AuthBox({header, subheader, children}) {
  return (
    <BorderedBox className="bg-linear-to-b from-[var(--color-primary)] to-[var(--color-secondary)] rounded-2xl">
      <BorderedBox.Content 
        className="rounded-2xl bg-background"
      >
        <div
          className="rounded-2xl px-5 pt-8 pb-15"
        style={{
          background: "rgba(217,217,217,.3)"
        }}
        >
          <h2 className="font-[Krona_One] text-xl md:text-2xl text-center">{header}</h2>
          <h3 className="text-center font-[Krona_One] text-xs mt-2" style={{
            color: "rgba(255,255,255,0.5)"
          }}>{subheader}</h3>

          <div className="mt-8">
            {children}
          </div>
        </div>
      </BorderedBox.Content>
    </BorderedBox>
  )
}

export function SidebarBox({children}) {
  return (
    <aside className="fixed w-[400px]" style= {{
          height: "calc(100vh - 15vh)"
    }}>
    <BorderedBox className="rounded-2xl h-full"
      style={{
        background: "rgba(217,217,217,.3)"
      }}
    >
      <BorderedBox.Content 
        className="rounded-2xl bg-background h-full"
      >
        <div
          className="rounded-2xl px-5 pt-8 pb-15 h-full"
        style={{
          background: "rgba(114,37,253,.2)"
        }}
        >
          {children}
        </div>
      </BorderedBox.Content>
    </BorderedBox>
    </aside>
  )
}

export function DashboardGradientBox({children, className = '', ...props}) {
  const style = classnames(
    "rounded-2xl bg-background p-7",
    className
  )

  return (
    <BorderedBox className="rounded-2xl bg-linear-to-b to-[var(--color-primary)] from-[var(--color-secondary)] flex-1 relative">
      <BorderedBox.Content 
        className={style}
        {...props}
      >
        {children}
      </BorderedBox.Content>
    </BorderedBox>
  )
}

export function CompetitionGradientBox({children, className = '', ...props}) {
  const style = classnames(
    "rounded-2xl bg-background p-4 h-full",
    className
  )

  return (
    <div className="p-[1px] rounded-2xl bg-linear-to-b to-[var(--color-primary)] from-[var(--color-secondary)] flex-1 relative h-full">
      <BorderedBox.Content 
        className={style}
        {...props}
      >
        {children}
      </BorderedBox.Content>
    </div>
  )
}

export function ProfileInputBox({children, className = '', ...props}) {
  const style = classnames(
    "rounded-2xl bg-background p-7",
    className
  )

  return (
    <BorderedBox className="rounded-2xl bg-linear-to-b to-[var(--color-primary)] from-[var(--color-secondary)]">
      <BorderedBox.Content 
        className={style}
        {...props}
      >
        {children}
      </BorderedBox.Content>
    </BorderedBox>
  )
}
