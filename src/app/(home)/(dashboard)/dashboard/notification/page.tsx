import { DashboardSectionTitle } from "@/components/elements/Typography"
import { IoIosNotifications } from "react-icons/io";
import NotificationList from "./NotificationList"

export default function NotificationPage() {
  return (
    <div className="container mx-auto py-8">
      <DashboardSectionTitle className="">
        <div className="flex gap-2 items-center">
          <IoIosNotifications className="text-3xl" />
          <span>
            Notification
          </span>
        </div>
      </DashboardSectionTitle>

      <div className="mt-6">
        <NotificationList />
      </div>
    </div>
  )
}

