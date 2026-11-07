import { Card, CardContent, CardFooter } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="p-16 min-h-screen bg-(--bg-primary) text-(--text-primary)">
      <p className="font-['Isometra'] text-6xl leading-normal flex-col text-center mb-16">
        A <span className="text-(--blurple)">Discord</span> bot
        <br />
        <span>made by <span className="text-(--accent-primary)">Chern</span></span>
      </p>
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
          <Card>
            <CardContent>

            </CardContent>
            <CardFooter>
              <p>Some description</p>
            </CardFooter>
          </Card>
          <Card>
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