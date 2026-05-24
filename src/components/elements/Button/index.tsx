import Link from 'next/link';
import React from "react";
import classNames from "classnames";
import BorderedBox from "@/components/elements/Box"

export function Button({ children, className, size = "md", href, ...props }) {
  const style = classNames(
    {
      'px-6 py-3': size === 'sm',
      'px-12 py-4': size === 'md',
    },
    className
  );

  return (
    <Link {...props} href={href} className={style}>{children}</Link>
  )
}

export function PrimaryButton({ children, className = '', href = '', ...props }) {
  const style = classNames(
    "bg-muted font-[Krona_One] text-xs md:text-base rounded-md hover:bg-background px-6 py-3 inline-block rounded-md",
    className
  )

  return (
    <div className="p-[1px] bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] inline-block rounded-md">
      <Link className={style} href={href} {...props}>
        {children}
      </Link>
    </div>
  )
}

export function GradientButton({ children, className = '', href = '', ...props }) {
  const style = classNames(
    "bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-md hover:bg-none",
    className
  )
  return (
    <div className="flex items-center justify-center bg-none hover:bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] p-[2px] rounded-md transition ease-in-out duration-500 group" {...props}>
      <Link {...props} href={href} className="px-5 py-3 text-xs md:text-base rounded-md w-full h-full flex justify-center items-center bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] group-hover:bg-[var(--color-background)] hover:bg-none font-[Krona_One] transition duration-500">
        {children}
      </Link>
    </div>
  )
}

export function GradientRealButton({ children, className = '', onClick = () => { }, ...props }) {
  const style = classNames(
    "bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-md hover:bg-none",
    className
  )
  return (
    <div className="flex items-center justify-center bg-none hover:bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] p-[2px] rounded-md transition ease-in-out duration-500 group" {...props}>
      <button {...props} onClick={onClick} className="px-5 py-3 text-xs md:text-base rounded-md w-full h-full flex justify-center items-center bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] group-hover:bg-[var(--color-background)] hover:bg-none font-[Krona_One] transition duration-500">
        {children}
      </button>
    </div>
  )
}

export function SaveButton({ children, className = '', disabled = false, ...props }) {
  const style = classNames(
    "bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-md hover:bg-none",
    className
  )
  return (
    <div className="flex items-center justify-center bg-none hover:bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] p-[2px] rounded-md transition ease-in-out duration-500 group" {...props}>
      <button {...props} disabled={disabled} className="px-5 py-3 rounded-md w-full h-full flex justify-center items-center bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)] group-hover:bg-[var(--color-background)] hover:bg-none font-[Krona_One] transition duration-500">
        {children}
      </button>
    </div>
  )
}



export function SidebarItemButton({ children, className, isActive = false, href = '', ...props }) {
  const style = classNames(
    "rounded-xl p-4 font-[Krona_One] text-md",
    {
      "bg-linear-to-b from-[#F029A6] to-[#7225FD]": isActive,
      "bg-[rgba(114,37,253,.2)]": !isActive
    },
    className
  );

  return (
    <Link className="group" href={href} {...props}>
      <BorderedBox className="rounded-xl" style={{
        background: "rgba(217,217,217,.5)"
      }}>
        <div className="bg-background group-hover:bg-linear-to-b group-hover:from-[#F029A6] group-hover:to-[#7225FD] rounded-xl">
          <BorderedBox.Content className={style}>
            {children}
          </BorderedBox.Content>
        </div>
      </BorderedBox>
    </Link>
  )
}

export function SidebarRealButton({ children, className, isActive = false, onClick = () => { }, ...props }) {
  const style = classNames(
    "rounded-xl p-4 font-[Krona_One] text-md",
    {
      "bg-linear-to-b from-[#F029A6] to-[#7225FD]": isActive,
      "bg-[rgba(114,37,253,.2)]": !isActive
    },
    className
  );

  return (
    <button className="group" onClick={onClick} {...props}>
      <BorderedBox className="rounded-xl" style={{
        background: "rgba(217,217,217,.5)"
      }}>
        <div className="bg-background group-hover:bg-linear-to-b group-hover:from-[#F029A6] group-hover:to-[#7225FD] rounded-xl">
          <BorderedBox.Content className={style}>
            {children}
          </BorderedBox.Content>
        </div>
      </BorderedBox>
    </button>
  )
}


export function AuthButton({ children, className, ...props }) {
  const style = classNames(
    "mt-8 bg-linear-to-r from-[var(--color-primary)] via-[#7225FD] to-[var(--color-secondary)] inline-block w-full py-3 rounded-2xl cursor-pointer",
    className
  )

  return (
    <button className={style} {...props}>{children}</button>
  )
}
