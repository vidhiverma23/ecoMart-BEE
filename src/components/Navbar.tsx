import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Navbar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [user, setUser] = useState<unknown>(null);
  const [cartCount, setCartCount] = useState<number>(0);

  // ✅ Fetch user session
  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      if (data.session?.user) fetchCartCount(data.session.user.id);
    };

    fetchSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchCartCount(session.user.id);
    });

    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  // ✅ Fetch cart count from Supabase
  const fetchCartCount = async (userId: string) => {
    const { count, error } = await supabase
      .from("cart")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (error) {
      console.error("❌ Cart count fetch failed:", error.message);
    } else {
      setCartCount(count || 0);
    }
  };

  // ✅ Logout user
  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You’ve been successfully logged out.",
    });
    navigate("/auth");
  };

  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-background border-b border-gray-200">
      {/* ✅ Brand */}
      <Link to="/" className="flex items-center gap-2 font-bold text-xl">
        🌿 EcoMart
      </Link>

      {/* ✅ Navigation Links */}
      <div className="flex items-center gap-6">
        <Link to="/products" className="hover:text-primary transition-colors">
          Products
        </Link>
        <Link to="/carbon-tracker" className="hover:text-primary transition-colors">
          Carbon Tracker
        </Link>

        {/* ✅ Cart Icon with Live Count */}
        <div className="relative">
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-xs font-semibold rounded-full px-1.5 py-0.5">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>
        </div>

        {/* ✅ Login / Logout Button */}
        {user ? (
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        ) : (
          <Button onClick={() => navigate("/auth")}>Login</Button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
