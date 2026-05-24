"use client"

import { SidebarBox } from "@/components/fragments/Box"
import { SidebarItemButton, SidebarRealButton } from "@/components/elements/Button"
import { IoIosNotifications } from "react-icons/io";
import { IoPersonSharp, IoBag } from "react-icons/io5";
import { MdPeople } from "react-icons/md";
import { usePathname, useRouter } from 'next/navigation';

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SidebarBox>
      <div className="flex flex-col justify-between h-full">
        <div className="flex flex-col gap-5">
          <SidebarItemButton className="" isActive={pathname.startsWith("/dashboard/profile")} href="/dashboard/profile">
            <div className="flex items-center gap-2">
              <IoPersonSharp className="text-xl" />
              <span>
                Profile
              </span>
            </div>
          </SidebarItemButton>
          <SidebarItemButton className="" isActive={pathname.startsWith("/dashboard/my-competition")} href="/dashboard/my-competition">
            <div className="flex items-center gap-2">
              <MdPeople className="text-xl" />
              <span>My Competition</span>
            </div>
          </SidebarItemButton>
          <SidebarItemButton className="" isActive={pathname.startsWith("/dashboard/notification")} href="/dashboard/notification">
            <div className="flex items-center gap-2">
              <IoIosNotifications className="text-2xl" />
              <span>Notification</span>
            </div>
          </SidebarItemButton>
        </div>
        <SidebarRealButton className="" onClick={() => {
          router.push('/auth/logout');
        }}>
          <span className="size-full inline-block text-center">
            Logout
          </span>
        </SidebarRealButton>
      </div>
    </SidebarBox>
  )
}
