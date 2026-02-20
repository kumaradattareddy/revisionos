import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing comment id" }, { status: 400 });
    }

    // Only allow certain fields to be updated
    const allowedFields = ["priority", "required_action", "notes", "status", "integrated", "assigned_to"];
    const filteredUpdates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in updates) {
        filteredUpdates[key] = updates[key];
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    // Try full update first
    const { data, error } = await supabase
      .from("comments")
      .update(filteredUpdates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      // If error mentions 'notes' column, retry without notes
      if (error.message?.includes("notes") || error.code === "PGRST204") {
        const { notes, ...withoutNotes } = filteredUpdates;
        if (Object.keys(withoutNotes).length > 0) {
          const { data: retryData, error: retryError } = await supabase
            .from("comments")
            .update(withoutNotes)
            .eq("id", id)
            .select()
            .single();

          if (retryError) {
            return NextResponse.json({ error: retryError.message, details: "Retry without notes also failed" }, { status: 500 });
          }

          return NextResponse.json({ 
            success: true, 
            data: retryData, 
            warning: "Notes column not found in database. Run: ALTER TABLE comments ADD COLUMN notes TEXT;" 
          });
        }
      }

      return NextResponse.json({ error: error.message, code: error.code, hint: error.hint }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
