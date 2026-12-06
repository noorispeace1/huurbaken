"use server"
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";
export const getAllProperty = async (allproperties) => {
   const res = await fetch(`${baseUrl}/api/properties`, 
            {method: "POST", 
    headers: {"Content-Type": "application/json"}, 
    body: JSON.stringify(allproperties)
});

return res.json();
    }