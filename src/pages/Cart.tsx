import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string | null;
  category?: string | null;
}

interface CartItem {
  id: string;
  quantity: number;
  products?: Product[] | null;
}

const Cart = () => {
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

const fetchCart = async () => {
  setLoading(true);

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    toast({
      title: "Error",
      description: "Please login to view your cart.",
      variant: "destructive",
    });
    setLoading(false);
    return;
  }

  console.log("Fetching cart for user:", user.id);

const { data, error } = await supabase
  .from("cart")
  .select("id, quantity, products!cart_product_fkey(id, name, price, image_url, category)")
  .eq("user_id", user.id);


if (error) {
  console.error("❌ Detailed Cart Fetch Error:", JSON.stringify(error, null, 2));
  toast({
    title: "Error",
    description: error.message || "Failed to fetch cart.",
    variant: "destructive",
  });
  setLoading(false);
  return;
}

// set cart items and stop loading
setCartItems(data ?? []);
setLoading(false);
};

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">🛒 Your Cart</h1>

        {loading ? (
          <p>Loading cart...</p>
        ) : cartItems.length === 0 ? (
          <div className="text-center bg-card rounded-xl p-10">
            <p className="text-muted-foreground mb-4">Your cart is empty</p>
            <Link to="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => {
              const product = item.products?.[0];
              const price = product?.price ?? 0;
              const total = price * (item.quantity ?? 0);
              return (
                <div
                  key={item.id}
                  className="flex justify-between items-center bg-card p-4 rounded-lg shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={product?.image_url || "/placeholder.svg"}
                      alt={product?.name ?? "Product image"}
                      className="w-16 h-16 rounded-md object-cover"
                    />
                    <div>
                      <h3 className="font-semibold">{product?.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} × ${price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-primary">${total.toFixed(2)}</p>
                </div>
              );
            })}

            <div className="text-right mt-6">
              <Button className="text-lg font-semibold">
                Proceed to Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
