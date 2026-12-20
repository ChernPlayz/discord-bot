import Image from "next/image";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface FeatureCardProps {
  img: string;
  title: string;
  desc: string;
}

export default function FeatureCard(props: FeatureCardProps) {
  const { img, title, desc } = props;

  return (
    <>
      <Card className="group bg-(--card-primary) border border-(--border-primary) hover:border-(--accent-primary) rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col">
        {/* Image */}
        <CardContent className="p-0">
          <div className="relative aspect-video w-full overflow-hidden bg-(--bg-secondary) border-b border-(--border-primary)">
            <Image
              src={img}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </CardContent>
        {/* Title & Description */}
        <div className="px-6 pb-6 pt-2 flex flex-col flex-1">
          <CardHeader className="p-0 pb-3 mb-3 border-b border-(--border-primary)">
            <CardTitle className="text-xl font-bold text-(--text-primary)">{title}</CardTitle>
          </CardHeader>
          <CardFooter className="p-0 border-t-0">
            <p className="text-sm sm:text-base text-(--text-muted) leading-relaxed">{desc}</p>
          </CardFooter>
        </div>
      </Card>
    </>
  );
}