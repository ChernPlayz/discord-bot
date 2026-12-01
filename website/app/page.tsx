import { Card, CardContent, CardFooter } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 bg-(--bg-primary) text-(--text-primary)">
      <div className="min-h-full flex flex-col justify-center items-center font-['Isometra'] text-6xl leading-normal mb-16">
        <span className="flex gap-6 justify-center items-center">
          <span>A</span>
          <span className="text-(--blurple)">Discord</span>
          <span>bot</span>
        </span>
        <span className="flex gap-6 justify-center items-center">
          <span>made by</span>
          <span className="text-(--accent-primary)">Chern</span>
        </span>
      </div>
      {/* Hero Section */}
      <section>
        <h1 className="font-bold text-2xl mb-4">Bot Features</h1>
        <div className="container mx-auto flex gap-16">
          <Card className="bg-(--card-primary) rounded-xl p-6 shadow-md transition-all">
            <CardContent>
              
            </CardContent>
            <CardFooter>
              <p>Some description</p>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  );
}