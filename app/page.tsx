import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Inside from "@/components/Inside";
import Range from "@/components/Range";
import Enquiry from "@/components/Enquiry";
import { Footer, Industries, Line, Service, SpecTable } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Range />
        <Inside />
        <Industries />
        <Line />
        <SpecTable />
        <Service />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}
