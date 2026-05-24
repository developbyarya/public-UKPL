import Container from "@/components/layouts/Container"
import classnames from "classnames"
import Footer from "@/components/fragments/Footer"
import FAQList from "./FAQList";
import Image from "next/image"

export default function FaqPage() {
  return (
    <>
      <Image className="absolute -z-1 -left-[10%] -top-[150px]" src="/ellipse/red-ellipse.svg" alt="" height={737} width={734} />

      <Image className="absolute -z-1 top-[300px] right-0" src="/ellipse/ellipse-10.svg" alt="" height={800} width={800} />
      <Image className="absolute -z-1 top-[300px] -right-[15%]" src="/ellipse/ellipse-15.svg" alt="" height={800} width={800} />
      <section className="py-20">
        <header className="">
          <Container className="">
            <h1 className="text-center font-[Krona_One] text-5xl md:text-7xl">FAQ</h1>
            <h2 className="text-center font-[Amiko] text-md md:text-xl mt-4" style={{
              color: "rgba(255,255,255,.7)"
            }}>Frequently Asked Question</h2>
          </Container>
        </header>
      </section>
      <section className="pb-25">
        <Container className="">

          <FAQList></FAQList>
        </Container>
      </section>
      <Footer></Footer>
    </>
  )
}
