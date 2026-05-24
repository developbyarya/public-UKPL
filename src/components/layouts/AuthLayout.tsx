import {AuthContainer as Container} from "@/components/layouts/Container"
import classnames from "classnames"
import Image from "next/image"

const AuthLayout = ({children, isReverse = false}) => {
  const style = classnames(
    "flex flex-col md:flex-row justify-between items-center gap-10",
    {
      "md:flex-row-reverse": isReverse === true
    }
  )

  return (
    <section className={style} style={{
      minHeight: "calc(100vh - 90px)"
    }}>

      <Image className="absolute -z-1 -left-[10%] -top-[150px]" src="/ellipse/red-ellipse.svg" alt="" height={737} width={734} />

      <Image className="absolute -z-1 top-[8%] right-0" src="/ellipse/ellipse-10.svg" alt="" height={800} width={800} />
      <Image className="absolute -z-1 top-[6%] -right-[15%]" src="/ellipse/ellipse-15.svg" alt="" height={800} width={800} />
      <Container className="">
        <div className={style}>
          {children}
        </div>
      </Container>
    </section>
  )
}

AuthLayout.Hero = ({ className, children}) => {
  const style = classnames(
    "flex-1",
    className
  )

  return (
    <div className={style}>
      {children}
    </div>
  )
}

AuthLayout.Content = ({children}) => {
  return (
    <div className="flex-1">
      {children}
    </div>
  )
}

export default AuthLayout
