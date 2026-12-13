import { createClient } from "@/lib/supabase/server";

export interface CustomerMemoryProfile {
  userId: string;
  customerName?: string;
  preferredLanguage?: string;
  budgetRange?: { min: number; max: number };
  preferredBrands?: string[];
  shoppingInterests?: string[];
  previousRecommendations?: Array<{ productId: string; name: string; date: string }>;
  searchHistory?: string[];
  supportTickets?: Array<{ ticketId: string; issue: string; status: string }>;
  conversationContext?: Record<string, unknown>;
}

// In-memory fallback cache when Supabase database connection is offline
const IN_MEMORY_PROFILES: Record<string, CustomerMemoryProfile> = {};

export async function getCustomerMemory(userId: string): Promise<CustomerMemoryProfile> {
  if (!userId) {
    return { userId: "ANONYMOUS", preferredLanguage: "en" };
  }

  try {
    const supabase = await createClient();
    if (!supabase) return IN_MEMORY_PROFILES[userId] || { userId, preferredLanguage: "en" };

    const { data, error } = await supabase
      .from("customer_memories")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      return IN_MEMORY_PROFILES[userId] || { userId, preferredLanguage: "en" };
    }

    return {
      userId: data.user_id,
      customerName: data.customer_name,
      preferredLanguage: data.preferred_language,
      budgetRange: data.budget_range,
      preferredBrands: data.preferred_brands,
      shoppingInterests: data.shopping_interests,
      previousRecommendations: data.previous_recommendations,
      searchHistory: data.search_history,
      supportTickets: data.support_tickets,
      conversationContext: data.conversation_context,
    };
  } catch {
    return IN_MEMORY_PROFILES[userId] || { userId, preferredLanguage: "en" };
  }
}

export async function updateCustomerMemory(
  userId: string,
  updates: Partial<Omit<CustomerMemoryProfile, "userId">>
): Promise<void> {
  if (!userId || userId === "ANONYMOUS") return;

  const currentMemory = await getCustomerMemory(userId);
  const updatedProfile: CustomerMemoryProfile = {
    ...currentMemory,
    ...updates,
    preferredBrands: Array.from(new Set([...(currentMemory.preferredBrands || []), ...(updates.preferredBrands || [])])),
    shoppingInterests: Array.from(new Set([...(currentMemory.shoppingInterests || []), ...(updates.shoppingInterests || [])])),
    searchHistory: Array.from(new Set([...(currentMemory.searchHistory || []), ...(updates.searchHistory || [])])).slice(-20),
  };

  IN_MEMORY_PROFILES[userId] = updatedProfile;

  try {
    const supabase = await createClient();
    if (!supabase) return;

    await supabase.from("customer_memories").upsert({
      user_id: userId,
      customer_name: updatedProfile.customerName,
      preferred_language: updatedProfile.preferredLanguage,
      budget_range: updatedProfile.budgetRange,
      preferred_brands: updatedProfile.preferredBrands,
      shopping_interests: updatedProfile.shoppingInterests,
      previous_recommendations: updatedProfile.previousRecommendations,
      search_history: updatedProfile.searchHistory,
      support_tickets: updatedProfile.supportTickets,
      conversation_context: updatedProfile.conversationContext,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Failed to persist customer memory to database:", err);
  }
}

export function buildMemoryPromptContext(profile: CustomerMemoryProfile): string {
  if (!profile || profile.userId === "ANONYMOUS") {
    return "CUSTOMER MEMORY: Guest Visitor. No saved preferences yet.";
  }

  return `
PERSISTENT CUSTOMER MEMORY PROFILE:
- Customer Name: ${profile.customerName || "Valued Customer"}
- Language Preference: ${profile.preferredLanguage || "en"}
- Budget Range: ${profile.budgetRange ? `₹${profile.budgetRange.min.toLocaleString()} - ₹${profile.budgetRange.max.toLocaleString()}` : "Not specified"}
- Preferred Brands: ${profile.preferredBrands?.length ? profile.preferredBrands.join(", ") : "None specified"}
- Shopping Interests: ${profile.shoppingInterests?.length ? profile.shoppingInterests.join(", ") : "General E-Commerce"}
- Recent Searches: ${profile.searchHistory?.length ? profile.searchHistory.slice(-5).join(", ") : "None"}
- Past Recommendations: ${profile.previousRecommendations?.length ? profile.previousRecommendations.map(r => r.name).join(", ") : "None"}
INSTRUCTION: Adapt tone, recommendations, and language to match these preferences. Do NOT ask for preferences the customer has already shared.
`;
}