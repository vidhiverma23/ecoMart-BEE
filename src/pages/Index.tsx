import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import { ArrowRight, Leaf, TrendingDown, Award, ShoppingBag } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden" style={{
        background: 'var(--gradient-earth)'
      }}>
        <div className="container mx-auto text-center relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Leaf className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Shop Sustainably,
            <br />
            <span className="text-primary">Live Responsibly</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover eco-friendly products with transparent carbon tracking. 
            Every purchase makes a difference for our planet.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/products">
              <Button size="lg" className="gap-2">
                Explore Products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/carbon-tracker">
              <Button size="lg" variant="outline" className="gap-2">
                Track Your Impact <TrendingDown className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose EcoMart?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                <ShoppingBag className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Curated Selection</h3>
              <p className="text-muted-foreground">
                Every product is carefully vetted for sustainability and ethical sourcing
              </p>
            </div>
            
            <div className="text-center p-6 rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 mb-4">
                <TrendingDown className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Carbon Tracking</h3>
              <p className="text-muted-foreground">
                See the environmental impact of every purchase with detailed carbon scores
              </p>
            </div>
            
            <div className="text-center p-6 rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary/60 mb-4">
                <Award className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Eco Badges</h3>
              <p className="text-muted-foreground">
                Transparent certifications: Organic, Recycled, Local, and more
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4" style={{
        background: 'var(--gradient-eco)'
      }}>
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-primary-foreground">
            Ready to Make a Difference?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of conscious consumers choosing sustainable products
          </p>
          <Link to="/auth">
            <Button size="lg" variant="secondary" className="gap-2">
              Get Started Today <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-card">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2025 EcoMart. Sustainable commerce for a better tomorrow.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;