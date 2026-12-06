'use server'
import { revalidatePath } from "next/cache";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

export const updateUserRole = async (userId: string, role: string) => {
    try {
        const res = await fetch(`${baseUrl}/admin/users/${userId}/role`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role }),
        });

        const data = await res.json();
        if (!res.ok) {
            return { success: false, error: data.error || "Failed to update role" };
        }

        revalidatePath('/dashboard/admin/users');
        return { success: true, user: data.user };
    } catch (error: any) {
        console.error("Error updating user role:", error);
        return { success: false, error: error.message };
    }
};