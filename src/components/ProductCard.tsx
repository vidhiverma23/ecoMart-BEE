import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import EcoBadge from "./EcoBadge";
import CarbonScore from "./CarbonScore";
import { ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    sustainability_score?: number;
    eco_badges?: string[];
    image_url?: string;
    category?: string;
    description?: string;
  };
}

const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAddToCart = async () => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      toast({
        title: "Login Required",
        description: "Please login to add products to your cart.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    const { error } = await supabase.from("cart").upsert(
      {
        user_id: user.id,
        product_id: product.id,
        quantity: 1,
      },
      { onConflict: "user_id,product_id" }
    );

    if (error) {
      console.error("❌ Add to Cart Error:", error);
      toast({
        title: "Error",
        description: "Failed to add to cart.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "✅ Added to Cart",
        description: `${product.name} has been added to your cart.`,
      });
    }
  };

  const badges = Array.isArray(product.eco_badges)
    ? product.eco_badges.slice(0, 2)
    : [];

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <Link to={`/product/${product.id}`}>
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={product.image_url || "/placeholder.svg"}
            alt={product.name || "Eco Product"}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      </Link>

      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${product.id}`} className="hover:text-primary transition-colors">
            <h3 className="font-semibold line-clamp-2">
              {product.name || "Untitled Product"}
            </h3>
          </Link>
          {product.sustainability_score !== undefined && (
            <CarbonScore score={product.sustainability_score} size="sm" />
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {product.category || "Uncategorized"}
        </p>
        <div className="flex flex-wrap gap-1">
          {badges.length > 0 ? (
            badges.map((badge) => <EcoBadge key={badge} badge={badge} />)
          ) : (
            <span className="text-xs text-muted-foreground">No badges</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <span className="text-xl font-bold text-primary">
          ${product.price?.toFixed(2) || "0.00"}
        </span>
        <Button size="sm" onClick={handleAddToCart}>
          <ShoppingCart className="h-4 w-4 mr-1" />
          Add
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
