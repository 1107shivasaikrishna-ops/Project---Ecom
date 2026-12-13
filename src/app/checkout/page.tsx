"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { ShieldCheck, CreditCard, User, MapPin, Navigation } from "lucide-react";

// Dynamically import the map to avoid SSR issues with Leaflet
const LocationMap = dynamic(() => import("@/components/checkout/LocationMap"), { ssr: false });

export default function CheckoutPage() {
  const { cart, clearCart, isCorporate } = useCart();
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "stripe">("cod");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
  });

  const getNumericPrice = (priceStr: string | number) => {
    return parseFloat(String(priceStr).replace(/[^\d.]/g, "")) || 0;
  };

  const subtotal = cart.reduce((acc, item) => acc + (getNumericPrice(item.price) * item.quantity), 0);
  const shipping = subtotal > 10000 ? 0 : 500;
  const total = subtotal + shipping;

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?redirect=/checkout");
      } else {
        setUser(user);
        setFormData((prev) => ({
          ...prev,
          email: user.email || "",
          name: user.user_metadata?.full_name || "",
        }));
        
        // Fetch user profile for address if needed
        const { data } = await supabase.from("customers").select("*").eq("id", user.id).single();
        if (data) {
          setFormData((prev) => ({
            ...prev,
            name: data.name || prev.name,
            address: data.address || "",
          }));
        }
      }
      setLoading(false);
    };

    if (cart.length === 0) {
      router.push("/cart");
    } else {
      checkAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lng: longitude });
          const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

          if (googleApiKey) {
            // Use Google Maps Geocoding API for hyper-accurate landmark data
            const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${googleApiKey}`);
            const data = await response.json();
            
            if (data.status === "OK" && data.results.length > 0) {
              const result = data.results[0];
              const fullAddress = result.formatted_address.replace(", India", "");
              
              let city = "";
              let pincode = "";
              
              for (const component of result.address_components) {
                if (component.types.includes("locality")) {
                  city = component.long_name;
                }
                if (component.types.includes("postal_code")) {
                  pincode = component.long_name;
                }
              }
              
              setFormData(prev => ({
                ...prev,
                address: fullAddress,
                city: city || prev.city,
                pincode: pincode || prev.pincode
              }));
              
              setIsLocating(false);
              return;
            }
          }

          // Fallback to OpenStreetMap if no Google key or Google fails
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (!response.ok) throw new Error("Failed to fetch address");
          
          const data = await response.json();
          const addressObj = data.address;
          if (addressObj) {
            const city = addressObj.city || addressObj.town || addressObj.county || addressObj.state_district || "";
            const state = addressObj.state || "";
            const country = addressObj.country || "";
            const pincode = addressObj.postcode || "";
            
            // Use display_name as the source of truth for maximum precision (includes POIs, offices, etc)
            let street = data.display_name || "Unknown Street";
            
            if (data.display_name) {
              let parts = data.display_name.split(",").map((p: string) => p.trim());
              // Keep EVERYTHING except the country (India) to give the highly detailed verbose string they want
              parts = parts.filter((p: string) => !p.includes("India"));
              
              // If we have local landmarks (first 1-2 items) that aren't roads/suburbs, we could theoretically prepend "near",
              // but returning the full string is the safest bet for maximum detail.
              street = parts.join(", ");
            }
            
            setFormData(prev => ({
              ...prev,
              address: street,
              city: city,
              pincode: pincode
            }));
          }
        } catch (err) {
          console.error("Error getting location:", err);
          alert("Could not retrieve exact address from your location.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error.code, error.message);
        alert(`Failed to get your location: ${error.message}. Please ensure location permissions are granted.`);
        setIsLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate form
    if (!formData.name || !formData.email || !formData.address || !formData.city || !formData.pincode) {
      const msg = "Please fill in all details before proceeding.";
      setError(msg);
      alert(msg);
      return;
    }

    setProcessing(true);

    try {
      if (!user) throw new Error("User not authenticated.");

      if (paymentMethod === "stripe") {
        const response = await fetch("/api/checkout/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cart,
            userId: user.id,
            customerDetails: {
              ...formData,
              isCorporate,
              latitude: coords?.lat || null,
              longitude: coords?.lng || null,
            },
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to create checkout session");
        }

        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error("Failed to retrieve checkout URL.");
        }
        return;
      }

      // 1. Insert Order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_id: user.id,
          total_amount: total,
          status: "Pending",
          delivery_address: `${formData.address}, ${formData.city}, ${formData.pincode}`,
          payment_method: "Cash on Delivery",
          latitude: coords?.lat || null,
          longitude: coords?.lng || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Insert Order Items
      const orderItems = cart.map((item) => {
        return {
          order_id: order.id,
          product_id: String(item.id),
          quantity: item.quantity,
          price_at_purchase: getNumericPrice(item.price),
        };
      });

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      // 3. Deduct Stock from Inventory
      for (const item of cart) {
        const { data: productData, error: productError } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.id)
          .single();
        
        if (!productError && productData) {
          const currentStock = productData.stock || 0;
          const newStock = Math.max(0, currentStock - item.quantity);
          
          await supabase
            .from("products")
            .update({ stock: newStock })
            .eq("id", item.id);
        }
      }

      // 4. Update user address if provided
      await supabase.from("customers").upsert({
        id: user.id,
        name: formData.name,
        email: formData.email,
        address: `${formData.address}, ${formData.city}, ${formData.pincode}`,
      });

      // 5. Send confirmation email
      await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "order_confirmation",
          email: formData.email,
          orderId: order.id,
          customerName: formData.name,
          items: cart,
          totalAmount: total
        }),
      }).catch(e => console.error("Failed to send email", e));

      // 6. Clear Cart and Route to Success
      clearCart();
      router.push(`/checkout/success?order_id=${order.id}`);
    } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
      console.error("Checkout Processing Error:", err);
      setError(err.message || "An unexpected error occurred. Please try again.");
      alert(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#121212] flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <div className="relative min-h-screen pt-24 pb-20 text-white font-source-sans overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src="/images/categories-bg.png"
          alt="Background"
          fill
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#121212]/80 via-[#121212]/30 to-[#121212]/80 z-10" />
      </div>
      <div className="relative z-20 max-w-6xl mx-auto px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-playfair font-bold mb-8">Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Form Section */}
          <div className="w-full lg:w-2/3 space-y-8">
            <div className="bg-[#1A1A1A] border border-white/10 rounded-sm p-8">
              <h2 className="text-xl font-playfair font-bold text-white mb-6 border-b border-white/5 pb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-[var(--color-gold)]" /> Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} className="w-full bg-[#121212] border border-white/10 p-3 rounded-sm text-white focus:border-[var(--color-gold)] outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full bg-[#121212] border border-white/10 p-3 rounded-sm text-white focus:border-[var(--color-gold)] outline-none" />
                </div>
              </div>
            </div>

            <div className="bg-[#1A1A1A] border border-white/10 rounded-sm p-8">
              <div className="mb-6 border-b border-white/5 pb-4 flex items-center justify-between">
                <h2 className="text-xl font-playfair font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[var(--color-gold)]" /> Shipping Address
                </h2>
                <button 
                  type="button" 
                  onClick={handleGetLocation} 
                  disabled={isLocating}
                  className="text-xs font-bold font-inter flex items-center gap-1 text-[var(--color-gold)] hover:text-white transition-colors disabled:opacity-50"
                >
                  {isLocating ? "Locating..." : "Use Current Location"}
                </button>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Street Address</label>
                  <input required name="address" value={formData.address} onChange={handleInputChange} className="w-full bg-[#121212] border border-white/10 p-3 rounded-sm text-white focus:border-[var(--color-gold)] outline-none" placeholder="House/Flat No., Building Name, Street" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">City</label>
                    <input required name="city" value={formData.city} onChange={handleInputChange} className="w-full bg-[#121212] border border-white/10 p-3 rounded-sm text-white focus:border-[var(--color-gold)] outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Pincode</label>
                    <input required name="pincode" value={formData.pincode} onChange={handleInputChange} className="w-full bg-[#121212] border border-white/10 p-3 rounded-sm text-white focus:border-[var(--color-gold)] outline-none" />
                  </div>
                </div>
              </div>

              {/* Live Map showing user's delivery location */}
              {coords && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Navigation className="w-4 h-4 text-[var(--color-gold)]" />
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Delivery Location</span>
                  </div>
                  <LocationMap lat={coords.lat} lng={coords.lng} address={formData.address} />
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    📍 Lat: {coords.lat.toFixed(6)}, Lng: {coords.lng.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
            <div className="bg-[#1A1A1A] border border-white/10 rounded-sm p-8">
              <h2 className="text-xl font-playfair font-bold text-white mb-6 border-b border-white/5 pb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[var(--color-gold)]" /> Payment Details
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cash on Delivery option */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex items-start gap-4 p-4 rounded-sm border text-left transition-all duration-300 ${
                    paymentMethod === "cod"
                      ? "border-[var(--color-gold)] bg-[#121212] shadow-[0_0_15px_rgba(212,175,55,0.1)]"
                      : "border-white/10 bg-[#121212]/50 hover:border-white/20"
                  }`}
                >
                  <ShieldCheck className={`w-6 h-6 shrink-0 mt-0.5 ${paymentMethod === "cod" ? "text-[var(--color-gold)]" : "text-gray-400"}`} />
                  <div>
                    <p className="font-bold text-white mb-1 text-sm">Cash on Delivery</p>
                    <p className="text-xs text-gray-400 leading-normal">Pay manually upon delivery or via direct contact with our team.</p>
                  </div>
                </button>

                {/* Online Payment option */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`flex items-start gap-4 p-4 rounded-sm border text-left transition-all duration-300 ${
                    paymentMethod === "stripe"
                      ? "border-[var(--color-gold)] bg-[#121212] shadow-[0_0_15px_rgba(212,175,55,0.1)]"
                      : "border-white/10 bg-[#121212]/50 hover:border-white/20"
                  }`}
                >
                  <CreditCard className={`w-6 h-6 shrink-0 mt-0.5 ${paymentMethod === "stripe" ? "text-[var(--color-gold)]" : "text-gray-400"}`} />
                  <div>
                    <p className="font-bold text-white mb-1 text-sm">Pay Online (Card/UPI)</p>
                    <p className="text-xs text-gray-400 leading-normal">Secure online payment powered by Stripe. Supports Visa, MasterCard, RuPay.</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Summary Section */}
          <div className="w-full lg:w-1/3">
            <div className="bg-[#1A1A1A] border border-white/10 rounded-sm p-8 sticky top-32">
              <h3 className="text-xl font-playfair font-bold text-white mb-6 border-b border-white/5 pb-4">Order Summary</h3>
              
              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3 w-2/3">
                      <div className="w-10 h-10 bg-[#121212] border border-white/5 flex items-center justify-center p-1 rounded">
                        <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div className="truncate">
                        <p className="text-white truncate font-semibold">{item.name}</p>
                        <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-gray-300 font-bold">₹{(getNumericPrice(item.price) * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-white/5 pt-6 text-sm mb-6">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span className="text-white">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Shipping</span>
                  <span className="text-white">{shipping === 0 ? "Free" : `₹${shipping.toLocaleString()}`}</span>
                </div>
              </div>

              <div className="border-t border-white/5 pt-6 mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase tracking-widest text-xs">Total</span>
                  <span className="text-2xl font-playfair font-bold text-[var(--color-gold)]">₹{total.toLocaleString()}</span>
                </div>
              </div>

              {error && <p className="text-red-400 text-sm font-bold mb-4">{error}</p>}

              <button
                onClick={handleCheckout}
                disabled={processing}
                className="w-full py-4 flex items-center justify-center gap-2 bg-[var(--color-gold)] text-[#121212] font-bold uppercase tracking-widest text-sm transition-colors hover:bg-white disabled:opacity-50 cursor-pointer"
              >
                {processing ? (
                  "Processing..."
                ) : paymentMethod === "stripe" ? (
                  <>
                    <CreditCard className="w-4 h-4" /> Pay Now (Stripe)
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Place Order (COD)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
