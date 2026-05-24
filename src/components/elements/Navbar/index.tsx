import Image from "next/image";
import Link from 'next/link';

export function NavItem({children, href = '', ...props}) {
  return (
    <Link href={href} className="font-[Krona_One] text-xl md:text-base text-white hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-[var(--color-primary)] hover:to-[var(--color-secondary)] transition-colors duration-500" {...props}>{children}</Link>
  )
}

export function NavTitle() {
  return(
    <Link href="/" className="flex gap-2 items-center">
      <Image
        src="/logo.svg"
        alt="Logo Veternity"
        className="h-[40px] w-[40px] md:h-[70px] md:w-[70px]"
        width={40}
        height={40}
        priority
      />
      <h1 className="text-2xl md:text-3xl font-[Krona_One] uppercase tracking-widest">eternity</h1>
    </Link>
  )
} 

export function FooterItem({children, href= '', ...props}) {
  return (
    <Link href={href} className="font-[Krona_One] text-sm md:text-base text-white hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-[var(--color-primary)] hover:to-[var(--color-secondary)] transition-colors duration-500" {...props}>{children}</Link>
  )
}
