import Image from "next/image"

export function InformationCard({children}) {
  return (
    <div className="bg-linear-to-b from-[var(--color-secondary)] via-[var(--color-muted)] to-[var(--color-primary)] p-[1px] rounded-xl flex-1">
      <p className="bg-[var(--color-background)] size-full font-[Krona_One] px-5 py-20 text-center rounded-xl">
        {children}
      </p>
    </div>
  )
}

export function BenefitCard({header, icon}) {
  return (
    <div className="border rounded-xl p-5 flex flex-col justify-center items-center">
      <h3 className="text-xl font-[Krona_One] mb-5">{header}</h3>
      <div className="flex justify-center items-center">
        <Image className="h-[250px] w-[250px]" src={icon} width={250} height={250} alt="Benefit icon"></Image>
      </div>
    </div>
  )
}
