import Image from "next/image"

export function MessageWithIcon({ message, icon }: {
  message: string,
  icon: string
}) {
  return (
    <div className="size-full flex mt-36 flex-col justify-center items-center">
      <p className="font-[Krona_One] text-lg text-center max-w-[480px] mb-5">{message}</p>
      <Image alt="" src={icon} width={300} height={300}></Image>
    </div>
  )
}
