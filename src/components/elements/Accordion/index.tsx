import { Accordion as AccordionRadix } from "radix-ui";
import { FaAngleDown } from "react-icons/fa6";

const Accordion = ({ children }) => {
  return (
    <AccordionRadix.Root type="multiple">
      {children}
    </AccordionRadix.Root>
  )
}

Accordion.Item = ({ header, children }) => {
  return (
    <AccordionRadix.Item value={header} className="p-[1px] bg-linear-to-r from-[var(--color-secondary)] to-[var(--color-primary)] rounded-2xl w-full">
      <div className="bg-[var(--color-background)] rounded-2xl text-xl w-full">
        <AccordionRadix.Header className="w-full">
          <AccordionRadix.Trigger className="group w-full px-5 py-5 flex justify-between cursor-pointer gap-5 md:gap-0 items-center">
            <h3 className="font-bold text-sm md:text-base">
              {header}
            </h3>

            <div>
              <FaAngleDown className="group-data-[state=open]:rotate-180 text-2xl md:text-lg" />
            </div>
          </AccordionRadix.Trigger>
        </AccordionRadix.Header>
        <AccordionRadix.Content className="px-5 pb-8 text-xs md:text-base">
          {children}
        </AccordionRadix.Content>
      </div>
    </AccordionRadix.Item>
  )
}

export default Accordion;
