import { ChatProvider } from "@/components/chat/ChatProvider";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { AskAway } from "@/components/site/AskAway";
import { Destinations } from "@/components/site/Destinations";
import { ExperienceRow } from "@/components/site/ExperienceRow";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Why } from "@/components/site/Why";
import { getCards } from "@/lib/data";

export default function Home() {
  return (
    <ChatProvider>
      <main id="top">
        <Hero />
        <Destinations />
        <Why />
        <ExperienceRow id="jumps" label="Experiences" title="Pick your first jump" experiences={getCards("tandem")} />
        <ExperienceRow id="learn" label="Learn" title="Ready to jump on your own?" experiences={getCards("course")} />
        <AskAway />
      </main>
      <Footer />
      <ChatWidget />
    </ChatProvider>
  );
}
