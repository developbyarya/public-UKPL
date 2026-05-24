import classNames from 'classnames';
import { IoTimeOutline } from "react-icons/io5";

const Timeline = ({children}) => {
  return (
    <div className="relative">
      <div className="absolute h-full w-[6px] rounded left-0 md:left-[50%] md:-translate-x-[50%]"
        style={{
          background: "linear-gradient(to bottom, var(--color-primary) 0%, #7225FD 23%, var(--color-secondary) 43%, #38A9EA 61%, #7225FD 79%, var(--color-secondary) 100%)"
        }}
      ></div>
      <div className="h-[80px]"></div>
      <ul className="relative font-[Amiko]">
        {children}
      </ul>
      <div className="h-[80px]"></div>
    </div>
  )
}

type TimelineItem = {
  date: String;
  title: String;
  description: String;
}

Timeline.Item = ({index, timelineItem} : {
  index: number,
  timelineItem: TimelineItem
}) => {
  const style = classNames(
    "flex items-center justify-end",
    {
      "md:justify-end": index % 2 === 0,
      "md:justify-start": index % 2 == 1
    },
    {
      "mt-20": index !== 0
    }
  )

  const nodeStyle = classNames(
    "absolute w-[20px] h-[20px] rounded-full left-0 md:left-[50%] -translate-x-[50%] flex justify-center items-center",
    {
      "bg-[var(--color-primary)]": index % 2 === 0,
      "bg-[var(--color-secondary)]": index % 2 === 1,
    },
  )
  
  return (
    <li className={style}>
      <div className={nodeStyle}>
        <div className="w-[10px] h-[10px] bg-white rounded-full"></div>
      </div>
      <div className="right-0 bg-primary w-[75vw] md:w-[320px] rounded-xl p-3 md:p-6" style={{
        backgroundColor: "rgba(217,217,217,.2)",
        boxShadow: "inset 0 0 0 .5px rgba(217,217,217,.5)"
      }}>
        <div className="flex items-center gap-4">
          <span className="bg-gradient-to-b from-[var(--color-primary)] via-[#7225FD] to-[var(--color-secondary)]  aspect-square rounded flex justify-center items-center p-1"><IoTimeOutline className="text-2xl" /></span>
          <h3 className="text-lg md:text-xl font-bold">{timelineItem.date}</h3>
        </div>
        <h4 className="text-sm md:text-lg font-bold mt-3">{timelineItem.title}</h4>
      </div>
    </li>
  )
}

export { Timeline};
export type { TimelineItem };
