import { NavTitle, NavItem, FooterItem } from "@/components/elements/Navbar"
import { FaInstagram, FaTiktok } from "react-icons/fa";

export default function Footer() {
  return (
    <>
      <div className="h-[375px] md:h-[270px]"></div>
      <footer className="absolute bottom-0 left-0 right-0 pt-[2px] bg-gradient-to-r from-[var(--color-secondary)] via-[var(--color-primary)] to-[var(--color-background)]">
        <div className="h-[375px] md:h-auto bg-[#121212] pt-10 pb-10 md:pb-15 px-10 flex flex-col-reverse gap-3 md:flex-row justify-between items-start">
          <div className="mt-7 md:mt-0">
            <NavTitle />
          </div>
        <div className="hidden md:block">
          <h1 className="text-2xl font-[Krona_One] mb-4">Quick Links</h1>
          <ul className="flex flex-col gap-3">
            <li><NavItem href="/" item="Home">Home</NavItem></li>
            <li><NavItem href="/" item="Competition">Competition</NavItem></li>
            <li><NavItem href="/faq" item="FAQ">FAQ</NavItem></li>
          </ul>
        </div>

        <div>
          <h1 className="text-xl md:text-2xl font-[Krona_One] mb-4">Social Media</h1>
          <ul className="flex flex-col gap-3">
            <li className="text-sm"><FooterItem href="https://instagram.com/veternity.verse" target="_blank"><FaInstagram className="inline" /> veternity.verse</FooterItem></li>
            <li className="text-sm"><FooterItem href="https://www.tiktok.com/@veternity.verse" target="_blank"><FaTiktok className="inline" /> veternity.verse</FooterItem></li>
          </ul>
        </div>

        <div>
          <h1 className="text-xl md:text-2xl font-[Krona_One] mb-4">Contact Us</h1>
          <ul className="flex flex-col gap-3">
            <li className="text-sm"><FooterItem href="mailto:veternityverse@gmail.com" target="_blank">veternityverse@gmail.com</FooterItem></li>
            <li className="text-sm"><FooterItem href="https://wa.me/6281393719125" target="_blank">+6281393719125 (Khatama Putra)</FooterItem></li>
          </ul>
        </div>
        </div>
      </footer>
    </>
  )
}
