import { CompetitionGradientBox } from "@/components/fragments/Box"
import classnames from "classnames"
import BorderedBox from "../elements/Box"

export function AuthBox({ header, subheader, children }) {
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
          <h2 className="font-[Krona_One] text-2xl text-center">{header}</h2>
          <h3 className="text-center font-[Krona_One] text-xs mt-3" style={{
            color: "rgba(255,255,255,0.5)"
          }}>{subheader}</h3>

          <div className="mt-12">
            {children}
          </div>
        </div>
      </BorderedBox.Content>
    </BorderedBox>
  )
}

const CompetitionCard = ({ children, className = "" }: { children: React.ReactNode, className: string }) => {
  return (
    <CompetitionGradientBox className={className}>
      <div>
        {children}
      </div>
    </CompetitionGradientBox>
  )
}

CompetitionCard.Header = ({ children }) => {
  return (
    <div className="h-[70px] mb-5 flex justify-center items-center">
      <h1 className="font-[Krona_One] text-xl md:text-2xl text-center">{children}</h1>
    </div>
  )
}

CompetitionCard.Body = ({ children }) => {
  return <p className="min-h-[180px] text-xs md:text-base text-justify font-[Amiko]">{children}</p>
}

CompetitionCard.Footer = ({ children }) => {
  return (
    <>
      <div className="h-[80px]"></div>
      <div className="absolute bottom-[30px] w-full left-0 mt-8 flex justify-center">
        {children}
      </div>
    </>
  )
}

export default CompetitionCard;
