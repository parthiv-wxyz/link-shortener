import Header from "@/components/Header/header";
import Hero from "@/components/Hero/hero";
import Footer from "@/components/Footer/Footer";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-zinc-950">
      <Header />
      <main className="flex-1 flex flex-col">
        <Hero />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
