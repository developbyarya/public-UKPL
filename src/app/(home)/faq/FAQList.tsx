'use client'

import classnames from "classnames"
import React, { useState, useEffect, useRef } from "react"
import Accordion from "@/components/elements/Accordion"
import { Select } from "radix-ui";
import { FaAngleDown } from "react-icons/fa6";
import FAQRepository, { FAQType } from "./FAQRepostiory"

const typeOptions = [FAQType.ALL, FAQType.CP, FAQType.UIUX]

export default function FAQList() {
  const faqRepository = FAQRepository.getInstance()
  const [questions, setQuestions] = useState(faqRepository.getAll())
  const [searchKeyword, setSearchKeyword] = useState<string>("")
  const [type, setType] = useState(typeOptions[0])

  useEffect(() => {
    setQuestions(faqRepository.query(type, searchKeyword))
  }, [faqRepository, searchKeyword, type])


  return (
    <>
      <div className="mb-5 flex justify-between gap-7">
        <div className="bg-red-200 flex-1 p-[1px] bg-linear-to-r from-[var(--color-secondary)] to-[var(--color-primary)] rounded-2xl">
          <input value={searchKeyword} onChange={(e) => { setSearchKeyword(e.target.value) }} type="text" className="p-5 w-full rounded-2xl text-xl bg-[var(--color-background)] focus:outline-none" placeholder="search..." />
        </div>
        <div className="w-32 border rounded-xl">
          <Select.Root defaultValue={type} onValueChange={(value: FAQType) => setType(value)}>
            <Select.Trigger
              className="size-full cursor-pointer inline-flex items-center justify-center gap-[5px] rounded bg-[--color-primary] font-[Krona_One] px-[15px] text-[13px] leading-none text-violet11 outline-none hover:bg-mauve3 data-[placeholder]:text-violet9"
            >
              <Select.Value placeholder="All" />
              <Select.Icon className="text-violet11">
                <FaAngleDown />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="overflow-hidden rounded-md bg-white">
                <Select.Viewport className="p-[5px]">
                  {typeOptions.map((type, index) => {
                    return <SelectItem key={index} value={type}>{type}</SelectItem>
                  })}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </div>
      </div>
      <div>
        <Accordion>
          <ul className="flex flex-col gap-5">
            {questions.map((question, index) => {
              return (
                <li key={index}>
                  <Accordion.Item header={question.question}>{question.answer}</Accordion.Item>
                </li>
              )
            })}
          </ul>
        </Accordion>
      </div>
    </>
  )
}

const SelectItem = React.forwardRef<
  HTMLDivElement,
  { children: React.ReactNode; className?: string; value: string;[key: string]: any }
>(
  ({ children, className, value, ...props }, forwardedRef) => {
    return (
      <Select.Item
        className={classnames(
          "relative cursor-pointer group font-[Krona_One] py-5 flex select-none items-center rounded-[3px] pl-[25px] pr-[35px] text-[13px] leading-none text-black data-[disabled]:pointer-events-none data-[highlighted]:bg-violet9 data-[disabled]:text-mauve8 data-[highlighted]:text-violet1 data-[highlighted]:outline-none",
          className,
        )}
        value={value}
        {...props}
        ref={forwardedRef}
      >
        <Select.ItemText>{children}</Select.ItemText>
        <Select.ItemIndicator className="absolute left-0 inline-flex w-[25px] items-center justify-center" />
      </Select.Item>
    );
  },
);

