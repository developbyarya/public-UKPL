"use client";
import { useState } from "react";
import { NavTitle, NavItem } from "@/components/elements/Navbar";
import { GradientButton, GradientRealButton } from "@/components/elements/Button";
import { FaBars } from "react-icons/fa";
import { FaAngleDown } from "react-icons/fa6";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <nav className="fixed z-[3000] w-full top-0 left-0 right-0 bg-black h-[90px] flex items-center justify-between px-10">
      <NavTitle />
      <div className="flex items-center justify-between relative">
        <button
          className="md:hidden text-white text-2xl focus:outline-none absolute left-0"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <FaBars />
        </button>

        {/* Nav links for desktop */}
        <ul className="hidden md:flex gap-15">
          <li><NavItem href="/">Home</NavItem></li>
          <li>
            {/* Dropdown for Competition */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="group" asChild>
                <div>
                <NavItem onClick={(e) => e.preventDefault()}>
                    Competition
                    <FaAngleDown className="inline-block ml-2 group-data-[state=open]:rotate-180" />
                </NavItem>
                </div>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  sideOffset={5}
                  className="bg-black border border-gray-700 rounded shadow-md text-white flex flex-col z-[4000] w-52 overflow-hidden"
                >
                  <DropdownMenu.Item asChild>
                    <NavItem href="/competition/uiux" className="px-4 py-2 font-[Krona_One] hover:bg-gray-800">UI/UX</NavItem>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item asChild>
                    <NavItem href="/competition/competitive-programming" className="px-4 font-[Krona_One] py-2 hover:bg-gray-800">Competitive Programming</NavItem>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </li>
          <li><NavItem href="/faq">FAQ</NavItem></li>
        </ul>
      </div>

      {/* Desktop button only */}
      <div className="hidden md:block">
        {isAuthenticated ? (
          <GradientButton className="" size="sm" href="/dashboard/profile">
            Dashboard
          </GradientButton>
        ) : (
          <GradientButton className="" size="sm" href="/auth/login">
            Login
          </GradientButton>
        )}
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <ul className="md:hidden absolute top-[90px] left-0 w-full bg-black flex flex-col px-5 gap-6 py-6 shadow-lg z-[3000] animate-fade-in">
          <li><NavItem href="/" onClick={() => setMenuOpen(false)}>Home</NavItem></li>
          <li className="flex flex-col gap-2">
            <span className="text-gray font-[Krona_One] font-semibold">Competition</span>
              <ul className="px-10 pt-2 flex flex-col gap-5">
              <li><NavItem className="text-md font-[Krona_One]" href="/competition/uiux" onClick={() => setMenuOpen(false)}>UI/UX</NavItem></li>
              <li><NavItem className="text-md font-[Krona_One]" href="/competition/competitive-programming" onClick={() => setMenuOpen(false)}>Competitive Programming</NavItem></li>
            </ul>
          </li>
          <li><NavItem href="/faq" onClick={() => setMenuOpen(false)}>FAQ</NavItem></li>
          {isAuthenticated ? (
            <>
              <li><NavItem href="/dashboard/profile" onClick={() => setMenuOpen(false)}>Dashboard</NavItem></li>
              <ul className="px-10 flex flex-col gap-5">
                <li><NavItem className="text-md font-[Krona_One]" href="/dashboard/profile" onClick={() => setMenuOpen(false)}>Profile</NavItem></li>
                <li><NavItem className="text-md font-[Krona_One]" href="/dashboard/join-competition" onClick={() => setMenuOpen(false)}>Join Competition</NavItem></li>
                <li><NavItem className="text-md font-[Krona_One]" href="/dashboard/my-competition" onClick={() => setMenuOpen(false)}>My Competition</NavItem></li>
                <li><NavItem className="text-md font-[Krona_One]" href="/dashboard/notification" onClick={() => setMenuOpen(false)}>Notification</NavItem></li>
              </ul>
              <GradientRealButton className="w-full" size="sm" onClick={() => router.push('/auth/logout')}>
                Logout
              </GradientRealButton>
            </>
          ) : (
            <li>
              <GradientButton className="w-full" size="sm" href="/auth/login" onClick={() => setMenuOpen(false)}>
                Login
              </GradientButton>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
}

